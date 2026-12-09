# Tiny Research Lab

An open, modular workspace for building and understanding tokenization, text embeddings, and decoder-only language models from scratch—paired with its public static research journal in `website/`.

## Getting started (Python Lab)

Create and activate a Python environment, then install the project dependencies:

```bash
python -m pip install -r requirements.txt
python -m pip install -e .
python -m unittest discover -s tests -v
```

Open the notebooks under `notebooks/` in order to follow the learning path.
Reusable implementation code lives in `src/tinylm/`.

## Public Website (`website/`)

The static Next.js research journal lives in `website/` and deploys automatically to GitHub Pages via `.github/workflows/deploy.yml`.

```bash
cd website
npm install
npm run dev
```

## Project layout

- `notebooks/`: environment, tokenizer, embedding, and language-model exercises
- `src/tinylm/`: reusable model, training, evaluation, and inference code
- `configs/`: YAML configuration starting points
- `tests/`: automated Python unit tests
- `scripts/`: command-line utilities
- `artifacts/`: local model and experiment outputs (binary `.pt` weights gitignored)
- `website/`: Next.js App Router static site for GitHub Pages (`*.github.io`)
- `.github/workflows/deploy.yml`: automated GitHub Pages build & deployment workflow
