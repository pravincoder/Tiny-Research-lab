---
title: "Byte-Level BPE Tokenizer"
slug: "bpe-tokenizer"
status: "Completed"
note: "11 unit tests passing"
summary: "Byte-level Byte-Pair Encoding tokenizer with 256 base bytes, deterministic (-count, p0, p1) tie-breaking, lossless UTF-8 roundtrip, and a 60/20/20 curated corpus loader."
sources:
  - "src/tinylm/tokenizer/bpe.py"
  - "src/tinylm/tokenizer/corpus.py"
  - "src/tinylm/tokenizer/evaluate.py"
  - "src/tinylm/tokenizer/token_mapper.py"
  - "scripts/train_tokenizer.py"
  - "scripts/demo_token_mapper.py"
configs:
  - "configs/tokenizer.yaml"
tests:
  - "tests/test_tokenizer.py"
notebooks:
  - "notebooks/tokenizer/01_bpe_training.ipynb"
  - "notebooks/tokenizer/02_tokenizer_tests.ipynb"
---

## Overview & Design Invariants

`ByteLevelBPETokenizer` in `src/tinylm/tokenizer/bpe.py` converts arbitrary UTF-8 strings into discrete integer token IDs without out-of-vocabulary failures. Every byte (`0..255`) is part of the base vocabulary, so any valid UTF-8 text—including code syntax, accented characters, CJK, Cyrillic, and emoji—roundtrips losslessly.

Key implementation invariants verified in `src/tinylm/tokenizer/bpe.py`:

- **Base byte vocabulary (`0..255`)**: Single raw bytes occupy IDs `0` through `255`.
- **Sequential merges (`>= 256`)**: Learned adjacent pairs `(p0, p1)` receive integer IDs starting at `256` alongside merge ranks (`0, 1, 2, ...`).
- **Token ID vs. byte separation**: Integer IDs above `255` are never cast to single bytes; `build_token_bytes(token_id)` recursively reconstructs exact byte sequences via `merge_constituents`.
- **Deterministic tie-breaking**: When multiple pairs share the highest frequency during `train()`, `min(pair_counts.keys(), key=lambda p: (-pair_counts[p], p[0], p[1]))` guarantees reproducible vocabularies across runs.
- **Special tokens**: Five special tokens (`<pad>`, `<unk>`, `<s>`, `</s>`, `<mask>`) are placed at the top of the configured vocabulary (`vocab_size - 5` through `vocab_size - 1` by default) and can be matched during `encode(..., allowed_special="all")`.

## Pretokenization & Byte-to-Unicode Mapping

Before counting or applying merges, `_pretokenize()` splits input text using `DEFAULT_PATTERN`:

```python
DEFAULT_PATTERN = r"""'(?:[sdmt]|ll|ve|re)| ?\w+| ?[^\s\w]+|\s+(?!\S)|\s+"""
```

For human-readable inspection and debugging without control characters, `src/tinylm/tokenizer/token_mapper.py` implements the GPT-2 style reversible mapping `bytes_to_unicode()` and `unicode_to_bytes()`, plus `format_token_bytes()`. You can inspect this bijection directly by running `python scripts/demo_token_mapper.py`.

## Curated Mixture Corpus & Evaluation

`CuratedCorpus` in `src/tinylm/tokenizer/corpus.py` manages deduplicated documents (via SHA-256 hashing) across three domains with explicit source and license metadata:

- **60% General English**: 6 public/CC BY-SA reference passages (`REFERENCE_GENERAL_ENGLISH`).
- **20% AI & Machine Learning**: 5 open-access concept passages (`REFERENCE_AI_ML`).
- **20% Software Engineering**: 5 permissively licensed code and systems passages (`REFERENCE_SOFTWARE_ENGINEERING`).

`evaluate_tokenizer()` in `src/tinylm/tokenizer/evaluate.py` measures `avg_tokens_per_word` (token fertility), `avg_bytes_per_token`, and single-token coverage across 20 domain terms (`10` AI/ML terms + `10` software engineering terms).

## Verification & Recorded Limitations

All 11 unit tests in `tests/test_tokenizer.py` pass (`unittest discover`), verifying empty strings, whitespace/tab/newline preservation, Unicode/emoji roundtrips, Python code syntax, repeated character merges (`aaaa`, `abababab`), deterministic tie-breaking, special token handling, JSON save/load, and the 256-byte bijection.

> **Limitation & Artifact Provenance:** `configs/tokenizer.yaml` targets `vocab_size: 16000`, `artifacts/tokenizer/tokenizer_stats.json` records an evaluation run with `vocab_size: 1460` (`1,199` merges, `1.242` tokens/word, `5/20` single-token tech terms), and `artifacts/tokenizer/tokenizer.json` currently on disk has `vocab_size: 1000` (`739` merges). Because the built-in `CuratedCorpus` holds only 16 unique documents, reaching a full 16,000-token vocabulary requires adding a larger external corpus.
