"""Evaluation pipelines and metrics for TinyLM and TinyEmbed."""

from tinylm.evaluation.eval_embed import (
    benchmark_latency_and_size,
    evaluate_retrieval,
    evaluate_sts,
    spearman_rank_correlation,
)

__all__ = [
    "benchmark_latency_and_size",
    "evaluate_retrieval",
    "evaluate_sts",
    "spearman_rank_correlation",
]
