export const REPO_CONFIG = {
  owner: "pravincoder",
  name: "Tiny-Research-lab",
  branch: "main",
  url: "https://github.com/pravincoder/Tiny-Research-lab",
  issuesUrl: "https://github.com/pravincoder/Tiny-Research-lab/issues",
  pullsUrl: "https://github.com/pravincoder/Tiny-Research-lab/pulls",
  discussionsUrl: "https://github.com/pravincoder/Tiny-Research-lab/discussions",
} as const;

/**
 * Tracked paths verified against `git ls-files` on Tiny-Research-lab@main.
 * Binary checkpoints (*.pt) are gitignored and intentionally excluded here.
 */
export const TRACKED_REPO_PATHS = {
  readme: "README.md",
  pyproject: "pyproject.toml",
  requirements: "requirements.txt",
  gitignore: ".gitignore",

  // Configs
  configTokenizer: "configs/tokenizer.yaml",
  configEmbedding: "configs/embedding.yaml",
  configLlm: "configs/llm.yaml",

  // Package roots
  tinylmInit: "src/tinylm/__init__.py",
  dataInit: "src/tinylm/data/__init__.py",
  evaluationInit: "src/tinylm/evaluation/__init__.py",
  trainingInit: "src/tinylm/training/__init__.py",

  // Common modules
  commonInit: "src/tinylm/common/__init__.py",
  commonAttention: "src/tinylm/common/attention.py",
  commonEmbeddings: "src/tinylm/common/embeddings.py",
  commonFeedforward: "src/tinylm/common/feedforward.py",
  commonNormalization: "src/tinylm/common/normalization.py",

  // Tokenizer modules
  tokenizerInit: "src/tinylm/tokenizer/__init__.py",
  tokenizerBpe: "src/tinylm/tokenizer/bpe.py",
  tokenizerCorpus: "src/tinylm/tokenizer/corpus.py",
  tokenizerEvaluate: "src/tinylm/tokenizer/evaluate.py",
  tokenizerMapper: "src/tinylm/tokenizer/token_mapper.py",

  // Embedding modules
  embeddingInit: "src/tinylm/embedding/__init__.py",
  embeddingEncoder: "src/tinylm/embedding/encoder.py",
  embeddingModel: "src/tinylm/embedding/model.py",
  embeddingPooling: "src/tinylm/embedding/pooling.py",

  // LLM stubs (Planned)
  llmInit: "src/tinylm/llm/__init__.py",
  llmCausalMask: "src/tinylm/llm/causal_mask.py",
  llmDecoder: "src/tinylm/llm/decoder.py",
  llmModel: "src/tinylm/llm/model.py",

  // Data, Training, Evaluation, Inference
  dataEmbed: "src/tinylm/data/dataset_embed.py",
  trainingLosses: "src/tinylm/training/losses.py",
  trainingScheduler: "src/tinylm/training/scheduler.py",
  trainingEmbedTrainer: "src/tinylm/training/trainer_embed.py",
  evalEmbed: "src/tinylm/evaluation/eval_embed.py",
  inferenceInit: "src/tinylm/inference/__init__.py",

  // Scripts
  scriptTrainTokenizer: "scripts/train_tokenizer.py",
  scriptDemoTokenMapper: "scripts/demo_token_mapper.py",
  scriptTrainEmbed: "scripts/train_embed.py",
  scriptEvalEmbed: "scripts/eval_embed.py",

  // Tests
  testTokenizer: "tests/test_tokenizer.py",
  testEmbeddingModel: "tests/test_embedding_model.py",
  testEmbeddingTraining: "tests/test_embedding_training.py",

  // Artifacts (JSON metadata only; .pt weights are local/gitignored)
  artifactTokenizerJson: "artifacts/tokenizer/tokenizer.json",
  artifactTokenizerStats: "artifacts/tokenizer/tokenizer_stats.json",
  artifactEmbedHistory: "artifacts/checkpoints/tinyembed/training_history.json",

  // Notebooks
  nbEnvironment: "notebooks/00_environment.ipynb",
  nbBpeTraining: "notebooks/tokenizer/01_bpe_training.ipynb",
  nbTokenizerTests: "notebooks/tokenizer/02_tokenizer_tests.ipynb",
  nbEmbeddingLayer: "notebooks/embedding/03_embedding_layer.ipynb",
  nbSelfAttention: "notebooks/embedding/04_self_attention.ipynb",
  nbEncoder: "notebooks/embedding/05_encoder.ipynb",
  nbProjection: "notebooks/embedding/06_projection_1024.ipynb",
  nbContrastiveTraining: "notebooks/embedding/07_contrastive_training.ipynb",
  nbDecoder: "notebooks/llm/08_decoder.ipynb",
  nbCausalAttention: "notebooks/llm/09_causal_attention.ipynb",
  nbPretraining: "notebooks/llm/10_pretraining.ipynb",
  nbGeneration: "notebooks/llm/11_generation.ipynb",
} as const;

export type TrackedRepoPath =
  (typeof TRACKED_REPO_PATHS)[keyof typeof TRACKED_REPO_PATHS];

/**
 * Verified directory paths in Tiny-Research-lab for tree links.
 */
export const TRACKED_REPO_DIRS = {
  website: "website",
  srcTinylm: "src/tinylm",
  common: "src/tinylm/common",
  tokenizer: "src/tinylm/tokenizer",
  embedding: "src/tinylm/embedding",
  llm: "src/tinylm/llm",
  data: "src/tinylm/data",
  training: "src/tinylm/training",
  evaluation: "src/tinylm/evaluation",
  inference: "src/tinylm/inference",
  configs: "configs",
  scripts: "scripts",
  tests: "tests",
  notebooks: "notebooks",
  notebooksTokenizer: "notebooks/tokenizer",
  notebooksEmbedding: "notebooks/embedding",
  notebooksLlm: "notebooks/llm",
  artifacts: "artifacts",
} as const;

export type TrackedRepoDir =
  (typeof TRACKED_REPO_DIRS)[keyof typeof TRACKED_REPO_DIRS];

export function repoBlobUrl(path: TrackedRepoPath | string): string {
  const normalized = path.replace(/^\/+/, "");
  return `${REPO_CONFIG.url}/blob/${REPO_CONFIG.branch}/${normalized}`;
}

export function repoTreeUrl(path: string = ""): string {
  const normalized = path.replace(/^\/+/, "");
  if (!normalized) return REPO_CONFIG.url;
  return `${REPO_CONFIG.url}/tree/${REPO_CONFIG.branch}/${normalized}`;
}

export function repoFileBasename(path: string): string {
  const parts = path.split("/");
  return parts[parts.length - 1] || path;
}
