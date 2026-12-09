import {
  REPO_CONFIG,
  TRACKED_REPO_DIRS,
  TRACKED_REPO_PATHS,
} from "@/config/repo";
import type { ProjectStatus } from "@/components/StatusBadge";

/**
 * Verified repository summary facts inspected from Tiny-Research-lab (Python package under src/tinylm/).
 * Do not add unverified counts, benchmark numbers, or community statistics here.
 */
export const VERIFIED_REPO_FACTS = {
  unitTestsCount: 25,
  testFilesCount: 3,
  notebooksPopulatedCount: 8,
  notebooksPlannedCount: 4,
  notebooksTotalCount: 12,
  curatedTokenizerDocsCount: 16,
  curatedEmbedPairsCount: 15,
  tinyEmbedConfig: {
    vocabSizeTarget: 16000,
    hiddenDim: 384,
    numLayers: 6,
    numHeads: 6,
    headDim: 64,
    ffnDim: 1536,
    maxSeqLen: 256,
    projectionDim: 1046,
    dropout: 0.1,
    useRope: true,
    paddingIdx: 15995,
  },
} as const;

export interface VerifiedResearchArea {
  slug: string;
  name: string;
  status: ProjectStatus;
  summary: string;
  sourcePaths: string[];
  note: string;
}

export const VERIFIED_RESEARCH_AREAS: VerifiedResearchArea[] = [
  {
    slug: "bpe-tokenizer",
    name: "Byte-Level BPE Tokenizer",
    status: "Completed",
    summary:
      "Byte-level BPE with 256 base bytes, regex pretokenization, deterministic (-count, p0, p1) tie-breaking, and lossless UTF-8 roundtrip verified across 11 unit tests.",
    sourcePaths: [
      TRACKED_REPO_PATHS.tokenizerBpe,
      TRACKED_REPO_PATHS.tokenizerCorpus,
      TRACKED_REPO_PATHS.tokenizerEvaluate,
      TRACKED_REPO_PATHS.testTokenizer,
    ],
    note: "11 unit tests passing",
  },
  {
    slug: "shared-transformer-blocks",
    name: "Shared Transformer Primitives",
    status: "Completed",
    summary:
      "Modular TokenEmbedding, PositionalEmbedding, RotaryPositionEmbedding (RoPE), MultiHeadAttention (bidirectional and causal modes), GELU FeedForward, and LayerNorm.",
    sourcePaths: [
      TRACKED_REPO_PATHS.commonEmbeddings,
      TRACKED_REPO_PATHS.commonAttention,
      TRACKED_REPO_PATHS.commonFeedforward,
      TRACKED_REPO_PATHS.commonNormalization,
    ],
    note: "Shared across TinyEmbed & Tiny",
  },
  {
    slug: "tinyembed-encoder",
    name: "TinyEmbed Contrastive Encoder",
    status: "Experimental",
    summary:
      "6-layer Pre-LN bidirectional encoder (384-d, 6 heads, 1536 FFN, RoPE) with mask-aware mean pooling, 1046-d projection, L2 normalization, and InfoNCE training.",
    sourcePaths: [
      TRACKED_REPO_PATHS.embeddingModel,
      TRACKED_REPO_PATHS.embeddingEncoder,
      TRACKED_REPO_PATHS.trainingLosses,
      TRACKED_REPO_PATHS.trainingEmbedTrainer,
    ],
    note: "14 model & training tests passing",
  },
  {
    slug: "tinylm-decoder",
    name: "Tiny Autoregressive Decoder",
    status: "Planned",
    summary:
      "Decoder-only language model, causal mask helpers, inference utilities, and notebooks 08–11 currently exist as architectural stubs awaiting implementation.",
    sourcePaths: [
      TRACKED_REPO_PATHS.llmModel,
      TRACKED_REPO_PATHS.llmDecoder,
      TRACKED_REPO_PATHS.llmCausalMask,
      TRACKED_REPO_PATHS.configLlm,
    ],
    note: "Stubs only",
  },
];

export interface CodebaseCategory {
  id: string;
  title: string;
  status: ProjectStatus;
  description: string;
  dirPath: string;
  files: string[];
}

export const CODEBASE_CATEGORIES: CodebaseCategory[] = [
  {
    id: "model-implementation",
    title: "Model Implementation",
    status: "Completed",
    description:
      "Shared Transformer layers (embeddings, RoPE, attention, FFN, LayerNorm), the 6-layer TinyEmbed encoder, and Planned Tiny decoder stubs.",
    dirPath: TRACKED_REPO_DIRS.srcTinylm,
    files: [
      TRACKED_REPO_PATHS.commonAttention,
      TRACKED_REPO_PATHS.commonEmbeddings,
      TRACKED_REPO_PATHS.embeddingModel,
      TRACKED_REPO_PATHS.llmModel,
    ],
  },
  {
    id: "tokenization",
    title: "Tokenization",
    status: "Completed",
    description:
      "Byte-level BPE implementation, GPT-2 byte-to-Unicode bijection mapper, curated 60/20/20 corpus loader, and CLI training/demo scripts.",
    dirPath: TRACKED_REPO_DIRS.tokenizer,
    files: [
      TRACKED_REPO_PATHS.tokenizerBpe,
      TRACKED_REPO_PATHS.tokenizerCorpus,
      TRACKED_REPO_PATHS.tokenizerMapper,
      TRACKED_REPO_PATHS.scriptTrainTokenizer,
    ],
  },
  {
    id: "training",
    title: "Training",
    status: "Experimental",
    description:
      "Contrastive pair/triplet datasets, dynamic padding collator, symmetric InfoNCE loss, cosine warmup scheduler, and TinyEmbedTrainer.",
    dirPath: TRACKED_REPO_DIRS.training,
    files: [
      TRACKED_REPO_PATHS.dataEmbed,
      TRACKED_REPO_PATHS.trainingLosses,
      TRACKED_REPO_PATHS.trainingScheduler,
      TRACKED_REPO_PATHS.trainingEmbedTrainer,
      TRACKED_REPO_PATHS.scriptTrainEmbed,
    ],
  },
  {
    id: "evaluation",
    title: "Evaluation",
    status: "Completed",
    description:
      "Tokenizer fertility and technical term coverage metrics alongside STS Spearman correlation, Recall@K, MRR, nDCG@5, and latency profiling.",
    dirPath: TRACKED_REPO_DIRS.evaluation,
    files: [
      TRACKED_REPO_PATHS.tokenizerEvaluate,
      TRACKED_REPO_PATHS.evalEmbed,
      TRACKED_REPO_PATHS.scriptEvalEmbed,
    ],
  },
  {
    id: "configuration",
    title: "Configuration",
    status: "In Progress",
    description:
      "YAML hyperparameters for the 16k BPE tokenizer and 6-layer TinyEmbed model, plus an empty llm.yaml placeholder for the decoder track.",
    dirPath: TRACKED_REPO_DIRS.configs,
    files: [
      TRACKED_REPO_PATHS.configTokenizer,
      TRACKED_REPO_PATHS.configEmbedding,
      TRACKED_REPO_PATHS.configLlm,
    ],
  },
  {
    id: "tests",
    title: "Tests",
    status: "Completed",
    description:
      "25 unittest assertions covering BPE roundtrips, deterministic merges, Transformer tensor shapes, RoPE, pooling, InfoNCE loss, and checkpointing.",
    dirPath: TRACKED_REPO_DIRS.tests,
    files: [
      TRACKED_REPO_PATHS.testTokenizer,
      TRACKED_REPO_PATHS.testEmbeddingModel,
      TRACKED_REPO_PATHS.testEmbeddingTraining,
    ],
  },
  {
    id: "notebooks",
    title: "Notebooks",
    status: "In Progress",
    description:
      "8 populated educational notebooks covering environment, BPE, embeddings, attention, encoder, projection, and contrastive training, plus 4 Planned LLM notebooks.",
    dirPath: TRACKED_REPO_DIRS.notebooks,
    files: [
      TRACKED_REPO_PATHS.nbEnvironment,
      TRACKED_REPO_PATHS.nbBpeTraining,
      TRACKED_REPO_PATHS.nbSelfAttention,
      TRACKED_REPO_PATHS.nbContrastiveTraining,
    ],
  },
];

export const VERIFIED_TOKENIZER_STATS = {
  numMerges: 1199,
  vocabSize: 1460,
  validationSamples: 45,
  totalTokens: 2289,
  totalWords: 1843,
  totalBytes: 13047,
  avgTokensPerWord: 1.242,
  avgBytesPerToken: 5.6999,
  tokenFertility: 1.242,
  techTermsEvaluated: 20,
  singleTokenTerms: 5,
  singleTokenPercentage: 25.0,
  singleTokenList: ["attention", "decoder", "def", "class", "cache"],
  artifactTokenizerJsonVocab: 1000,
  artifactTokenizerJsonMerges: 739,
  configTargetVocab: 16000,
} as const;

export interface TermCoverageRow {
  term: string;
  domain: "AI/ML" | "Software Engineering";
  numTokens: number;
  pieces: string[];
  isSingleToken: boolean;
}

/**
 * Exact 20-term breakdown from artifacts/tokenizer/tokenizer_stats.json.
 */
export const VERIFIED_TERM_COVERAGE: TermCoverageRow[] = [
  { term: "transformer", domain: "AI/ML", numTokens: 2, pieces: ["t", "ransformer"], isSingleToken: false },
  { term: "attention", domain: "AI/ML", numTokens: 1, pieces: ["attention"], isSingleToken: true },
  { term: "self-attention", domain: "AI/ML", numTokens: 3, pieces: ["self", "-", "attention"], isSingleToken: false },
  { term: "encoder", domain: "AI/ML", numTokens: 3, pieces: ["en", "c", "oder"], isSingleToken: false },
  { term: "decoder", domain: "AI/ML", numTokens: 1, pieces: ["decoder"], isSingleToken: true },
  { term: "rotary", domain: "AI/ML", numTokens: 3, pieces: ["ro", "t", "ary"], isSingleToken: false },
  { term: "embedding", domain: "AI/ML", numTokens: 2, pieces: ["em", "bedding"], isSingleToken: false },
  { term: "contrastive", domain: "AI/ML", numTokens: 3, pieces: ["c", "on", "trastive"], isSingleToken: false },
  { term: "infonce", domain: "AI/ML", numTokens: 4, pieces: ["in", "f", "on", "ce"], isSingleToken: false },
  { term: "backpropagation", domain: "AI/ML", numTokens: 8, pieces: ["b", "a", "c", "k", "pro", "pa", "g", "ation"], isSingleToken: false },
  { term: "def", domain: "Software Engineering", numTokens: 1, pieces: ["def"], isSingleToken: true },
  { term: "class", domain: "Software Engineering", numTokens: 1, pieces: ["class"], isSingleToken: true },
  { term: "return", domain: "Software Engineering", numTokens: 3, pieces: ["re", "tur", "n"], isSingleToken: false },
  { term: "async", domain: "Software Engineering", numTokens: 4, pieces: ["as", "y", "n", "c"], isSingleToken: false },
  { term: "await", domain: "Software Engineering", numTokens: 4, pieces: ["a", "w", "a", "it"], isSingleToken: false },
  { term: "binary_search", domain: "Software Engineering", numTokens: 3, pieces: ["b", "inary", "_search"], isSingleToken: false },
  { term: "cache", domain: "Software Engineering", numTokens: 1, pieces: ["cache"], isSingleToken: true },
  { term: "algorithm", domain: "Software Engineering", numTokens: 5, pieces: ["al", "g", "or", "ith", "m"], isSingleToken: false },
  { term: "import", domain: "Software Engineering", numTokens: 4, pieces: ["im", "p", "or", "t"], isSingleToken: false },
  { term: "docker", domain: "Software Engineering", numTokens: 4, pieces: ["d", "oc", "k", "er"], isSingleToken: false },
];

export interface NotebookCatalogItem {
  number: string;
  title: string;
  track: "Introductory" | "Advanced Reference" | "Planned LLM Track";
  status: ProjectStatus;
  cells: string;
  notebookPath: string;
  topics: string[];
  relatedSourcePaths: string[];
  note?: string;
}

export const NOTEBOOK_CATALOG: NotebookCatalogItem[] = [
  {
    number: "00",
    title: "Environment Check",
    track: "Introductory",
    status: "Completed",
    cells: "2 cells (1 md, 1 code)",
    notebookPath: TRACKED_REPO_PATHS.nbEnvironment,
    topics: ["Python & PyTorch environment check"],
    relatedSourcePaths: [TRACKED_REPO_PATHS.requirements],
  },
  {
    number: "01",
    title: "Byte-Level BPE Tokenizer Training",
    track: "Introductory",
    status: "Completed",
    cells: "15 cells (8 md, 7 code)",
    notebookPath: TRACKED_REPO_PATHS.nbBpeTraining,
    topics: [
      "Tokenizer vs. model training",
      "Core BPE invariants & integer token ID strategy",
      "Step-by-step toy example",
      "Curated 60/20/20 mixture corpus & evaluation",
    ],
    relatedSourcePaths: [
      TRACKED_REPO_PATHS.tokenizerBpe,
      TRACKED_REPO_PATHS.tokenizerCorpus,
    ],
  },
  {
    number: "02",
    title: "Tokenizer Tests & Edge Cases Verification",
    track: "Introductory",
    status: "Completed",
    cells: "10 cells (5 md, 5 code)",
    notebookPath: TRACKED_REPO_PATHS.nbTokenizerTests,
    topics: [
      "Empty text & whitespace preservation",
      "Unicode & multi-byte UTF-8 characters",
      "Repeated character merging invariants",
      "Special tokens handling",
    ],
    relatedSourcePaths: [
      TRACKED_REPO_PATHS.tokenizerBpe,
      TRACKED_REPO_PATHS.testTokenizer,
    ],
  },
  {
    number: "03",
    title: "Embedding Layers & Positional Encodings",
    track: "Introductory",
    status: "Completed",
    cells: "6 cells (3 md, 3 code)",
    notebookPath: TRACKED_REPO_PATHS.nbEmbeddingLayer,
    topics: [
      "Why Transformers need positional embeddings",
      "Absolute vs. RoPE comparison",
      "Inspecting TokenEmbedding & RoPE rotation mechanics",
    ],
    relatedSourcePaths: [TRACKED_REPO_PATHS.commonEmbeddings],
  },
  {
    number: "04",
    title: "Multi-Head Self-Attention in TinyEmbed",
    track: "Advanced Reference",
    status: "Completed",
    cells: "2 cells (1 md, 1 code)",
    notebookPath: TRACKED_REPO_PATHS.nbSelfAttention,
    topics: [
      "Scaled dot-product attention equations",
      "6 heads x 64 head_dim = 384 hidden_dim",
      "Bidirectional padding mask behavior",
    ],
    relatedSourcePaths: [TRACKED_REPO_PATHS.commonAttention],
  },
  {
    number: "05",
    title: "Pre-LN Transformer Encoder (6 Layers)",
    track: "Advanced Reference",
    status: "Completed",
    cells: "2 cells (1 md, 1 code)",
    notebookPath: TRACKED_REPO_PATHS.nbEncoder,
    topics: [
      "Pre-LayerNorm residual block structure",
      "Stacking 6 TransformerEncoderLayer blocks + final_ln",
    ],
    relatedSourcePaths: [
      TRACKED_REPO_PATHS.embeddingEncoder,
      TRACKED_REPO_PATHS.commonNormalization,
      TRACKED_REPO_PATHS.commonFeedforward,
    ],
  },
  {
    number: "06",
    title: "Mask-Aware Mean Pooling, Projection & L2 Normalization",
    track: "Advanced Reference",
    status: "Completed",
    cells: "2 cells (1 md, 1 code)",
    notebookPath: TRACKED_REPO_PATHS.nbProjection,
    topics: [
      "Padding-safe MaskAwareMeanPooling",
      "Linear projection & unit-norm L2 normalization",
    ],
    relatedSourcePaths: [
      TRACKED_REPO_PATHS.embeddingPooling,
      TRACKED_REPO_PATHS.embeddingModel,
    ],
    note: "Filename references 1024; code & config use projection_dim = 1046",
  },
  {
    number: "07",
    title: "Contrastive Training & Evaluation for TinyEmbed",
    track: "Advanced Reference",
    status: "Experimental",
    cells: "6 cells (3 md, 3 code)",
    notebookPath: TRACKED_REPO_PATHS.nbContrastiveTraining,
    topics: [
      "Mathematical formulation of in-batch negatives InfoNCE",
      "Training with InfoNCE objective",
      "Semantic search inference demo",
    ],
    relatedSourcePaths: [
      TRACKED_REPO_PATHS.trainingLosses,
      TRACKED_REPO_PATHS.trainingEmbedTrainer,
      TRACKED_REPO_PATHS.dataEmbed,
    ],
  },
  {
    number: "08",
    title: "Decoder",
    track: "Planned LLM Track",
    status: "Planned",
    cells: "1 cell (markdown heading only)",
    notebookPath: TRACKED_REPO_PATHS.nbDecoder,
    topics: ["Placeholder for Pre-LN Transformer decoder block"],
    relatedSourcePaths: [TRACKED_REPO_PATHS.llmDecoder],
  },
  {
    number: "09",
    title: "Causal Attention",
    track: "Planned LLM Track",
    status: "Planned",
    cells: "1 cell (markdown heading only)",
    notebookPath: TRACKED_REPO_PATHS.nbCausalAttention,
    topics: ["Placeholder for autoregressive lower-triangular masking"],
    relatedSourcePaths: [TRACKED_REPO_PATHS.llmCausalMask],
  },
  {
    number: "10",
    title: "Language-Model Pretraining",
    track: "Planned LLM Track",
    status: "Planned",
    cells: "1 cell (markdown heading only)",
    notebookPath: TRACKED_REPO_PATHS.nbPretraining,
    topics: ["Placeholder for causal next-token cross-entropy training"],
    relatedSourcePaths: [TRACKED_REPO_PATHS.llmModel],
  },
  {
    number: "11",
    title: "Text Generation",
    track: "Planned LLM Track",
    status: "Planned",
    cells: "1 cell (markdown heading only)",
    notebookPath: TRACKED_REPO_PATHS.nbGeneration,
    topics: ["Placeholder for decoding & sampling utilities"],
    relatedSourcePaths: [TRACKED_REPO_PATHS.inferenceInit],
  },
];

export interface TrainingEpochPoint {
  epoch: number;
  step: number;
  trainLoss: number;
  valLoss: number;
  learningRate: number;
  durationSec: number;
}

export const VERIFIED_TINYEMBED_HISTORY = {
  totalDurationSec: 4.54,
  totalSteps: 9,
  bestValLoss: 1.3933,
  device: "cpu",
  epochs: [
    {
      epoch: 1,
      step: 3,
      trainLoss: 1.6513,
      valLoss: 1.3933,
      learningRate: 1.8e-5,
      durationSec: 0.52,
    },
    {
      epoch: 2,
      step: 6,
      trainLoss: 0.7381,
      valLoss: 1.3953,
      learningRate: 3.6e-5,
      durationSec: 0.45,
    },
    {
      epoch: 3,
      step: 9,
      trainLoss: 0.1941,
      valLoss: 2.1273,
      learningRate: 5.4e-5,
      durationSec: 0.44,
    },
  ] satisfies TrainingEpochPoint[],
} as const;

export interface LearningResourceItem {
  id: string;
  title: string;
  level: "Introductory" | "Advanced Reference" | "Planned LLM Track";
  status: ProjectStatus;
  summary: string;
  notebookPath: string;
  relatedSourcePath: string;
}

export const LEARNING_RESOURCES: LearningResourceItem[] = [
  {
    id: "env-and-bpe",
    title: "00–02 · Environment, Byte-Level BPE & Edge-Case Tests",
    level: "Introductory",
    status: "Completed",
    summary:
      "Walks through tokenizer vs. model training, integer token ID invariants, the 60/20/20 curated mixture corpus, and UTF-8/emoji/whitespace roundtrips.",
    notebookPath: TRACKED_REPO_PATHS.nbBpeTraining,
    relatedSourcePath: TRACKED_REPO_PATHS.tokenizerBpe,
  },
  {
    id: "embedding-layer",
    title: "03 · Token Embeddings & Positional Encodings (RoPE)",
    level: "Introductory",
    status: "Completed",
    summary:
      "Compares learned absolute embeddings against Rotary Position Embeddings (RoPE) and inspects tensor shapes from token IDs to [B, L, 384].",
    notebookPath: TRACKED_REPO_PATHS.nbEmbeddingLayer,
    relatedSourcePath: TRACKED_REPO_PATHS.commonEmbeddings,
  },
  {
    id: "attention-and-encoder",
    title: "04–05 · Multi-Head Self-Attention & 6-Layer Pre-LN Encoder",
    level: "Advanced Reference",
    status: "Completed",
    summary:
      "Derives scaled dot-product attention with padding masks and traces residual Pre-LayerNorm blocks across all 6 encoder layers.",
    notebookPath: TRACKED_REPO_PATHS.nbSelfAttention,
    relatedSourcePath: TRACKED_REPO_PATHS.commonAttention,
  },
  {
    id: "pooling-and-infonce",
    title: "06–07 · Mask-Aware Pooling, 1046-d Projection & InfoNCE",
    level: "Advanced Reference",
    status: "Experimental",
    summary:
      "Covers padding-safe mean pooling, L2-normalized projection, symmetric InfoNCE in-batch negative training, and a semantic search inference demo.",
    notebookPath: TRACKED_REPO_PATHS.nbContrastiveTraining,
    relatedSourcePath: TRACKED_REPO_PATHS.trainingLosses,
  },
  {
    id: "llm-decoder-track",
    title: "08–11 · Decoder, Causal Attention, Pretraining & Generation",
    level: "Planned LLM Track",
    status: "Planned",
    summary:
      "Four placeholder notebooks outlining the upcoming autoregressive Tiny track once src/tinylm/llm/ and src/tinylm/inference/ are implemented.",
    notebookPath: TRACKED_REPO_PATHS.nbDecoder,
    relatedSourcePath: TRACKED_REPO_PATHS.llmModel,
  },
];

export interface CommunityTrack {
  title: string;
  description: string;
  actionLabel: string;
  href: string;
}

export const COMMUNITY_TRACKS: CommunityTrack[] = [
  {
    title: "Code",
    description:
      "Contribute to src/tinylm/ modules, help build the Planned Tiny decoder & causal generation pipeline, or wire YAML config loading into scripts.",
    actionLabel: "Browse Open Pull Requests",
    href: REPO_CONFIG.pullsUrl,
  },
  {
    title: "Tests",
    description:
      "Expand unit tests beyond the current 25 assertions—for example covering CosineSimilarityLoss, TripletDataset, and future causal decoder masks.",
    actionLabel: "Open a Test Issue",
    href: REPO_CONFIG.issuesUrl,
  },
  {
    title: "Documentation",
    description:
      "Populate the currently empty docs/ directory in Tiny-Research-lab with architecture notes, CLI walkthroughs, and reproducibility checklists.",
    actionLabel: "Discuss Docs on GitHub",
    href: REPO_CONFIG.discussionsUrl,
  },
  {
    title: "Learning Materials",
    description:
      "Turn the 4 placeholder LLM notebooks (08–11) into step-by-step interactive guides with clear math explanations and small runnable examples.",
    actionLabel: "Propose a Learning Guide",
    href: REPO_CONFIG.discussionsUrl,
  },
  {
    title: "Experiments",
    description:
      "Run scripts/train_tokenizer.py, train_embed.py, and eval_embed.py on larger open datasets and contribute reproducible JSON artifacts with clear provenance.",
    actionLabel: "Report Experiment Ideas",
    href: REPO_CONFIG.issuesUrl,
  },
  {
    title: "Research Suggestions",
    description:
      "Suggest ablations—such as RoPE vs. absolute positional embeddings, vocabulary scaling to 16,000 merges, or pooling comparisons.",
    actionLabel: "Start a Discussion",
    href: REPO_CONFIG.discussionsUrl,
  },
];
