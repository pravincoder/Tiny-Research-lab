"""Evaluation pipeline for TinyEmbed embeddings on Semantic Similarity and Retrieval tasks."""

from __future__ import annotations

import math
import time
from typing import Dict, List, Optional, Tuple, Union
import torch
import torch.nn.functional as F

from tinylm.embedding.model import TinyEmbed
from tinylm.tokenizer.bpe import ByteLevelBPETokenizer


def spearman_rank_correlation(x: List[float], y: List[float]) -> float:
    """Compute Spearman rank correlation between two continuous arrays."""
    assert len(x) == len(y), "Inputs must have identical length"
    n = len(x)
    if n <= 1:
        return 0.0

    def get_ranks(values: List[float]) -> List[float]:
        indexed = sorted(enumerate(values), key=lambda item: item[1])
        ranks = [0.0] * n
        i = 0
        while i < n:
            j = i
            while j < n - 1 and math.isclose(indexed[j][1], indexed[j + 1][1]):
                j += 1
            avg_rank = (i + j + 2) / 2.0  # 1-based ranking
            for k in range(i, j + 1):
                ranks[indexed[k][0]] = avg_rank
            i = j + 1
        return ranks

    rank_x = get_ranks(x)
    rank_y = get_ranks(y)

    mean_rx = sum(rank_x) / n
    mean_ry = sum(rank_y) / n

    numerator = sum((rx - mean_rx) * (ry - mean_ry) for rx, ry in zip(rank_x, rank_y))
    den_x = sum((rx - mean_rx) ** 2 for rx in rank_x)
    den_y = sum((ry - mean_ry) ** 2 for ry in rank_y)

    denominator = math.sqrt(den_x * den_y)
    if denominator == 0.0:
        return 0.0
    return numerator / denominator


def evaluate_sts(
    model: TinyEmbed,
    tokenizer: ByteLevelBPETokenizer,
    pairs: List[Tuple[str, str, float]],
    batch_size: int = 32,
    device: Optional[Union[str, torch.device]] = None,
) -> Dict[str, float]:
    """Evaluate Semantic Textual Similarity using Spearman rank correlation.

    Args:
        model: TinyEmbed instance
        tokenizer: ByteLevelBPETokenizer
        pairs: List of (sentence_a, sentence_b, gold_score)
        batch_size: Batch size for encoding
        device: Target device

    Returns:
        Dictionary with spearman_correlation, cosine_mean, cosine_std.
    """
    model.eval()
    texts_a = [p[0] for p in pairs]
    texts_b = [p[1] for p in pairs]
    gold_scores = [p[2] for p in pairs]

    embs_a = model.encode(texts_a, tokenizer=tokenizer, batch_size=batch_size, device=device)
    embs_b = model.encode(texts_b, tokenizer=tokenizer, batch_size=batch_size, device=device)

    # Cosine similarities between L2-normalized embeddings is simply dot product
    cos_sims = torch.sum(embs_a * embs_b, dim=-1).cpu().tolist()

    spearman_corr = spearman_rank_correlation(cos_sims, gold_scores)

    return {
        "num_pairs": len(pairs),
        "spearman_correlation": round(spearman_corr, 4),
        "mean_cosine_sim": round(sum(cos_sims) / len(cos_sims), 4) if cos_sims else 0.0,
    }


def evaluate_retrieval(
    model: TinyEmbed,
    tokenizer: ByteLevelBPETokenizer,
    queries: List[str],
    corpus_passages: List[str],
    relevant_indices: List[int],  # index of ground-truth passage for each query
    top_k_values: Tuple[int, ...] = (1, 3, 5),
    batch_size: int = 32,
    device: Optional[Union[str, torch.device]] = None,
) -> Dict[str, float]:
    """Evaluate retrieval metrics (Recall@K, MRR, nDCG@K)."""
    model.eval()
    q_embs = model.encode(queries, tokenizer=tokenizer, batch_size=batch_size, device=device)
    c_embs = model.encode(corpus_passages, tokenizer=tokenizer, batch_size=batch_size, device=device)

    # Similarity matrix: [num_queries, num_passages]
    sims = torch.matmul(q_embs, c_embs.transpose(0, 1))

    mrr_sum = 0.0
    recall_at_k: Dict[int, int] = {k: 0 for k in top_k_values}
    ndcg_sum = 0.0
    num_queries = len(queries)

    for i in range(num_queries):
        rel_idx = relevant_indices[i]
        ranked_indices = torch.argsort(sims[i], descending=True).cpu().tolist()

        rank = ranked_indices.index(rel_idx) + 1  # 1-based rank
        mrr_sum += 1.0 / rank

        for k in top_k_values:
            if rel_idx in ranked_indices[:k]:
                recall_at_k[k] += 1

        # Binary nDCG@5: DCG / IDCG (IDCG = 1.0 since only 1 relevant doc)
        if rank <= 5:
            ndcg_sum += 1.0 / math.log2(rank + 1)

    results: Dict[str, float] = {
        "num_queries": num_queries,
        "num_passages": len(corpus_passages),
        "mrr": round(mrr_sum / max(num_queries, 1), 4),
        "ndcg@5": round(ndcg_sum / max(num_queries, 1), 4),
    }

    for k in top_k_values:
        results[f"recall@{k}"] = round(recall_at_k[k] / max(num_queries, 1), 4)

    return results


def benchmark_latency_and_size(
    model: TinyEmbed,
    tokenizer: ByteLevelBPETokenizer,
    sample_sentence: str = "The quick brown fox jumps over the lazy dog.",
    num_runs: int = 50,
    device: Optional[Union[str, torch.device]] = None,
) -> Dict[str, Union[float, int]]:
    """Benchmark inference latency (ms/sentence), parameter count, and size in MB."""
    model.eval()
    if device is None:
        device = next(model.parameters()).device
    else:
        device = torch.device(device)
        model.to(device)

    # Warmup
    for _ in range(5):
        _ = model.encode([sample_sentence], tokenizer=tokenizer, device=device)

    # Measure latency
    start = time.perf_counter()
    for _ in range(num_runs):
        _ = model.encode([sample_sentence], tokenizer=tokenizer, device=device)
    elapsed = time.perf_counter() - start

    latency_ms = (elapsed / num_runs) * 1000.0

    # Parameter count
    total_params = sum(p.numel() for p in model.parameters())
    trainable_params = sum(p.numel() for p in model.parameters() if p.requires_grad)
    model_size_mb = total_params * 4 / (1024 * 1024)  # 4 bytes per float32

    return {
        "latency_ms_per_sentence": round(latency_ms, 2),
        "total_parameters": total_params,
        "trainable_parameters": trainable_params,
        "model_size_mb": round(model_size_mb, 2),
        "projection_dim": model.projection_dim,
    }

