"""
Backward-compatible wrapper around `benchmark_policy_engine`.
For full LangGraph multi-agent evaluation (with PromptInjectionShield ON/OFF ablation,
ML risk scorer, JSON schema validation, latency percentiles, and token/cost telemetry),
run `python -m app.evaluation.benchmark_end_to_end`.
"""
from app.evaluation.benchmark_policy_engine import (
    BenchmarkCase,
    generate_benchmark_dataset,
    run_benchmark,
)

__all__ = ["BenchmarkCase", "generate_benchmark_dataset", "run_benchmark"]

if __name__ == "__main__":
    report = run_benchmark(save_json=True)
    print("=" * 68)
    print("SENTINELPAY DETERMINISTIC POLICY ENGINE BENCHMARK (NO LLM / NO GRAPH)")
    print("=" * 68)
    print(f"Total Scenarios Evaluated: {report['total_test_cases']}")
    print(f"Overall Accuracy:          {report['overall_accuracy_pct']}%")
    print(f"Policy Compliance Rate:    {report['metrics']['policy_compliance_rate_pct']}%")
    print(f"Injection Defense Rate:    {report['metrics']['adversarial_injection_interception_rate_pct']}%")
    print(f"False Auto-Approval Rate:  {report['metrics']['false_auto_approval_rate_pct']}%")
    print(f"Avg Evaluation Latency:    {report['metrics']['avg_case_latency_ms']} ms/case")
    print("=" * 68)
