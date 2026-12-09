#!/usr/bin/env python3
"""Evaluate TinyEmbed on STS, Retrieval, and benchmark against random & unprojected baselines.

Usage:
    python scripts/eval_embed.py --checkpoint artifacts/checkpoints/tinyembed/best_model.pt
"""

import argparse
import os
import sys
import torch

# Ensure src/ is on Python search path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "src")))

from tinylm.embedding.model import TinyEmbed
from tinylm.evaluation.eval_embed import (
    benchmark_latency_and_size,
    evaluate_retrieval,
    evaluate_sts,
)
from tinylm.tokenizer.bpe import ByteLevelBPETokenizer


def main():
    parser = argparse.ArgumentParser(description="Evaluate TinyEmbed on STS and Retrieval.")
    parser.add_argument(
        "--checkpoint",
        type=str,
        default="artifacts/checkpoints/tinyembed/best_model.pt",
        help="Path to trained checkpoint.",
    )
    parser.add_argument(
        "--tokenizer-path",
        type=str,
        default="artifacts/tokenizer/tokenizer.json",
        help="Path to tokenizer JSON.",
    )
    args = parser.parse_args()

    print("=== TinyLM Lab: TinyEmbed Comprehensive Evaluation ===")

    # 1. Load Tokenizer
    tokenizer = ByteLevelBPETokenizer.from_file(args.tokenizer_path)

    # 2. Load Trained TinyEmbed Model
    model = TinyEmbed(
        vocab_size=tokenizer.current_vocab_size,
        hidden_dim=384,
        num_layers=6,
        num_heads=6,
        ffn_dim=1536,
        projection_dim=1046,
        use_rope=True,
    )

    if os.path.exists(args.checkpoint):
        ckpt = torch.load(args.checkpoint, map_location="cpu")
        model.load_state_dict(ckpt["model_state_dict"])
        print(f"Loaded trained checkpoint from: {args.checkpoint}")
    else:
        print(f"Checkpoint not found at {args.checkpoint}. Running evaluation on randomly initialized model.")

    # 3. Create Random Baseline for comparison
    random_model = TinyEmbed(
        vocab_size=tokenizer.current_vocab_size,
        hidden_dim=384,
        num_layers=6,
        num_heads=6,
        ffn_dim=1536,
        projection_dim=1046,
        use_rope=True,
    )

    # 4. Held-out STS Benchmark Data
    sts_held_out = [
        (
            "Self-attention allows tokens to dynamically attend to all other sequence positions.",
            "Each token representation is computed as a weighted sum of all sequence positions in self-attention.",
            1.0,
        ),
        (
            "How to perform binary search in Python?",
            "Binary search divides the sorted search space in half at each iteration.",
            0.9,
        ),
        (
            "A vast library provides quiet reading spaces and access to books.",
            "Public libraries offer communities books and quiet study environments.",
            0.85,
        ),
        (
            "The weather was sunny and warm throughout the morning.",
            "Clear blue skies made for a delightful start to the day.",
            0.80,
        ),
        (
            "The cat slept soundly on the living room rug.",
            "A spacecraft launched into orbit carrying commercial satellites.",
            0.05,
        ),
        (
            "Python functions can return multiple values as a tuple.",
            "Ancient Greek philosophers debated the nature of ethics and reality.",
            0.02,
        ),
    ]

    print("\n--- 1. Semantic Textual Similarity (Spearman Rank Correlation) ---")
    sts_trained = evaluate_sts(model, tokenizer, sts_held_out)
    sts_random = evaluate_sts(random_model, tokenizer, sts_held_out)
    print(f"Trained TinyEmbed   : Spearman r = {sts_trained['spearman_correlation']:.4f}")
    print(f"Random Baseline     : Spearman r = {sts_random['spearman_correlation']:.4f}")

    # 5. Held-out Retrieval Benchmark Data
    queries = [
        "How does binary search work?",
        "What is self-attention?",
        "Why use Docker containers?",
    ]
    passages = [
        "Binary search repeatedly bisects a sorted array to locate a key in logarithmic time.",
        "Self-attention maps queries and keys to attention weights for weighted value aggregation.",
        "Docker packages code and system libraries into portable, isolated containers.",
        "The quick brown fox jumps over the lazy sleeping dog in the forest.",
        "Baking bread requires flour, water, yeast, salt, and controlled fermentation.",
    ]
    relevant_ids = [0, 1, 2]

    print("\n--- 2. Information Retrieval Benchmark (Recall@K & MRR) ---")
    ret_trained = evaluate_retrieval(model, tokenizer, queries, passages, relevant_ids)
    ret_random = evaluate_retrieval(random_model, tokenizer, queries, passages, relevant_ids)
    print(f"Trained TinyEmbed   : Recall@1 = {ret_trained['recall@1']:.2f} | MRR = {ret_trained['mrr']:.4f} | nDCG@5 = {ret_trained['ndcg@5']:.4f}")
    print(f"Random Baseline     : Recall@1 = {ret_random['recall@1']:.2f} | MRR = {ret_random['mrr']:.4f} | nDCG@5 = {ret_random['ndcg@5']:.4f}")

    # 6. Model Profile & Latency
    print("\n--- 3. Model Profiling & Inference Latency ---")
    profile = benchmark_latency_and_size(model, tokenizer, num_runs=20)
    print(f"Total Parameters     : {profile['total_parameters']:,}")
    print(f"Model Disk Size      : {profile['model_size_mb']:.2f} MB")
    print(f"Output Dimension     : {profile['projection_dim']}")
    print(f"Latency per Sentence : {profile['latency_ms_per_sentence']:.2f} ms")

    # 7. Example Inference
    print("\n--- 4. Live Inference Example ---")
    sentence = "Transformer models revolutionize natural language processing."
    emb = model.encode(sentence, tokenizer=tokenizer)
    print(f"Input text           : '{sentence}'")
    print(f"Embedding shape      : {list(emb.shape)} (Expected: [1, 1046])")
    print(f"L2 Norm check        : {torch.norm(emb, p=2).item():.6f} (Expected: ~1.000000)")

    # Closest passage retrieval
    sims = torch.matmul(emb, model.encode(passages, tokenizer=tokenizer).transpose(0, 1))[0]
    best_idx = torch.argmax(sims).item()
    print(f"Top Retrieved Passage: '{passages[best_idx]}' (Score: {sims[best_idx].item():.4f})")


if __name__ == "__main__":
    main()

