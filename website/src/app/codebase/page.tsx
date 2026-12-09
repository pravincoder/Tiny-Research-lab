import type { Metadata } from "next";
import { ExternalLink, FolderGit2, Terminal } from "lucide-react";
import {
  Breadcrumbs,
  Callout,
  CodeBlock,
  Container,
  SectionHeading,
  SourceLink,
  StatusBadge,
  type ProjectStatus,
} from "@/components";
import {
  REPO_CONFIG,
  TRACKED_REPO_DIRS,
  TRACKED_REPO_PATHS,
  repoTreeUrl,
} from "@/config/repo";

export const metadata: Metadata = {
  title: "Codebase",
  description:
    "Complete directory and module map of Tiny-Research-lab: model code, tokenization, training, evaluation, configs, tests, scripts, and notebooks.",
};

interface FileEntry {
  path: string;
  role: string;
  status: ProjectStatus;
}

interface CodebaseSection {
  id: string;
  title: string;
  dirPath: string;
  status: ProjectStatus;
  summary: string;
  entries: FileEntry[];
}

const CODEBASE_SECTIONS: CodebaseSection[] = [
  {
    id: "model-implementation",
    title: "Model Implementation",
    dirPath: TRACKED_REPO_DIRS.srcTinylm,
    status: "Completed",
    summary:
      "Shared Transformer building blocks in common/, the 6-layer TinyEmbed encoder in embedding/, and Planned decoder/inference stubs in llm/ and inference/.",
    entries: [
      {
        path: TRACKED_REPO_PATHS.commonEmbeddings,
        role: "TokenEmbedding, PositionalEmbedding, RotaryPositionEmbedding (RoPE), TransformerEmbedding",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.commonAttention,
        role: "MultiHeadAttention supporting bidirectional and causal masking + RoPE",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.commonFeedforward,
        role: "Two-layer GELU FeedForward network (384 -> 1536 -> 384)",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.commonNormalization,
        role: "Custom LayerNorm with learnable gamma/beta and eps=1e-5",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.embeddingEncoder,
        role: "TransformerEncoderLayer & 6-layer Pre-LN TransformerEncoder",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.embeddingPooling,
        role: "MaskAwareMeanPooling excluding padding positions",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.embeddingModel,
        role: "TinyEmbed full model (1046-d L2-normalized projection + .encode() API)",
        status: "Experimental",
      },
      {
        path: TRACKED_REPO_PATHS.llmCausalMask,
        role: "Stub module docstring for causal attention mask utilities",
        status: "Planned",
      },
      {
        path: TRACKED_REPO_PATHS.llmDecoder,
        role: "Stub module docstring for decoder block components",
        status: "Planned",
      },
      {
        path: TRACKED_REPO_PATHS.llmModel,
        role: "Stub module docstring for decoder-only language model",
        status: "Planned",
      },
      {
        path: TRACKED_REPO_PATHS.inferenceInit,
        role: "Stub module docstring for autoregressive text-generation utilities",
        status: "Planned",
      },
    ],
  },
  {
    id: "tokenization",
    title: "Tokenization",
    dirPath: TRACKED_REPO_DIRS.tokenizer,
    status: "Completed",
    summary:
      "Byte-level BPE tokenizer, GPT-2 byte-to-Unicode mapping, SHA-256 deduplicated mixture corpus, and CLI scripts.",
    entries: [
      {
        path: TRACKED_REPO_PATHS.tokenizerBpe,
        role: "ByteLevelBPETokenizer with deterministic (-count, p0, p1) tie-breaking & UTF-8 roundtrip",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.tokenizerCorpus,
        role: "CuratedCorpus (16 unique docs across 60% English / 20% AI-ML / 20% SE)",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.tokenizerMapper,
        role: "Reversible 256-byte to printable Unicode bijection utilities",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.scriptTrainTokenizer,
        role: "CLI script to train ByteLevelBPETokenizer and output JSON stats",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.scriptDemoTokenMapper,
        role: "CLI demo verifying 256-byte bijection and UTF-8 visual mappings",
        status: "Completed",
      },
    ],
  },
  {
    id: "training",
    title: "Training",
    dirPath: TRACKED_REPO_DIRS.training,
    status: "Experimental",
    summary:
      "Contrastive datasets, dynamic padding collator, InfoNCE & CosineSimilarity losses, cosine warmup scheduler, and TinyEmbedTrainer.",
    entries: [
      {
        path: TRACKED_REPO_PATHS.dataEmbed,
        role: "ContrastivePairDataset, TripletDataset, EmbedCollator, EmbedDataPipeline (15 curated pairs)",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.trainingLosses,
        role: "Symmetric InfoNCELoss (tau=0.05) and CosineSimilarityLoss (MSE)",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.trainingScheduler,
        role: "Linear warmup + cosine annealing learning rate schedule",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.trainingEmbedTrainer,
        role: "TinyEmbedTrainer with CUDA/MPS/CPU, AMP, AdamW, checkpointing & history JSON",
        status: "Experimental",
      },
      {
        path: TRACKED_REPO_PATHS.scriptTrainEmbed,
        role: "CLI entrypoint for contrastive TinyEmbed training",
        status: "Experimental",
      },
    ],
  },
  {
    id: "evaluation",
    title: "Evaluation",
    dirPath: TRACKED_REPO_DIRS.evaluation,
    status: "Completed",
    summary:
      "Tokenizer fertility/coverage diagnostics plus embedding STS, retrieval, and latency benchmarking utilities.",
    entries: [
      {
        path: TRACKED_REPO_PATHS.tokenizerEvaluate,
        role: "evaluate_tokenizer() measuring tokens/word, bytes/token, and 20-term coverage",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.evalEmbed,
        role: "spearman_rank_correlation, evaluate_sts, evaluate_retrieval, benchmark_latency_and_size",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.scriptEvalEmbed,
        role: "CLI evaluation comparing trained checkpoint vs. random baseline",
        status: "Experimental",
      },
    ],
  },
  {
    id: "configuration",
    title: "Configuration & Artifacts",
    dirPath: TRACKED_REPO_DIRS.configs,
    status: "In Progress",
    summary:
      "YAML configs, project packaging metadata, and tracked JSON experiment outputs (binary .pt checkpoints are gitignored).",
    entries: [
      {
        path: TRACKED_REPO_PATHS.configTokenizer,
        role: "Target 16,000-vocab BPE configuration & 60/20/20 mixture weights",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.configEmbedding,
        role: "TinyEmbed architecture (384-d, 6L, 6H, 1046-d proj) & training settings",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.configLlm,
        role: "Empty JSON object {} placeholder for future Tiny decoder config",
        status: "Planned",
      },
      {
        path: TRACKED_REPO_PATHS.pyproject,
        role: "tinylm-lab v0.1.0 setuptools config (Python >=3.10, torch, PyYAML)",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.requirements,
        role: "Runtime & dev dependencies: torch, PyYAML, ipykernel, pytest",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.artifactTokenizerJson,
        role: "Saved tokenizer JSON (1,000 vocab / 739 merges)",
        status: "Experimental",
      },
      {
        path: TRACKED_REPO_PATHS.artifactTokenizerStats,
        role: "Tokenizer evaluation report (1,460 vocab / 1,199 merges / 1.242 tokens/word)",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.artifactEmbedHistory,
        role: "3-epoch CPU training_history.json (best_val_loss: 1.3933)",
        status: "Experimental",
      },
    ],
  },
  {
    id: "tests",
    title: "Tests",
    dirPath: TRACKED_REPO_DIRS.tests,
    status: "Completed",
    summary:
      "25 unittest cases across 3 test files verifying tokenizer invariants, model tensor shapes, pooling, InfoNCE loss, and training.",
    entries: [
      {
        path: TRACKED_REPO_PATHS.testTokenizer,
        role: "11 unit tests for BPE roundtrips, Unicode, deterministic merges, and bijection",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.testEmbeddingModel,
        role: "10 unit tests for embeddings, RoPE, LayerNorm, MHA, FFN, encoder, pooling & TinyEmbed",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.testEmbeddingTraining,
        role: "4 unit tests for deduplication, dynamic padding, InfoNCE loss & 1-epoch trainer fit",
        status: "Completed",
      },
    ],
  },
  {
    id: "notebooks",
    title: "Notebooks",
    dirPath: TRACKED_REPO_DIRS.notebooks,
    status: "In Progress",
    summary:
      "8 populated notebooks (00–07) covering environment, BPE, embeddings, attention, encoder, and contrastive training, plus 4 Planned LLM notebooks (08–11).",
    entries: [
      {
        path: TRACKED_REPO_PATHS.nbEnvironment,
        role: "00 · Environment check (2 cells)",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.nbBpeTraining,
        role: "01 · Byte-Level BPE tokenizer training guide (15 cells)",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.nbTokenizerTests,
        role: "02 · Tokenizer edge-case verification (10 cells)",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.nbEmbeddingLayer,
        role: "03 · Embedding layers & RoPE positional encodings (6 cells)",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.nbSelfAttention,
        role: "04 · Multi-head self-attention equations & demo (2 cells)",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.nbEncoder,
        role: "05 · 6-layer Pre-LN Transformer encoder (2 cells)",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.nbProjection,
        role: "06 · Mask-aware pooling, projection & L2 normalization (2 cells)",
        status: "Completed",
      },
      {
        path: TRACKED_REPO_PATHS.nbContrastiveTraining,
        role: "07 · In-batch negatives InfoNCE training & search demo (6 cells)",
        status: "Experimental",
      },
      {
        path: TRACKED_REPO_PATHS.nbDecoder,
        role: "08 · Decoder (1-cell markdown placeholder)",
        status: "Planned",
      },
      {
        path: TRACKED_REPO_PATHS.nbCausalAttention,
        role: "09 · Causal attention (1-cell markdown placeholder)",
        status: "Planned",
      },
      {
        path: TRACKED_REPO_PATHS.nbPretraining,
        role: "10 · Language-model pretraining (1-cell markdown placeholder)",
        status: "Planned",
      },
      {
        path: TRACKED_REPO_PATHS.nbGeneration,
        role: "11 · Text generation (1-cell markdown placeholder)",
        status: "Planned",
      },
    ],
  },
];

export default function CodebasePage() {
  return (
    <div>
      <section className="border-b border-slate-800 bg-navy bg-research-grid py-12 text-white sm:py-16">
        <Container>
          <Breadcrumbs
            dark
            items={[{ label: "Home", href: "/" }, { label: "Codebase" }]}
          />
          <SectionHeading
            as="h1"
            dark
            eyebrow="Repository Index"
            title="Explore the Tiny-Research-lab codebase"
            description="Every module, script, configuration, test suite, artifact, and notebook mapped to its exact tracked path."
          />

          <div className="mt-7 flex flex-wrap gap-2">
            {CODEBASE_SECTIONS.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="rounded-md border border-slate-700 bg-panel px-3 py-1.5 font-mono text-xs text-slate-200 transition-colors hover:border-teal/60 hover:text-teal"
              >
                {sec.title}
              </a>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container className="space-y-12">
          {/* Quick CLI execution reference */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-3 flex items-center gap-2">
                <Terminal className="h-4 w-4 text-violet" aria-hidden="true" />
                <h2 className="font-heading text-xl font-semibold text-navy">
                  Verified CLI Execution Commands
                </h2>
              </div>
              <CodeBlock
                language="bash"
                filename="Tiny-Research-lab CLI"
                sourcePath={TRACKED_REPO_PATHS.readme}
                caption="Exact installation, training, evaluation, and test commands from README.md and scripts/."
                code={`# 1. Install dependencies & editable package
python -m pip install -r requirements.txt
python -m pip install -e .

# 2. Train & evaluate byte-level BPE tokenizer
python scripts/train_tokenizer.py --vocab-size 16000 --output artifacts/tokenizer/tokenizer.json
python scripts/demo_token_mapper.py

# 3. Train & evaluate TinyEmbed contrastive encoder
python scripts/train_embed.py --epochs 3 --batch-size 8 --learning-rate 3e-4
python scripts/eval_embed.py --checkpoint artifacts/checkpoints/tinyembed/best_model.pt

# 4. Run automated unit tests (25 tests)
python -m unittest discover -s tests -v`}
              />
            </div>

            <div className="flex flex-col justify-between gap-4 lg:col-span-5">
              <Callout variant="provenance" title="Repository Sync & Exclusions">
                Links point to{" "}
                <a
                  href={REPO_CONFIG.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-xs text-violet underline underline-offset-4"
                >
                  {REPO_CONFIG.owner}/{REPO_CONFIG.name}@{REPO_CONFIG.branch}
                </a>
                . Local-only <code className="font-mono text-xs">*.pt</code>{" "}
                model checkpoints and the empty{" "}
                <code className="font-mono text-xs">docs/</code> directory are
                untracked in git and intentionally excluded from blob links.
              </Callout>

              <div className="rounded-xl border border-border-subtle bg-card p-5">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Repository Root Files
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <SourceLink path={TRACKED_REPO_PATHS.readme} compact />
                  <SourceLink path={TRACKED_REPO_PATHS.pyproject} compact />
                  <SourceLink path={TRACKED_REPO_PATHS.requirements} compact />
                  <SourceLink path={TRACKED_REPO_PATHS.gitignore} compact />
                </div>
              </div>
            </div>
          </div>

          {/* Categorized sections */}
          <div className="space-y-8">
            {CODEBASE_SECTIONS.map((sec) => (
              <section
                key={sec.id}
                id={sec.id}
                className="scroll-mt-24 rounded-2xl border border-border-subtle bg-card p-6 sm:p-7"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <FolderGit2
                        className="h-5 w-5 text-violet"
                        aria-hidden="true"
                      />
                      <h2 className="font-heading text-2xl font-semibold text-navy">
                        {sec.title}
                      </h2>
                      <StatusBadge status={sec.status} />
                    </div>
                    <p className="mt-2 max-w-3xl text-sm text-ink-secondary">
                      {sec.summary}
                    </p>
                  </div>

                  <a
                    href={repoTreeUrl(sec.dirPath)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 font-mono text-xs text-navy transition-colors hover:border-violet/50 hover:text-violet"
                  >
                    <span>Browse {sec.dirPath}/</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>

                <div className="mt-4 divide-y divide-border-subtle">
                  {sec.entries.map((entry) => (
                    <div
                      key={entry.path}
                      className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <SourceLink path={entry.path} compact />
                        <p className="text-xs text-ink-secondary sm:text-sm">
                          {entry.role}
                        </p>
                      </div>
                      <div className="shrink-0">
                        <StatusBadge status={entry.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
