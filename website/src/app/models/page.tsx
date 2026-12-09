import type { Metadata } from "next";
import {
  Breadcrumbs,
  Callout,
  Container,
  EmptyState,
  SectionHeading,
  SourceLink,
  StatusBadge,
} from "@/components";
import { TRACKED_REPO_PATHS } from "@/config/repo";
import {
  VERIFIED_REPO_FACTS,
  VERIFIED_TOKENIZER_STATS,
} from "@/lib/repo-summary";

export const metadata: Metadata = {
  title: "Models",
  description:
    "Verified model specifications, local-only checkpoint status, and Hugging Face publication roadmap for Tiny-Research-lab.",
};

export default function ModelsPage() {
  const cfg = VERIFIED_REPO_FACTS.tinyEmbedConfig;

  return (
    <div>
      <section className="border-b border-slate-800 bg-navy bg-research-grid py-12 text-white sm:py-16">
        <Container>
          <Breadcrumbs
            dark
            items={[{ label: "Home", href: "/" }, { label: "Models" }]}
          />
          <SectionHeading
            as="h1"
            dark
            eyebrow="Models & Artifacts"
            title="Verified configurations & artifact availability"
            description="Distinguishing tracked JSON artifacts, gitignored local checkpoints, and planned public model weights."
          />
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container className="space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            {/* TinyEmbed */}
            <article className="rounded-xl border border-border-subtle bg-card p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-xl font-semibold text-navy">
                  TinyEmbed Encoder
                </h2>
                <StatusBadge status="Experimental" />
              </div>
              <p className="text-sm leading-relaxed text-ink-secondary">
                6-layer Pre-LN bidirectional Transformer encoder with RoPE,
                mask-aware mean pooling, and an L2-normalized{" "}
                {cfg.projectionDim}-d projection head.
              </p>

              <dl className="grid grid-cols-2 gap-2.5 rounded-lg border border-border-subtle bg-surface p-3.5 font-mono text-xs">
                <div>
                  <dt className="text-ink-secondary">Layers / Heads</dt>
                  <dd className="font-semibold text-navy">
                    {cfg.numLayers}L / {cfg.numHeads}H (head_dim {cfg.headDim})
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-secondary">Hidden / FFN</dt>
                  <dd className="font-semibold text-navy">
                    {cfg.hiddenDim} / {cfg.ffnDim}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-secondary">Output Dim</dt>
                  <dd className="font-semibold text-navy">
                    {cfg.projectionDim} (L2 norm = 1.0)
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-secondary">Config Target Vocab</dt>
                  <dd className="font-semibold text-navy">
                    {cfg.vocabSizeTarget.toLocaleString()} (max_seq_len{" "}
                    {cfg.maxSeqLen})
                  </dd>
                </div>
              </dl>

              <p className="text-xs text-ink-secondary">
                Local{" "}
                <code className="font-mono text-navy">
                  artifacts/checkpoints/tinyembed/*.pt
                </code>{" "}
                files are excluded via{" "}
                <code className="font-mono text-navy">.gitignore</code> and
                trained only on the 15-pair micro-dataset with the 1,000-vocab
                local tokenizer.
              </p>

              <div className="flex flex-wrap gap-1.5 border-t border-border-subtle pt-3">
                <SourceLink path={TRACKED_REPO_PATHS.embeddingModel} compact />
                <SourceLink path={TRACKED_REPO_PATHS.configEmbedding} compact />
                <SourceLink path={TRACKED_REPO_PATHS.artifactEmbedHistory} compact />
              </div>
            </article>

            {/* ByteLevelBPETokenizer */}
            <article className="rounded-xl border border-border-subtle bg-card p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-xl font-semibold text-navy">
                  Byte-Level BPE Tokenizer Artifact
                </h2>
                <StatusBadge status="Experimental" />
              </div>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Tracked JSON tokenizer trained on{" "}
                <code className="font-mono text-xs">CuratedCorpus</code> for
                sharing between TinyEmbed and future Tiny models.
              </p>

              <dl className="grid grid-cols-2 gap-2.5 rounded-lg border border-border-subtle bg-surface p-3.5 font-mono text-xs">
                <div>
                  <dt className="text-ink-secondary">tokenizer.json Vocab</dt>
                  <dd className="font-semibold text-navy">
                    {VERIFIED_TOKENIZER_STATS.artifactTokenizerJsonVocab.toLocaleString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-secondary">Saved Merges</dt>
                  <dd className="font-semibold text-navy">
                    {VERIFIED_TOKENIZER_STATS.artifactTokenizerJsonMerges}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-secondary">Special Tokens</dt>
                  <dd className="font-semibold text-navy">5 (&lt;pad&gt;..&lt;mask&gt;)</dd>
                </div>
                <div>
                  <dt className="text-ink-secondary">Config Target</dt>
                  <dd className="font-semibold text-navy">
                    {VERIFIED_TOKENIZER_STATS.configTargetVocab.toLocaleString()}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap gap-1.5 border-t border-border-subtle pt-3">
                <SourceLink path={TRACKED_REPO_PATHS.artifactTokenizerJson} compact />
                <SourceLink path={TRACKED_REPO_PATHS.tokenizerBpe} compact />
                <SourceLink path={TRACKED_REPO_PATHS.configTokenizer} compact />
              </div>
            </article>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <EmptyState
              title="Tiny Autoregressive Model"
              status="Planned"
              description="No decoder architecture, configuration, or weights exist yet. Stub files reside in src/tinylm/llm/ and configs/llm.yaml."
            >
              <div className="flex flex-wrap gap-1.5">
                <SourceLink path={TRACKED_REPO_PATHS.llmModel} compact />
                <SourceLink path={TRACKED_REPO_PATHS.configLlm} compact />
              </div>
            </EmptyState>

            <EmptyState
              title="Hugging Face Hub Publication"
              status="Planned"
              description="No model weights or download counters are published on Hugging Face yet. Model cards will be linked once scaled checkpoints are trained and verified."
            />
          </div>

          <Callout variant="provenance" title="Honest Artifact Policy">
            We do not report parameter counts as evaluated model releases or
            fabricate download numbers. Binary weights remain local until a
            scaled training run is benchmarked and openly released.
          </Callout>
        </Container>
      </section>
    </div>
  );
}
