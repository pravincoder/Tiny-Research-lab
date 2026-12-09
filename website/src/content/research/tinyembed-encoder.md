---
title: "TinyEmbed Contrastive Encoder"
slug: "tinyembed-encoder"
status: "Experimental"
note: "14 model & training tests passing"
summary: "6-layer Pre-LN bidirectional Transformer encoder (384-d, 6 heads, RoPE) with mask-aware mean pooling, 1046-d linear projection, L2 normalization, and InfoNCE contrastive training."
sources:
  - "src/tinylm/embedding/encoder.py"
  - "src/tinylm/embedding/pooling.py"
  - "src/tinylm/embedding/model.py"
  - "src/tinylm/data/dataset_embed.py"
  - "src/tinylm/training/losses.py"
  - "src/tinylm/training/scheduler.py"
  - "src/tinylm/training/trainer_embed.py"
  - "src/tinylm/evaluation/eval_embed.py"
  - "scripts/train_embed.py"
  - "scripts/eval_embed.py"
configs:
  - "configs/embedding.yaml"
tests:
  - "tests/test_embedding_model.py"
  - "tests/test_embedding_training.py"
notebooks:
  - "notebooks/embedding/05_encoder.ipynb"
  - "notebooks/embedding/06_projection_1024.ipynb"
  - "notebooks/embedding/07_contrastive_training.ipynb"
---

## Model Architecture

`TinyEmbed` (`src/tinylm/embedding/model.py`) is a 6-layer bidirectional Transformer encoder designed to produce fixed-dimensional L2-normalized sentence embeddings:

1. **Embeddings**: `TokenEmbedding` (`384-d`, zeroed padding row) combined with `RotaryPositionEmbedding` (`head_dim = 64`, `max_seq_len = 256`) by default (`use_rope=True`), or `PositionalEmbedding` when `use_rope=False`.
2. **Pre-LN Encoder Stack (`src/tinylm/embedding/encoder.py`)**: `TransformerEncoder` stacks 6 `TransformerEncoderLayer` blocks (`is_causal=False`, `ffn_dim=1536`, `dropout=0.1`) followed by `final_ln`.
3. **Mask-Aware Mean Pooling (`src/tinylm/embedding/pooling.py`)**: `MaskAwareMeanPooling` averages hidden states over valid tokens only (`attention_mask == 1`), preventing padding vectors from diluting embeddings.
4. **Projection & L2 Normalization**: A bias-free linear layer maps `384 -> 1046` dimensions, followed by `F.normalize(..., p=2, dim=-1)` so `||e||_2 = 1.0`. (`return_unprojected=True` returns L2-normalized `384-d` pooled vectors.)

## Data Pipeline, Training & Evaluation

- **Data Pipeline (`src/tinylm/data/dataset_embed.py`)**: `EmbedDataPipeline` cleans text, deduplicates pairs with SHA-256, loads 15 curated contrastive pairs across AI/ML, software engineering, and general English, and constructs disjoint train/val/test `DataLoader`s using `EmbedCollator` for dynamic batch padding. `TripletDataset` and `TextTriplet` data structures are also defined.
- **Contrastive Objective (`src/tinylm/training/losses.py`)**: `InfoNCELoss` computes symmetric cross-entropy over an in-batch cosine similarity matrix scaled by `1 / temperature` (`0.05` default). `CosineSimilarityLoss` (MSE against continuous scores) is also implemented.
- **Trainer (`src/tinylm/training/trainer_embed.py`)**: `TinyEmbedTrainer` auto-selects CUDA, MPS, or CPU, applies AMP when on CUDA/MPS, separates decay vs. no-decay AdamW parameter groups, clips gradients (`1.0`), steps `get_cosine_schedule_with_warmup()`, saves per-epoch and `best_model.pt` checkpoints, and writes `training_history.json`.
- **Evaluation (`src/tinylm/evaluation/eval_embed.py`)**: Implements `spearman_rank_correlation`, `evaluate_sts`, `evaluate_retrieval` (`MRR`, `Recall@1/3/5`, `nDCG@5`), and `benchmark_latency_and_size`.

## Measured Artifacts & Recorded Limitations

A 3-epoch CPU verification run saved in `artifacts/checkpoints/tinyembed/training_history.json` (`9` steps, `4.54s`) achieved `best_val_loss: 1.3933` at Epoch 1 (`train_loss` decreased `1.6513 -> 0.7381 -> 0.1941`, while `val_loss` moved `1.3933 -> 1.3953 -> 2.1273`).

> **Recorded Limitations:**
> - Training so far has only run on the 15-pair curated micro-dataset, causing validation loss to diverge by Epoch 3; `TinyEmbed` is therefore marked **Experimental** rather than a trained benchmark model.
> - `scripts/train_embed.py` hardcodes architectural hyperparameters (`384`, `6`, `1046`) and pulls `vocab_size` from the loaded tokenizer (`1000` on disk) instead of reading `configs/embedding.yaml`.
> - In `TinyEmbed.encode(..., normalize_embeddings=False)`, the unnormalized branch re-runs `self.encoder(self.token_embedding(input_ids))` without positional/RoPE frequencies.
> - `CosineSimilarityLoss` and `TripletDataset` are implemented and untested inside `TinyEmbedTrainer`, and no `eval_embed.py` benchmark JSON output has been saved to `artifacts/`.
