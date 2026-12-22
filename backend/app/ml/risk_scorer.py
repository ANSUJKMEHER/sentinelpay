"""
Calibrated ML Chargeback & Merchant Risk Scorer (Advisory Layer).

Architectural Boundary:
- Outputs a calibrated probability P(abusive_or_high_risk_dispute | features) strictly as
  an ADVISORY signal inside `investigation_node`.
- NEVER overrides `DeterministicPolicyEngine` or authorizes fund mutations.
- Evaluated honestly on a realistic synthetic imbalanced dataset (3,000 disputes) with
  stratified train/test split + 5-fold cross-validation reporting ROC-AUC, PR-AUC,
  Brier Score, Log-Loss, and Expected Calibration Error (ECE).
"""
import json
import math
import os
from datetime import datetime, timezone
from functools import lru_cache
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import joblib
import numpy as np
from pydantic import BaseModel, Field
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, brier_score_loss, log_loss, roc_auc_score
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

ARTIFACT_DIR = Path(__file__).resolve().parent / "artifacts"
MODEL_PATH = ARTIFACT_DIR / "risk_scorer.joblib"
METRICS_PATH = ARTIFACT_DIR / "risk_scorer_metrics.json"

FEATURE_NAMES = [
    "log_disputed_amount",
    "amount_ratio",
    "days_since_tx",
    "merchant_risk_score",
    "merchant_dispute_rate",
    "merchant_on_probation",
    "customer_prior_chargebacks",
    "customer_risk_tier_num",
    "evidence_authenticity",
    "is_card_payment",
]

RISK_TIER_MAP = {"LOW": 0.0, "MEDIUM": 1.0, "HIGH": 2.0}


class RiskAssessment(BaseModel):
    chargeback_risk_prob: float = Field(ge=0.0, le=1.0)
    risk_band: str  # LOW | MEDIUM | HIGH
    top_risk_drivers: List[str] = Field(default_factory=list)
    model_name: str
    model_version: str = "1.0.0"
    is_advisory_only: bool = True
    is_synthetic_training_data: bool = True


def _expected_calibration_error(y_true: np.ndarray, y_prob: np.ndarray, n_bins: int = 10) -> float:
    bins = np.linspace(0.0, 1.0, n_bins + 1)
    ece = 0.0
    n = len(y_true)
    for i in range(n_bins):
        mask = (y_prob > bins[i]) & (y_prob <= bins[i + 1]) if i > 0 else (y_prob >= bins[i]) & (y_prob <= bins[i + 1])
        if np.any(mask):
            ece += (np.sum(mask) / n) * abs(float(np.mean(y_prob[mask])) - float(np.mean(y_true[mask])))
    return float(ece)


def generate_synthetic_dispute_dataset(n_samples: int = 3000, seed: int = 42) -> Tuple[np.ndarray, np.ndarray]:
    """
    Generates a reproducible, realistic synthetic payment dispute dataset with
    nonlinear interaction terms (e.g., high amount x prior chargebacks,
    low evidence authenticity x probation merchant) and label noise.
    """
    rng = np.random.default_rng(seed)

    disputed_amount = np.exp(rng.normal(loc=7.8, scale=1.35, size=n_samples))
    disputed_amount = np.clip(disputed_amount, 50.0, 150000.0)
    amount_ratio = np.clip(rng.beta(a=5.0, b=2.0, size=n_samples), 0.05, 1.0)
    days_since_tx = np.clip(rng.exponential(scale=18.0, size=n_samples), 0.5, 120.0)

    merchant_risk_score = np.clip(rng.beta(a=1.6, b=6.0, size=n_samples), 0.01, 0.99)
    merchant_dispute_rate = np.clip(0.002 + 0.045 * merchant_risk_score + rng.normal(0, 0.005, n_samples), 0.0005, 0.10)
    merchant_on_probation = (merchant_risk_score > 0.55).astype(float)

    customer_prior_chargebacks = rng.poisson(lam=0.55, size=n_samples).astype(float)
    customer_risk_tier_num = np.where(
        customer_prior_chargebacks >= 3,
        2.0,
        np.where((customer_prior_chargebacks >= 1) & (rng.random(n_samples) > 0.45), 1.0, rng.choice([0.0, 1.0, 2.0], size=n_samples, p=[0.72, 0.21, 0.07])),
    )
    evidence_authenticity = np.clip(rng.beta(a=7.0, b=1.8, size=n_samples), 0.05, 1.0)
    is_card_payment = rng.binomial(1, 0.42, size=n_samples).astype(float)

    X = np.column_stack([
        np.log1p(disputed_amount),
        amount_ratio,
        days_since_tx,
        merchant_risk_score,
        merchant_dispute_rate,
        merchant_on_probation,
        customer_prior_chargebacks,
        customer_risk_tier_num,
        evidence_authenticity,
        is_card_payment,
    ])

    # Latent log-odds with nonlinear interactions + realistic noise
    logit = (
        -3.65
        + 0.42 * (np.log1p(disputed_amount) - 7.8)
        + 0.65 * (amount_ratio - 0.7)
        + 0.022 * np.maximum(days_since_tx - 30.0, 0.0)
        + 2.30 * merchant_risk_score
        + 18.0 * merchant_dispute_rate
        + 0.85 * merchant_on_probation
        + 0.68 * customer_prior_chargebacks
        + 0.55 * customer_risk_tier_num
        - 2.90 * (evidence_authenticity - 0.65)
        + 0.30 * is_card_payment
        # Interactions
        + 0.45 * (customer_prior_chargebacks >= 2).astype(float) * (disputed_amount > 8000.0).astype(float)
        + 0.90 * (evidence_authenticity < 0.5).astype(float) * merchant_on_probation
        + rng.normal(0.0, 0.55, size=n_samples)
    )
    probs = 1.0 / (1.0 + np.exp(-np.clip(logit, -20.0, 20.0)))
    y = rng.binomial(1, probs).astype(int)
    return X, y


def train_and_evaluate(save_artifacts: bool = True, n_samples: int = 3000, seed: int = 42) -> Tuple[Any, Dict[str, Any]]:
    X, y = generate_synthetic_dispute_dataset(n_samples=n_samples, seed=seed)
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=seed)

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=seed)

    lr_pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("clf", LogisticRegression(C=1.0, max_iter=500, random_state=seed)),
    ])
    hgb_base = HistGradientBoostingClassifier(
        max_iter=150,
        max_depth=4,
        learning_rate=0.06,
        min_samples_leaf=25,
        random_state=seed,
    )
    hgb_calibrated = CalibratedClassifierCV(hgb_base, method="sigmoid", cv=3)

    candidates = {
        "logistic_regression": lr_pipeline,
        "calibrated_hist_gbdt": hgb_calibrated,
    }

    comparison: Dict[str, Dict[str, float]] = {}
    fitted: Dict[str, Any] = {}

    for name, model in candidates.items():
        cv_auc = cross_val_score(model, X_train, y_train, cv=cv, scoring="roc_auc")
        model.fit(X_train, y_train)
        p_test = model.predict_proba(X_test)[:, 1]
        comparison[name] = {
            "cv_roc_auc_mean": round(float(np.mean(cv_auc)), 4),
            "cv_roc_auc_std": round(float(np.std(cv_auc)), 4),
            "test_roc_auc": round(float(roc_auc_score(y_test, p_test)), 4),
            "test_pr_auc": round(float(average_precision_score(y_test, p_test)), 4),
            "test_brier_score": round(float(brier_score_loss(y_test, p_test)), 4),
            "test_log_loss": round(float(log_loss(y_test, p_test)), 4),
            "test_ece_10bin": round(_expected_calibration_error(y_test, p_test, n_bins=10), 4),
        }
        fitted[name] = model

    # Select best model by lowest Brier score (proper scoring rule balancing discrimination & calibration)
    best_name = min(comparison.keys(), key=lambda k: comparison[k]["test_brier_score"])
    best_model = fitted[best_name]

    report = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "dataset": {
            "type": "synthetic_payment_disputes",
            "n_samples": n_samples,
            "n_train": int(len(y_train)),
            "n_test": int(len(y_test)),
            "positive_rate": round(float(np.mean(y)), 4),
            "seed": seed,
            "features": FEATURE_NAMES,
        },
        "selected_model": best_name,
        "selection_criterion": "lowest_test_brier_score",
        "models": comparison,
        "note": "Trained on reproducible synthetic data; advisory-only signal complementing DeterministicPolicyEngine.",
    }

    if save_artifacts:
        ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)
        joblib.dump({"model_name": best_name, "model": best_model, "feature_names": FEATURE_NAMES}, MODEL_PATH)
        with open(METRICS_PATH, "w", encoding="utf-8") as f:
            json.dump(report, f, indent=2)

    return {"model_name": best_name, "model": best_model, "feature_names": FEATURE_NAMES}, report


class RiskScorer:
    def __init__(self, bundle: Optional[Dict[str, Any]] = None):
        if bundle is None:
            if MODEL_PATH.exists():
                bundle = joblib.load(MODEL_PATH)
            else:
                bundle, _ = train_and_evaluate(save_artifacts=True)
        self.model_name: str = bundle["model_name"]
        self.model = bundle["model"]

    def score(
        self,
        *,
        disputed_amount: float,
        transaction_amount: float,
        days_since_tx: float,
        merchant_risk_score: float,
        merchant_dispute_rate: float,
        merchant_status: str,
        customer_prior_chargebacks: int,
        customer_risk_tier: str,
        evidence_authenticity: float,
        payment_method: str = "UPI",
    ) -> RiskAssessment:
        tx_amt = max(float(transaction_amount or disputed_amount or 1.0), 1.0)
        disp_amt = max(float(disputed_amount or 0.0), 0.0)
        ratio = min(max(disp_amt / tx_amt, 0.0), 1.0)
        days = max(float(days_since_tx or 0.0), 0.0)
        m_risk = min(max(float(merchant_risk_score or 0.0), 0.0), 1.0)
        m_rate = min(max(float(merchant_dispute_rate or 0.0), 0.0), 1.0)
        m_prob = 1.0 if str(merchant_status).upper() in ("PROBATION", "SUSPENDED") else 0.0
        c_cb = max(int(customer_prior_chargebacks or 0), 0)
        c_tier = RISK_TIER_MAP.get(str(customer_risk_tier).upper(), 1.0)
        ev_auth = min(max(float(evidence_authenticity if evidence_authenticity is not None else 1.0), 0.0), 1.0)
        is_card = 1.0 if str(payment_method).upper() == "CARD" else 0.0

        features = np.array([[
            math.log1p(disp_amt),
            ratio,
            days,
            m_risk,
            m_rate,
            m_prob,
            float(c_cb),
            c_tier,
            ev_auth,
            is_card,
        ]])
        prob = float(self.model.predict_proba(features)[0, 1])

        drivers: List[str] = []
        if c_cb >= 3:
            drivers.append(f"High customer chargeback count ({c_cb})")
        elif c_cb >= 1:
            drivers.append(f"Prior customer chargebacks ({c_cb})")
        if m_prob > 0 or m_rate >= 0.015:
            drivers.append(f"Elevated merchant risk (rate={m_rate:.3f}, status={merchant_status})")
        if ev_auth < 0.60:
            drivers.append(f"Low evidence authenticity ({ev_auth:.2f})")
        if disp_amt > 10000.0:
            drivers.append(f"High disputed amount (INR {disp_amt:.2f})")
        if days > 30.0:
            drivers.append(f"Aging dispute window ({days:.0f} days)")

        if prob >= 0.60:
            band = "HIGH"
        elif prob >= 0.30:
            band = "MEDIUM"
        else:
            band = "LOW"

        return RiskAssessment(
            chargeback_risk_prob=round(prob, 4),
            risk_band=band,
            top_risk_drivers=drivers[:3],
            model_name=self.model_name,
        )


@lru_cache(maxsize=1)
def get_risk_scorer() -> RiskScorer:
    return RiskScorer()


if __name__ == "__main__":
    _, metrics = train_and_evaluate(save_artifacts=True)
    print(json.dumps(metrics, indent=2))
