---
title: "Tiny Autoregressive Decoder"
slug: "tinylm-decoder"
status: "Planned"
note: "Stubs only"
summary: "Decoder-only causal language model architecture, causal masking helpers, inference generation utilities, and notebooks 08–11 currently exist as planned placeholders."
sources:
  - "src/tinylm/llm/__init__.py"
  - "src/tinylm/llm/causal_mask.py"
  - "src/tinylm/llm/decoder.py"
  - "src/tinylm/llm/model.py"
  - "src/tinylm/inference/__init__.py"
configs:
  - "configs/llm.yaml"
tests: []
notebooks:
  - "notebooks/llm/08_decoder.ipynb"
  - "notebooks/llm/09_causal_attention.ipynb"
  - "notebooks/llm/10_pretraining.ipynb"
  - "notebooks/llm/11_generation.ipynb"
---

## Current Repository State

Unlike the tokenizer and `TinyEmbed` encoder, the decoder-only language model track (`Tiny`) has **not been implemented yet**. Every file dedicated to the autoregressive decoder currently contains only a placeholder stub:

- `src/tinylm/llm/causal_mask.py` — 1-line module docstring (`"""Causal attention mask utilities."""`).
- `src/tinylm/llm/decoder.py` — 1-line module docstring (`"""Decoder block components."""`).
- `src/tinylm/llm/model.py` — 1-line module docstring (`"""Decoder-only language model."""`).
- `src/tinylm/inference/__init__.py` — 1-line module docstring (`"""Inference and text-generation utilities."""`).
- `configs/llm.yaml` — Empty JSON object `{}`.
- `notebooks/llm/08_decoder.ipynb` through `11_generation.ipynb` — 1 markdown heading cell each with zero code cells.

## Reusable Components Already Available

When contributors begin implementing `Tiny`, several tested primitives from the repository are already ready to reuse:

- **Shared Byte-Level BPE Tokenizer (`src/tinylm/tokenizer/bpe.py`)**: Lossless encoding/decoding with `<s>` and `</s>` special tokens.
- **Embeddings & RoPE (`src/tinylm/common/embeddings.py`)**: `TokenEmbedding`, `PositionalEmbedding`, and `RotaryPositionEmbedding` (`apply_rotary_pos_emb`).
- **Causal Multi-Head Attention (`src/tinylm/common/attention.py`)**: `MultiHeadAttention(..., is_causal=True)` already applies a lower-triangular mask (`torch.tril`) to prevent tokens from attending to future positions.
- **Pre-LN Building Blocks**: `LayerNorm` (`src/tinylm/common/normalization.py`) and `FeedForward` (`src/tinylm/common/feedforward.py`).

## What Needs to Be Built

1. **Decoder Stack & LM Head**: Implement `TransformerDecoderLayer`, `TransformerDecoder`, and `Tiny` (with optional weight tying between `TokenEmbedding` and the vocabulary projection head) plus `configs/llm.yaml` parameters.
2. **Causal Pretraining Pipeline**: Next-token prediction dataset/collator (shifted targets, cross-entropy loss ignoring `<pad>`), training loop, and perplexity validation.
3. **Inference & Generation**: Autoregressive decoding in `src/tinylm/inference/` (greedy, temperature, top-k / top-p sampling, and optional KV caching).
4. **Tests & Educational Notebooks**: Unit tests verifying causal leakage prevention (`future tokens cannot change past logits`) and populated code cells in notebooks `08`–`11`.
