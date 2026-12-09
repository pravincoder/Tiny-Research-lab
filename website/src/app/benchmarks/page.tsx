import type { Metadata } from "next";
import Link from "next/link";
import {
  Breadcrumbs,
  Callout,
  CodeBlock,
  Container,
  EmptyState,
  SectionHeading,
  SourceLink,
  StatusBadge,
} from "@/components";
import { TRACKED_REPO_PATHS } from "@/config/repo";

export const metadata: Metadata = {
  title: "Benchmarks",
  description:
    "Evaluation harnesses implemented in Tiny-Research-lab and honest status of benchmark runs.",
};

export default function BenchmarksPage() {
  return (
    <div>
      <section className="border-b border-slate-800 bg-navy bg-research-grid py-12 text-white sm:py-16">
        <Container>
          <Breadcrumbs
            dark
            items={[{ label: "Home", href: "/" }, { label: "Benchmarks" }]}
          />
          <SectionHeading
            as="h1"
            dark
            eyebrow="Evaluation & Benchmarks"
            title="Measurement harnesses ready — full benchmark suite pending"
            description="Tiny Research Lab never publishes fabricated or extrapolated benchmark scores. This page documents what evaluation code exists today."
          />
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container className="space-y-8">
          <EmptyState
            title="No Full-Scale Model Benchmark Reports Published Yet"
            status="Planned"
            description="Evaluation utilities in src/tinylm/evaluation/eval_embed.py and scripts/eval_embed.py exist, but no persisted STS, retrieval, or latency JSON outputs have been committed to artifacts/ yet. Small-scale tokenizer validation metrics from tokenizer_stats.json are published on the Experiments page."
          >
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/experiments/"
                className="font-mono text-xs font-medium text-violet underline underline-offset-4 hover:text-navy"
              >
                View recorded tokenizer &amp; CPU training artifacts →
              </Link>
              <SourceLink path={TRACKED_REPO_PATHS.evalEmbed} compact />
              <SourceLink path={TRACKED_REPO_PATHS.scriptEvalEmbed} compact />
            </div>
          </EmptyState>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-border-subtle bg-card p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-xl font-semibold text-navy">
                  Tokenizer Evaluation Harness
                </h2>
                <StatusBadge status="Completed" />
              </div>
              <p className="text-sm leading-relaxed text-ink-secondary">
                <code className="font-mono text-xs">evaluate_tokenizer()</code>{" "}
                measures <code className="font-mono text-xs">avg_tokens_per_word</code>,{" "}
                <code className="font-mono text-xs">avg_bytes_per_token</code>,
                token fertility, and single-token coverage across 20 AI/ML and
                software engineering terms.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-2">
                <SourceLink path={TRACKED_REPO_PATHS.tokenizerEvaluate} compact />
                <SourceLink path={TRACKED_REPO_PATHS.artifactTokenizerStats} compact />
              </div>
            </div>

            <div className="rounded-xl border border-border-subtle bg-card p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-xl font-semibold text-navy">
                  TinyEmbed Evaluation Harness
                </h2>
                <StatusBadge status="Completed" />
              </div>
              <p className="text-sm leading-relaxed text-ink-secondary">
                <code className="font-mono text-xs">eval_embed.py</code>{" "}
                implements <code className="font-mono text-xs">spearman_rank_correlation</code>{" "}
                for STS, <code className="font-mono text-xs">evaluate_retrieval</code>{" "}
                (<code className="font-mono text-xs">MRR</code>,{" "}
                <code className="font-mono text-xs">Recall@1/3/5</code>,{" "}
                <code className="font-mono text-xs">nDCG@5</code>), and{" "}
                <code className="font-mono text-xs">benchmark_latency_and_size</code>{" "}
                compared against a randomly initialized baseline.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-2">
                <SourceLink path={TRACKED_REPO_PATHS.evalEmbed} compact />
                <SourceLink path={TRACKED_REPO_PATHS.scriptEvalEmbed} compact />
              </div>
            </div>
          </div>

          <CodeBlock
            language="bash"
            filename={TRACKED_REPO_PATHS.scriptEvalEmbed}
            sourcePath={TRACKED_REPO_PATHS.scriptEvalEmbed}
            caption="Run the TinyEmbed evaluation script locally once a checkpoint is trained."
            code={`python scripts/eval_embed.py --checkpoint artifacts/checkpoints/tinyembed/best_model.pt`}
          />

          <Callout variant="note" title="Tiny Language Model Benchmarks">
            Perplexity and autoregressive generation benchmarks will be added
            only after <code className="font-mono text-xs">src/tinylm/llm/</code>{" "}
            and <code className="font-mono text-xs">src/tinylm/inference/</code>{" "}
            are implemented and evaluated.
          </Callout>
        </Container>
      </section>
    </div>
  );
}
