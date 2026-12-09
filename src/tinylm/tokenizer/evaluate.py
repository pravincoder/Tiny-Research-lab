"""Evaluation and diagnostic metrics for Byte-Level BPE Tokenizer."""

from __future__ import annotations

from typing import Dict, List, Union
from tinylm.tokenizer.bpe import ByteLevelBPETokenizer


TECHNICAL_TERMS_AI = [
    "transformer",
    "attention",
    "self-attention",
    "encoder",
    "decoder",
    "rotary",
    "embedding",
    "contrastive",
    "infonce",
    "backpropagation",
]

TECHNICAL_TERMS_SE = [
    "def",
    "class",
    "return",
    "async",
    "await",
    "binary_search",
    "cache",
    "algorithm",
    "import",
    "docker",
]


def evaluate_tokenizer(
    tokenizer: ByteLevelBPETokenizer,
    val_texts: List[str],
    tech_terms: List[str] | None = None,
) -> Dict[str, Union[int, float, Dict]]:
    """Compute comprehensive diagnostic and fertility statistics on a validation set."""
    if tech_terms is None:
        tech_terms = TECHNICAL_TERMS_AI + TECHNICAL_TERMS_SE

    total_tokens = 0
    total_words = 0
    total_bytes = 0

    for text in val_texts:
        encoded = tokenizer.encode(text)
        words = text.strip().split()
        raw_bytes = text.encode("utf-8")

        total_tokens += len(encoded)
        total_words += len(words)
        total_bytes += len(raw_bytes)

    avg_tokens_per_word = total_tokens / total_words if total_words > 0 else 0.0
    avg_bytes_per_token = total_bytes / total_tokens if total_tokens > 0 else 0.0
    fertility = avg_tokens_per_word

    term_stats = tokenizer.term_coverage(tech_terms)
    single_token_count = sum(1 for v in term_stats.values() if v["is_single_token"])
    single_token_pct = (single_token_count / len(tech_terms)) * 100.0 if tech_terms else 0.0

    return {
        "num_merges": len(tokenizer.merges),
        "vocab_size": tokenizer.current_vocab_size,
        "validation_samples": len(val_texts),
        "total_tokens": total_tokens,
        "total_words": total_words,
        "total_bytes": total_bytes,
        "avg_tokens_per_word": round(avg_tokens_per_word, 4),
        "avg_bytes_per_token": round(avg_bytes_per_token, 4),
        "token_fertility": round(fertility, 4),
        "tech_terms_evaluated": len(tech_terms),
        "single_token_terms": single_token_count,
        "single_token_percentage": round(single_token_pct, 2),
        "term_coverage_details": term_stats,
    }

