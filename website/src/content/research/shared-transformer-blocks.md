---
title: "Shared Transformer Primitives"
slug: "shared-transformer-blocks"
status: "Completed"
note: "Shared across TinyEmbed & Tiny"
summary: "Modular PyTorch building blocks in src/tinylm/common/: TokenEmbedding, PositionalEmbedding, RotaryPositionEmbedding (RoPE), MultiHeadAttention (bidirectional & causal), GELU FeedForward, and LayerNorm."
sources:
  - "src/tinylm/common/__init__.py"
  - "src/tinylm/common/embeddings.py"
  - "src/tinylm/common/attention.py"
  - "src/tinylm/common/feedforward.py"
  - "src/tinylm/common/normalization.py"
configs:
  - "configs/embedding.yaml"
tests:
  - "tests/test_embedding_model.py"
notebooks:
  - "notebooks/embedding/03_embedding_layer.ipynb"
  - "notebooks/embedding/04_self_attention.ipynb"
---

## Architectural Role

`src/tinylm/common/` provides the core neural network building blocks shared by both the bidirectional `TinyEmbed` encoder and the planned autoregressive `Tiny` decoder. Keeping these modules explicit and self-contained makes tensor shapes and mathematical operations transparent for learners.

## Implemented Modules

- **Token & Positional Embeddings (`src/tinylm/common/embeddings.py`)**: `TokenEmbedding` initializes weights with normal distribution `std = 1 / sqrt(hidden_dim)` and zeros out `padding_idx` rows. Positional information is supported via either `PositionalEmbedding` (learned absolute embeddings up to `max_seq_len`) or `RotaryPositionEmbedding` (`base = 10000.0`, precomputing `cos_cached` and `sin_cached` buffers and rotating query/key pairs via `rotate_half()` and `apply_rotary_pos_emb()`). `TransformerEmbedding` wraps token + optional absolute positional embeddings with dropout.
- **Multi-Head Attention (`src/tinylm/common/attention.py`)**: `MultiHeadAttention` projects `[B, L, 384]` into `6` heads of dimension `64`, optionally applies RoPE to `Q` and `K`, scales dot-product scores by `1 / sqrt(head_dim)`, supports 2D/3D/4D padding masks (filling masked positions with `-1e9`), and optionally applies a lower-triangular causal mask when `is_causal=True`.
- **Feed-Forward Network (`src/tinylm/common/feedforward.py`)**: `FeedForward` implements the 4x expansion two-layer MLP (`384 -> 1536 -> 384`) using `nn.GELU()` and dropout.
- **Layer Normalization (`src/tinylm/common/normalization.py`)**: Explicit `LayerNorm` normalizing across the last dimension with `eps = 1e-5` and learnable `gamma` (ones) and `beta` (zeros) when `elementwise_affine=True`.

```python
# Default shared block dimensions (configs/embedding.yaml)
hidden_dim = 384
num_heads = 6       # head_dim = 64
ffn_dim = 1536      # 4x expansion
dropout = 0.1
```

## Verification & Scope Notes

In `tests/test_embedding_model.py`, unit tests independently verify `TokenEmbedding` shapes and zeroed padding vectors, `PositionalEmbedding` output `[1, L, 384]`, `RotaryPositionEmbedding` shapes `[1, 1, L, 64]` and `apply_rotary_pos_emb`, `LayerNorm` zero mean and unit variance, `MultiHeadAttention` with bidirectional padding masks, and `FeedForward` `[B, L, 384]` roundtrip shapes.

> **Scope Note:** While `MultiHeadAttention(..., is_causal=True)` is implemented in `common/attention.py`, dedicated causal-mask unit tests and decoder blocks in `src/tinylm/llm/` are still Planned.
