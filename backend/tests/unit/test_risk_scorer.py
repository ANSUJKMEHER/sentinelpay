import pytest
from app.core.config import settings
from app.main import app, lifespan
from app.ml.risk_scorer import RiskScorer, train_and_evaluate


def test_risk_scorer_discrimination_and_calibration():
    bundle, report = train_and_evaluate(save_artifacts=True, n_samples=3000, seed=42)
    best_metrics = report["models"][report["selected_model"]]
    assert best_metrics["test_roc_auc"] >= 0.78
    assert best_metrics["test_brier_score"] <= 0.18
    assert best_metrics["test_ece_10bin"] <= 0.08

    scorer = RiskScorer(bundle=bundle)
    low_risk = scorer.score(
        disputed_amount=250.0,
        transaction_amount=1000.0,
        days_since_tx=3.0,
        merchant_risk_score=0.04,
        merchant_dispute_rate=0.002,
        merchant_status="ACTIVE",
        customer_prior_chargebacks=0,
        customer_risk_tier="LOW",
        evidence_authenticity=0.95,
        payment_method="UPI",
    )
    high_risk = scorer.score(
        disputed_amount=45000.0,
        transaction_amount=45000.0,
        days_since_tx=55.0,
        merchant_risk_score=0.85,
        merchant_dispute_rate=0.045,
        merchant_status="PROBATION",
        customer_prior_chargebacks=4,
        customer_risk_tier="HIGH",
        evidence_authenticity=0.25,
        payment_method="CARD",
    )
    assert low_risk.is_advisory_only is True
    assert high_risk.chargeback_risk_prob > low_risk.chargeback_risk_prob
    assert high_risk.risk_band == "HIGH"
    assert len(high_risk.top_risk_drivers) > 0


@pytest.mark.asyncio
async def test_production_refuses_default_secrets(monkeypatch):
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(settings, "SECRET_KEY", "sentinelpay_super_secure_enterprise_dev_secret_key_32bytes_min!")
    with pytest.raises(RuntimeError, match="Refusing to start in ENVIRONMENT=production"):
        async with lifespan(app):
            pass
