#!/usr/bin/env python3
"""Train TinyEmbed model using InfoNCE contrastive learning with in-batch negatives.

Usage:
    python scripts/train_embed.py --epochs 3 --batch-size 8 --learning-rate 3e-4
"""

import argparse
import os
import sys

# Ensure src/ is on Python search path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "src")))

from tinylm.data.dataset_embed import EmbedDataPipeline
from tinylm.embedding.model import TinyEmbed
from tinylm.tokenizer.bpe import ByteLevelBPETokenizer
from tinylm.training.trainer_embed import TinyEmbedTrainer


def main():
    parser = argparse.ArgumentParser(description="Train TinyEmbed using contrastive learning.")
    parser.add_argument("--epochs", type=int, default=3, help="Number of training epochs.")
    parser.add_argument("--batch-size", type=int, default=8, help="Batch size for training.")
    parser.add_argument("--learning-rate", type=float, default=3e-4, help="AdamW learning rate.")
    parser.add_argument("--temperature", type=float, default=0.05, help="InfoNCE temperature.")
    parser.add_argument(
        "--tokenizer-path",
        type=str,
        default="artifacts/tokenizer/tokenizer.json",
        help="Path to trained tokenizer JSON.",
    )
    parser.add_argument(
        "--save-dir",
        type=str,
        default="artifacts/checkpoints/tinyembed",
        help="Directory to save model checkpoints.",
    )
    args = parser.parse_args()

    print("=== TinyLM Lab: TinyEmbed Contrastive Training ===")

    # 1. Load Tokenizer
    if not os.path.exists(args.tokenizer_path):
        raise FileNotFoundError(
            f"Tokenizer not found at {args.tokenizer_path}. Run scripts/train_tokenizer.py first."
        )
    tokenizer = ByteLevelBPETokenizer.from_file(args.tokenizer_path)
    print(f"Loaded tokenizer with vocabulary size: {tokenizer.current_vocab_size}")

    # 2. Prepare Data Pipeline
    pipeline = EmbedDataPipeline(seed=42)
    pipeline.load_curated_contrastive_data()
    print(f"Loaded {len(pipeline.pairs)} curated contrastive pairs.")

    train_loader, val_loader, _ = pipeline.build_dataloaders(
        tokenizer=tokenizer,
        batch_size=args.batch_size,
        max_seq_len=256,
        padding_idx=tokenizer.special_tokens.get("<pad>", 0),
        train_ratio=0.75,
        val_ratio=0.25,
    )
    print(f"Constructed train loader ({len(train_loader)} batches) and val loader ({len(val_loader)} batches).")

    # 3. Initialize TinyEmbed (6 layers, hidden_dim=384, heads=6, proj_dim=1046)
    model = TinyEmbed(
        vocab_size=tokenizer.current_vocab_size,
        hidden_dim=384,
        num_layers=6,
        num_heads=6,
        ffn_dim=1536,
        max_seq_len=256,
        projection_dim=1046,
        dropout=0.1,
        use_rope=True,
    )
    total_params = sum(p.numel() for p in model.parameters())
    print(f"Initialized TinyEmbed: {total_params:,} parameters | Projection Dim: {model.projection_dim}")

    # 4. Train
    trainer = TinyEmbedTrainer(
        model=model,
        train_dataloader=train_loader,
        val_dataloader=val_loader,
        learning_rate=args.learning_rate,
        temperature=args.temperature,
        max_epochs=args.epochs,
        save_dir=args.save_dir,
    )
    summary = trainer.fit()
    print("\n--- Training Complete ---")
    print(f"Best Validation Loss: {summary['best_val_loss']}")
    print(f"Checkpoints saved to: {args.save_dir}/")


if __name__ == "__main__":
    main()

