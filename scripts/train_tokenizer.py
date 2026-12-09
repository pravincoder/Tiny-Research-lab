#!/usr/bin/env python3
"""Train and evaluate the byte-level BPE tokenizer on the curated mixture corpus.

Usage:
    python scripts/train_tokenizer.py --vocab-size 16000 --output artifacts/tokenizer/tokenizer.json
"""

import argparse
import json
import os
import sys

# Ensure src/ is on Python search path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "src")))

from tinylm.tokenizer.bpe import ByteLevelBPETokenizer
from tinylm.tokenizer.corpus import CuratedCorpus
from tinylm.tokenizer.evaluate import evaluate_tokenizer


def main():
    parser = argparse.ArgumentParser(description="Train ByteLevelBPETokenizer on mixture corpus.")
    parser.add_argument("--vocab-size", type=int, default=16000, help="Target vocabulary size.")
    parser.add_argument("--samples", type=int, default=200, help="Number of corpus samples.")
    parser.add_argument(
        "--output",
        type=str,
        default="artifacts/tokenizer/tokenizer.json",
        help="Path to save trained tokenizer JSON.",
    )
    parser.add_argument(
        "--stats-output",
        type=str,
        default="artifacts/tokenizer/tokenizer_stats.json",
        help="Path to save evaluation statistics JSON.",
    )
    args = parser.parse_args()

    print(f"=== TinyLM Lab: Byte-Level BPE Tokenizer Training ===")
    print(f"Target Vocabulary Size : {args.vocab_size}")
    print(f"Output File Path       : {args.output}")

    # 1. Prepare Curated Mixture Corpus (60% General English, 20% AI/ML, 20% Software Eng)
    corpus = CuratedCorpus(seed=42)
    corpus.load_curated_reference_data()
    print(f"Loaded {len(corpus.documents)} unique reference documents.")

    samples = corpus.sample_mixture(total_samples=args.samples, weights=(0.60, 0.20, 0.20))
    train_texts, val_texts = corpus.train_val_split(samples, train_ratio=0.85)
    print(f"Corpus split: {len(train_texts)} train texts, {len(val_texts)} validation texts.")

    # 2. Train Tokenizer
    tokenizer = ByteLevelBPETokenizer(vocab_size=args.vocab_size)
    print("Training BPE merges...")
    tokenizer.train(train_texts, min_frequency=2, verbose=False)
    print(f"Training complete! Merges learned: {len(tokenizer.merges)}")
    print(f"Active vocabulary size: {tokenizer.current_vocab_size}")

    # 3. Save Tokenizer
    tokenizer.save(args.output)
    print(f"Tokenizer saved to {args.output}")

    # 4. Evaluate Tokenizer Quality
    print("Evaluating tokenization quality on validation partition...")
    stats = evaluate_tokenizer(tokenizer, val_texts)

    print("\n--- Tokenization Statistics ---")
    print(f"Total validation tokens : {stats['total_tokens']}")
    print(f"Average tokens / word   : {stats['avg_tokens_per_word']:.3f}")
    print(f"Average bytes / token   : {stats['avg_bytes_per_token']:.3f}")
    print(f"Token fertility         : {stats['token_fertility']:.3f}")
    print(
        f"Technical terms coverage: {stats['single_token_terms']}/{stats['tech_terms_evaluated']} "
        f"({stats['single_token_percentage']}%) as single tokens"
    )

    os.makedirs(os.path.dirname(os.path.abspath(args.stats_output)), exist_ok=True)
    with open(args.stats_output, "w", encoding="utf-8") as f:
        json.dump(stats, f, indent=2)
    print(f"Evaluation report saved to {args.stats_output}")


if __name__ == "__main__":
    main()

