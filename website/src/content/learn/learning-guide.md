---
title: "Learning Path Guide"
slug: "learning-guide"
status: "In Progress"
note: "8 active notebooks · 4 planned"
summary: "How to follow the Tiny-Research-lab notebooks from byte-level tokenization to transformer encoders and contrastive training."
sources: []
configs: []
tests: []
notebooks: []
---

## How the Learning Path Works

The repository follows a bottom-up progression: every concept is first introduced in an interactive Jupyter notebook under `notebooks/` and backed by modular PyTorch/Python code in `src/tinylm/` plus automated checks in `tests/`.

1. **Start with Foundations (`00`–`03`)**: Verify your Python and PyTorch environment, learn how Byte-Level BPE avoids out-of-vocabulary errors, test UTF-8 and emoji edge cases, and inspect how `TokenEmbedding` and Rotary Position Embeddings (`RoPE`) turn token IDs into `[B, L, 384]` tensors.
2. **Move to Architecture & Contrastive Learning (`04`–`07`)**: Trace scaled dot-product self-attention, stack 6 Pre-LN encoder layers, apply mask-aware mean pooling to ignore padding, project `384 -> 1046` dimensions with L2 normalization, and train with symmetric `InfoNCELoss`.
3. **Upcoming Autoregressive Track (`08`–`11`)**: Notebooks `08_decoder.ipynb` through `11_generation.ipynb` are currently single-heading markdown placeholders waiting for `src/tinylm/llm/` and `src/tinylm/inference/`.

## Running Notebooks Locally

Clone `Tiny-Research-lab`, install dependencies (`torch`, `PyYAML`, `ipykernel`, `pytest`) plus the editable `tinylm` package (`pip install -e .`), and open the notebooks in numerical order.
