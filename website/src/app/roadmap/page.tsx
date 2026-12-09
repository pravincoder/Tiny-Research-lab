import type { Metadata } from "next";
import Link from "next/link";
import {
  Breadcrumbs,
  Callout,
  Container,
  SectionHeading,
  SourceLink,
  StatusBadge,
  type ProjectStatus,
} from "@/components";
import { TRACKED_REPO_PATHS } from "@/config/repo";

export const metadata: Metadata = {
  title: "Roadmap",
  description:
    "Phase-by-phase development roadmap for Tiny Research Lab grounded in completed, experimental, and planned repository tracks.",
};

interface RoadmapMilestone {
  phase: string;
  title: string;
  status: ProjectStatus;
  summary: string;
  completedItems: string[];
  nextItems: string[];
  sources: string[];
}

const ROADMAP_PHASES: RoadmapMilestone[] = [
  {
    phase: "PHASE 01",
    title: "Byte-Level BPE Tokenization & Mixture Corpus",
    status: "Completed",
    summary:
      "Core tokenizer implementation, byte-to-Unicode bijection, evaluation metrics, and 11 unit tests are complete; scaling corpus data to 16,000 merges remains ongoing.",
    completedItems: [
      "ByteLevelBPETokenizer with (-count, p0, p1) deterministic tie-breaking",
      "CuratedCorpus (60% English / 20% AI-ML / 20% Software Eng) & SHA-256 deduplication",
      "11 passing unit tests in tests/test_tokenizer.py",
      "Notebooks 01_bpe_training.ipynb and 02_tokenizer_tests.ipynb",
    ],
    nextItems: [
      "Expand external open-access corpus to train up to target vocab_size: 16000",
      "Re-sync tokenizer.json and tokenizer_stats.json from the same run",
    ],
    sources: [
      TRACKED_REPO_PATHS.tokenizerBpe,
      TRACKED_REPO_PATHS.configTokenizer,
      TRACKED_REPO_PATHS.testTokenizer,
    ],
  },
  {
    phase: "PHASE 02",
    title: "Shared Transformer Primitives",
    status: "Completed",
    summary:
      "Reusable PyTorch layers shared across encoder and future decoder models are implemented and unit-tested.",
    completedItems: [
      "TokenEmbedding, PositionalEmbedding, and RotaryPositionEmbedding (RoPE)",
      "MultiHeadAttention supporting bidirectional and causal masking",
      "FeedForward (GELU 4x expansion) and custom LayerNorm",
    ],
    nextItems: [
      "Add dedicated unit tests exercising MultiHeadAttention(..., is_causal=True)",
    ],
    sources: [
      TRACKED_REPO_PATHS.commonEmbeddings,
      TRACKED_REPO_PATHS.commonAttention,
      TRACKED_REPO_PATHS.commonFeedforward,
      TRACKED_REPO_PATHS.commonNormalization,
    ],
  },
  {
    phase: "PHASE 03",
    title: "TinyEmbed Contrastive Encoder & Evaluation",
    status: "Experimental",
    summary:
      "Model architecture, InfoNCE training loop, and evaluation metrics pass unit tests and ran a 3-epoch CPU smoke test; large-scale training and benchmark persistence remain open.",
    completedItems: [
      "6-layer Pre-LN TransformerEncoder + MaskAwareMeanPooling + 1046-d L2 projection",
      "EmbedDataPipeline, EmbedCollator, InfoNCELoss, cosine warmup scheduler & TinyEmbedTrainer",
      "14 model and training unit tests passing",
    ],
    nextItems: [
      "Load configs/embedding.yaml dynamically in scripts/train_embed.py",
      "Fix positional/RoPE application when encode(..., normalize_embeddings=False)",
      "Train on a larger open contrastive pair corpus and save eval_embed.py JSON results",
    ],
    sources: [
      TRACKED_REPO_PATHS.embeddingModel,
      TRACKED_REPO_PATHS.trainingEmbedTrainer,
      TRACKED_REPO_PATHS.evalEmbed,
    ],
  },
  {
    phase: "PHASE 04",
    title: "Tiny Autoregressive Decoder & Generation",
    status: "Planned",
    summary:
      "Decoder-only language modeling track currently represented by module stubs, empty llm.yaml, and 4 placeholder notebooks.",
    completedItems: [
      "Causal flag (is_causal=True) prepared inside common/attention.py",
      "4 notebook outlines created under notebooks/llm/",
    ],
    nextItems: [
      "Implement causal_mask.py, decoder.py, model.py, and configs/llm.yaml",
      "Add next-token pretraining data pipeline, cross-entropy trainer, and perplexity evaluation",
      "Implement autoregressive decoding & KV-cache utilities in src/tinylm/inference/",
      "Populate notebooks 08–11 and add causal leakage unit tests",
    ],
    sources: [
      TRACKED_REPO_PATHS.llmModel,
      TRACKED_REPO_PATHS.inferenceInit,
      TRACKED_REPO_PATHS.configLlm,
      TRACKED_REPO_PATHS.nbDecoder,
    ],
  },
  {
    phase: "PHASE 05",
    title: "Open Documentation, Video & Model Artifacts",
    status: "Planned",
    summary:
      "Expand community guides, publish the introduction video asset, and release benchmarked checkpoints once scaled runs are verified.",
    completedItems: [
      "Repository-driven public website inside website/ of Tiny-Research-lab",
    ],
    nextItems: [
      "Populate docs/ in Tiny-Research-lab",
      "Record & publish founder introduction video + WebVTT captions to public/videos/",
      "Publish verified model cards on Hugging Face once scaled runs pass benchmarks",
    ],
    sources: [TRACKED_REPO_PATHS.readme],
  },
];

export default function RoadmapPage() {
  return (
    <div>
      <section className="border-b border-slate-800 bg-navy bg-research-grid py-12 text-white sm:py-16">
        <Container>
          <Breadcrumbs
            dark
            items={[{ label: "Home", href: "/" }, { label: "Roadmap" }]}
          />
          <SectionHeading
            as="h1"
            dark
            eyebrow="Project Roadmap"
            title="From verified foundations to Tiny pretraining"
            description="Every milestone distinguishes what is already verified in code and tests from what remains experimental or planned."
          />
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container className="space-y-8">
          <div className="space-y-6">
            {ROADMAP_PHASES.map((phase) => (
              <article
                key={phase.phase}
                className="rounded-2xl border border-border-subtle bg-card p-6 sm:p-7"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-4">
                  <div>
                    <span className="font-mono text-xs font-semibold text-violet">
                      {phase.phase}
                    </span>
                    <h2 className="mt-1 font-heading text-2xl font-semibold text-navy">
                      {phase.title}
                    </h2>
                  </div>
                  <StatusBadge status={phase.status} />
                </div>

                <p className="mt-4 text-sm leading-relaxed text-ink-secondary sm:text-base">
                  {phase.summary}
                </p>

                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  <div className="rounded-xl border border-border-subtle bg-surface p-4">
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-800">
                      Implemented / Verified
                    </p>
                    <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                      {phase.completedItems.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-dashed border-slate-300 bg-surface p-4">
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-navy">
                      Next / Open Work
                    </p>
                    <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                      {phase.nextItems.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-1.5 border-t border-border-subtle pt-4">
                  {phase.sources.map((src) => (
                    <SourceLink key={src} path={src} compact />
                  ))}
                </div>
              </article>
            ))}
          </div>

          <Callout variant="note" title="Want to help shape Phase 03–05?">
            Visit the{" "}
            <Link
              href="/community/"
              className="font-medium text-violet underline underline-offset-4 hover:text-navy"
            >
              Community contribution guide
            </Link>{" "}
            to pick up an open module, test suite, or notebook.
          </Callout>
        </Container>
      </section>
    </div>
  );
}
