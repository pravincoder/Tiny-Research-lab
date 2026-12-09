import type { Metadata } from "next";
import { FlaskConical, Layers } from "lucide-react";
import {
  Breadcrumbs,
  Callout,
  CodeBlock,
  Container,
  EmptyState,
  SectionHeading,
  SourceLink,
  StatusBadge,
  TrainingLossChart,
} from "@/components";
import { TRACKED_REPO_PATHS } from "@/config/repo";
import {
  VERIFIED_REPO_FACTS,
  VERIFIED_TERM_COVERAGE,
  VERIFIED_TINYEMBED_HISTORY,
  VERIFIED_TOKENIZER_STATS,
} from "@/lib/repo-summary";

export const metadata: Metadata = {
  title: "Experiments",
  description:
    "Reproducible experiment outputs, tokenizer evaluation statistics, and TinyEmbed training logs recorded in Tiny-Research-lab.",
};

export default function ExperimentsPage() {
  return (
    <div>
      <section className="border-b border-slate-800 bg-navy bg-research-grid py-12 text-white sm:py-16">
        <Container>
          <Breadcrumbs
            dark
            items={[{ label: "Home", href: "/" }, { label: "Experiments" }]}
          />
          <SectionHeading
            as="h1"
            dark
            eyebrow="Experiments & Artifacts"
            title="Measured runs & transparent provenance"
            description="Every number reported below comes directly from tracked JSON artifacts in Tiny-Research-lab—with exact scripts, configs, and scope limitations."
          />
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container className="space-y-12">
          {/* EXP-01: Tokenizer Evaluation */}
          <article className="rounded-2xl border border-border-subtle bg-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-violet">
                  <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                  EXP-01 · TOKENIZATION EVALUATION
                </span>
                <h2 className="mt-2 font-heading text-2xl font-semibold text-navy">
                  Byte-Level BPE Fertility &amp; 20-Term Coverage
                </h2>
                <p className="mt-1.5 max-w-3xl text-sm text-ink-secondary">
                  Evaluated across {VERIFIED_TOKENIZER_STATS.validationSamples}{" "}
                  held-out samples from{" "}
                  <code className="font-mono text-xs">CuratedCorpus</code> (60%
                  general English, 20% AI/ML, 20% software engineering).
                </p>
              </div>
              <StatusBadge status="Completed" />
            </div>

            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: "Merges", value: VERIFIED_TOKENIZER_STATS.numMerges.toLocaleString() },
                { label: "Active Vocab", value: VERIFIED_TOKENIZER_STATS.vocabSize.toLocaleString() },
                { label: "Val Tokens", value: VERIFIED_TOKENIZER_STATS.totalTokens.toLocaleString() },
                { label: "Tokens / Word", value: String(VERIFIED_TOKENIZER_STATS.avgTokensPerWord) },
                { label: "Bytes / Token", value: String(VERIFIED_TOKENIZER_STATS.avgBytesPerToken) },
                {
                  label: "1-Token Terms",
                  value: `${VERIFIED_TOKENIZER_STATS.singleTokenTerms}/${VERIFIED_TOKENIZER_STATS.techTermsEvaluated} (${VERIFIED_TOKENIZER_STATS.singleTokenPercentage}%)`,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg border border-border-subtle bg-surface p-3.5"
                >
                  <dt className="font-mono text-[11px] text-ink-secondary">
                    {stat.label}
                  </dt>
                  <dd className="mt-1 font-heading text-lg font-semibold text-navy">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>

            <Callout variant="limitation" title="Artifact Provenance Discrepancy">
              <code className="font-mono text-xs">artifacts/tokenizer/tokenizer_stats.json</code>{" "}
              records an earlier run with{" "}
              <strong className="text-navy">1,199 merges (vocab 1,460)</strong>.
              The latest{" "}
              <code className="font-mono text-xs">artifacts/tokenizer/tokenizer.json</code>{" "}
              file saved in the repo has{" "}
              <strong className="text-navy">739 merges (vocab 1,000)</strong>,
              while <code className="font-mono text-xs">configs/tokenizer.yaml</code>{" "}
              specifies target <code className="font-mono text-xs">vocab_size: 16000</code>.
            </Callout>

            <div>
              <h3 className="font-heading text-lg font-semibold text-navy">
                20-Term Tokenization Breakdown (from tokenizer_stats.json)
              </h3>
              <p className="mt-1 text-xs text-ink-secondary sm:text-sm">
                5 of 20 technical terms encoded as single tokens:{" "}
                {VERIFIED_TOKENIZER_STATS.singleTokenList.map((t, i) => (
                  <span key={t}>
                    <code className="font-mono text-xs text-navy">{t}</code>
                    {i < VERIFIED_TOKENIZER_STATS.singleTokenList.length - 1
                      ? ", "
                      : "."}
                  </span>
                ))}
              </p>

              <div className="mt-4 overflow-x-auto rounded-xl border border-border-subtle">
                <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-border-subtle bg-surface font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
                      <th className="px-3.5 py-2.5">Term</th>
                      <th className="px-3.5 py-2.5">Domain</th>
                      <th className="px-3.5 py-2.5">Tokens</th>
                      <th className="px-3.5 py-2.5">Subword Pieces</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {VERIFIED_TERM_COVERAGE.map((row) => (
                      <tr key={row.term} className="hover:bg-surface/60">
                        <td className="px-3.5 py-2 font-mono font-medium text-navy">
                          {row.term}
                        </td>
                        <td className="px-3.5 py-2 text-ink-secondary">
                          {row.domain}
                        </td>
                        <td className="px-3.5 py-2 font-mono">
                          <span
                            className={
                              row.isSingleToken
                                ? "rounded bg-teal/15 px-1.5 py-0.5 font-semibold text-emerald-800"
                                : "text-ink-secondary"
                            }
                          >
                            {row.numTokens}
                          </span>
                        </td>
                        <td className="px-3.5 py-2 font-mono text-xs text-ink-secondary">
                          {row.pieces.map((p, idx) => (
                            <span
                              key={`${row.term}-${idx}`}
                              className="mr-1 inline-block rounded border border-border-subtle bg-surface px-1.5 py-0.5 text-navy"
                            >
                              {p}
                            </span>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 border-t border-border-subtle pt-4">
              <SourceLink path={TRACKED_REPO_PATHS.artifactTokenizerStats} compact />
              <SourceLink path={TRACKED_REPO_PATHS.artifactTokenizerJson} compact />
              <SourceLink path={TRACKED_REPO_PATHS.configTokenizer} compact />
              <SourceLink path={TRACKED_REPO_PATHS.tokenizerEvaluate} compact />
              <SourceLink path={TRACKED_REPO_PATHS.scriptTrainTokenizer} compact />
            </div>
          </article>

          {/* EXP-02: TinyEmbed Training Run */}
          <article className="rounded-2xl border border-border-subtle bg-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-violet">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  EXP-02 · TINYEMBED CONTRASTIVE TRAINING
                </span>
                <h2 className="mt-2 font-heading text-2xl font-semibold text-navy">
                  InfoNCE Pipeline Verification Run (3 Epochs, CPU)
                </h2>
                <p className="mt-1.5 max-w-3xl text-sm text-ink-secondary">
                  Trained using{" "}
                  <code className="font-mono text-xs">TinyEmbedTrainer</code>{" "}
                  on the {VERIFIED_REPO_FACTS.curatedEmbedPairsCount}-pair
                  curated dataset ({VERIFIED_TINYEMBED_HISTORY.totalSteps} total
                  steps in {VERIFIED_TINYEMBED_HISTORY.totalDurationSec}s on{" "}
                  {VERIFIED_TINYEMBED_HISTORY.device.toUpperCase()}).
                </p>
              </div>
              <StatusBadge status="Experimental" />
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <TrainingLossChart epochs={VERIFIED_TINYEMBED_HISTORY.epochs} />
              </div>

              <div className="lg:col-span-5 overflow-x-auto rounded-xl border border-border-subtle">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-border-subtle bg-surface font-mono uppercase text-ink-secondary">
                      <th className="px-3 py-2.5">Epoch</th>
                      <th className="px-3 py-2.5">Train</th>
                      <th className="px-3 py-2.5">Val</th>
                      <th className="px-3 py-2.5">LR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle font-mono">
                    {VERIFIED_TINYEMBED_HISTORY.epochs.map((ep) => (
                      <tr key={ep.epoch}>
                        <td className="px-3 py-2.5 font-semibold text-navy">
                          {ep.epoch} (step {ep.step})
                        </td>
                        <td className="px-3 py-2.5 text-violet">
                          {ep.trainLoss.toFixed(4)}
                        </td>
                        <td className="px-3 py-2.5 text-emerald-700">
                          {ep.valLoss.toFixed(4)}
                          {ep.epoch === 1 ? " [BEST]" : ""}
                        </td>
                        <td className="px-3 py-2.5 text-ink-secondary">
                          {ep.learningRate.toExponential(1)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <Callout variant="limitation" title="Recorded Scope & Limitations">
              Training loss dropped rapidly from 1.6513 to 0.1941 while
              validation loss increased to 2.1273 by Epoch 3—expected overfitting
              behavior on a {VERIFIED_REPO_FACTS.curatedEmbedPairsCount}-pair
              verification dataset. Note also that{" "}
              <code className="font-mono text-xs">scripts/train_embed.py</code>{" "}
              hardcodes model dimensions rather than reading{" "}
              <code className="font-mono text-xs">configs/embedding.yaml</code>.
            </Callout>

            <CodeBlock
              language="bash"
              filename="Reproduce EXP-01 & EXP-02"
              sourcePath={TRACKED_REPO_PATHS.scriptTrainEmbed}
              code={`python scripts/train_tokenizer.py --vocab-size 16000 --output artifacts/tokenizer/tokenizer.json
python scripts/train_embed.py --epochs 3 --batch-size 8 --learning-rate 3e-4`}
            />

            <div className="flex flex-wrap gap-1.5 border-t border-border-subtle pt-4">
              <SourceLink path={TRACKED_REPO_PATHS.artifactEmbedHistory} compact />
              <SourceLink path={TRACKED_REPO_PATHS.configEmbedding} compact />
              <SourceLink path={TRACKED_REPO_PATHS.trainingEmbedTrainer} compact />
              <SourceLink path={TRACKED_REPO_PATHS.scriptTrainEmbed} compact />
            </div>
          </article>

          {/* EXP-03: Planned Experiments */}
          <EmptyState
            title="Full-Scale Tokenizer, Scaled TinyEmbed & Tiny Experiments"
            status="Planned"
            description="Larger-corpus 16,000-vocab tokenizer runs, persisted STS/Retrieval reports from scripts/eval_embed.py, and causal Tiny pretraining experiments have not been executed or committed to artifacts/ yet."
          >
            <div className="flex flex-wrap gap-2">
              <SourceLink path={TRACKED_REPO_PATHS.scriptEvalEmbed} compact />
              <SourceLink path={TRACKED_REPO_PATHS.configLlm} compact />
            </div>
          </EmptyState>
        </Container>
      </section>
    </div>
  );
}
