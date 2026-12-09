import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  ArchitectureFlow,
  Breadcrumbs,
  Callout,
  Container,
  ResearchCard,
  SectionHeading,
  SourceLink,
  StatusBadge,
} from "@/components";
import { TRACKED_REPO_PATHS } from "@/config/repo";
import { VERIFIED_REPO_FACTS, VERIFIED_RESEARCH_AREAS } from "@/lib/repo-summary";

export const metadata: Metadata = {
  title: "Research",
  description:
    "Explore verified research tracks, architecture modules, and honest implementation statuses in Tiny-Research-lab.",
};

const ARCHITECTURE_COMPARISON = [
  {
    track: "Byte-Level BPE Tokenizer",
    status: "Completed" as const,
    specs: "256 base bytes · regex pretokenization · 5 special tokens · config target 16,000",
    verification: "11 unit tests (test_tokenizer.py)",
    slug: "bpe-tokenizer",
  },
  {
    track: "Shared Transformer Primitives",
    status: "Completed" as const,
    specs: "d_model=384 · 6 heads (head_dim=64) · FFN=1536 (GELU) · RoPE & LayerNorm",
    verification: "7 unit tests (test_embedding_model.py)",
    slug: "shared-transformer-blocks",
  },
  {
    track: "TinyEmbed Contrastive Encoder",
    status: "Experimental" as const,
    specs: "6-layer Pre-LN encoder · mask-aware mean pooling · 1046-d L2 projection · InfoNCE",
    verification: "7 model/training tests + 3-epoch CPU history",
    slug: "tinyembed-encoder",
  },
  {
    track: "Tiny Autoregressive Decoder",
    status: "Planned" as const,
    specs: "Causal decoder stack · LM head · autoregressive generation",
    verification: "Stubs only (src/tinylm/llm/, configs/llm.yaml)",
    slug: "tinylm-decoder",
  },
];

export default function ResearchPage() {
  return (
    <div>
      <section className="border-b border-slate-800 bg-navy bg-research-grid py-12 text-white sm:py-16">
        <Container>
          <Breadcrumbs
            dark
            items={[{ label: "Home", href: "/" }, { label: "Research" }]}
          />
          <SectionHeading
            as="h1"
            dark
            eyebrow="Research Architecture"
            title="Modular language model & embedding tracks"
            description="Every research track maps directly to Python modules, YAML configurations, unit tests, and notebooks in Tiny-Research-lab."
          />
          <div className="mt-8">
            <ArchitectureFlow dark />
          </div>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container className="space-y-12">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border-subtle bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-2 font-mono text-xs font-medium text-navy">
                Status Legend:
              </span>
              <StatusBadge status="Completed" />
              <StatusBadge status="In Progress" />
              <StatusBadge status="Experimental" />
              <StatusBadge status="Planned" />
            </div>
            <p className="font-mono text-xs text-ink-secondary">
              {VERIFIED_REPO_FACTS.unitTestsCount} verified unit tests across{" "}
              {VERIFIED_REPO_FACTS.testFilesCount} suites
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {VERIFIED_RESEARCH_AREAS.map((area) => (
              <ResearchCard
                key={area.slug}
                title={area.name}
                status={area.status}
                note={area.note}
                description={area.summary}
                sourcePaths={area.sourcePaths}
                href={`/research/${area.slug}/`}
                hrefLabel="Read curated technical deep dive"
              />
            ))}
          </div>

          <div>
            <SectionHeading
              eyebrow="Specification Matrix"
              title="Implemented vs. Planned Technical Scope"
              description="Distinguishing verified components from experimental runs and stubbed tracks."
            />

            <div className="mt-6 overflow-x-auto rounded-xl border border-border-subtle bg-card">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border-subtle bg-surface font-mono text-xs uppercase tracking-wider text-ink-secondary">
                    <th className="px-4 py-3">Track</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Verified Specifications</th>
                    <th className="px-4 py-3">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {ARCHITECTURE_COMPARISON.map((row) => (
                    <tr key={row.slug} className="hover:bg-surface/60">
                      <td className="px-4 py-3.5 font-heading font-semibold text-navy">
                        <Link
                          href={`/research/${row.slug}/`}
                          className="inline-flex items-center gap-1.5 hover:text-violet"
                        >
                          <span>{row.track}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-secondary">
                        {row.specs}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-ink-secondary">
                        {row.verification}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Callout variant="provenance" title="Source Verification Policy">
            Technical pages on this site are authored from inspected source
            code and tracked JSON/YAML files. Binary{" "}
            <code className="font-mono text-xs">.pt</code> checkpoints are
            gitignored in the source repository and excluded from tracked link
            lists.{" "}
            <span className="mt-2 inline-flex flex-wrap gap-2">
              <SourceLink path={TRACKED_REPO_PATHS.configTokenizer} compact />
              <SourceLink path={TRACKED_REPO_PATHS.configEmbedding} compact />
              <SourceLink path={TRACKED_REPO_PATHS.configLlm} compact />
            </span>
          </Callout>
        </Container>
      </section>
    </div>
  );
}
