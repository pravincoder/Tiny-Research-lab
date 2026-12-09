import type { Metadata } from "next";
import { Code2, Compass, GraduationCap } from "lucide-react";
import {
  Breadcrumbs,
  Callout,
  Container,
  MarkdownRenderer,
  SectionHeading,
  SourceLink,
  StatusBadge,
} from "@/components";
import { TRACKED_REPO_PATHS } from "@/config/repo";
import { getLearnDoc } from "@/lib/markdown";
import {
  NOTEBOOK_CATALOG,
  type NotebookCatalogItem,
} from "@/lib/repo-summary";

export const metadata: Metadata = {
  title: "Learn",
  description:
    "Structured learning path across Tiny-Research-lab notebooks—separating introductory guides from advanced implementation references and planned LLM notebooks.",
};

function NotebookTrackSection({
  title,
  subtitle,
  items,
  icon,
  dashed = false,
}: {
  title: string;
  subtitle: string;
  items: NotebookCatalogItem[];
  icon: React.ReactNode;
  dashed?: boolean;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2.5">
        {icon}
        <div>
          <h2 className="font-heading text-2xl font-semibold text-navy">
            {title}
          </h2>
          <p className="text-sm text-ink-secondary">{subtitle}</p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {items.map((nb) => (
          <article
            key={nb.number}
            className={`flex flex-col justify-between rounded-xl border p-5 sm:p-6 ${
              dashed
                ? "border-dashed border-slate-300 bg-card/80"
                : "border-border-subtle bg-card"
            }`}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-violet">
                  NOTEBOOK {nb.number}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-ink-secondary">
                    {nb.cells}
                  </span>
                  <StatusBadge status={nb.status} />
                </div>
              </div>

              <h3 className="mt-3 font-heading text-lg font-semibold text-navy">
                {nb.title}
              </h3>

              <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                {nb.topics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>

              {nb.note ? (
                <p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/[0.06] px-3 py-2 text-xs text-amber-900">
                  {nb.note}
                </p>
              ) : null}
            </div>

            <div className="mt-5 space-y-2 border-t border-border-subtle pt-3.5">
              <div className="flex flex-wrap gap-1.5">
                <SourceLink path={nb.notebookPath} compact />
                {nb.relatedSourcePaths.map((src) => (
                  <SourceLink key={src} path={src} compact />
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function LearnPage() {
  const guideDoc = getLearnDoc("learning-guide");

  const introNotebooks = NOTEBOOK_CATALOG.filter(
    (n) => n.track === "Introductory"
  );
  const advancedNotebooks = NOTEBOOK_CATALOG.filter(
    (n) => n.track === "Advanced Reference"
  );
  const plannedNotebooks = NOTEBOOK_CATALOG.filter(
    (n) => n.track === "Planned LLM Track"
  );

  return (
    <div>
      <section className="border-b border-slate-800 bg-navy bg-research-grid py-12 text-white sm:py-16">
        <Container>
          <Breadcrumbs
            dark
            items={[{ label: "Home", href: "/" }, { label: "Learn" }]}
          />
          <SectionHeading
            as="h1"
            dark
            eyebrow="Learning Resources"
            title="Hands-on notebooks paired with source modules"
            description="Follow the curriculum from byte-level tokenization and embeddings through multi-head self-attention and contrastive training."
          />
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container className="space-y-14">
          {guideDoc ? (
            <div className="rounded-2xl border border-border-subtle bg-card p-6 sm:p-8">
              <MarkdownRenderer blocks={guideDoc.blocks} />
            </div>
          ) : null}

          <NotebookTrackSection
            title="Introductory Explanations (Notebooks 00–03)"
            subtitle="Setup, byte-level BPE fundamentals, UTF-8 edge-case verification, and positional embeddings."
            items={introNotebooks}
            icon={<GraduationCap className="h-5 w-5 text-teal" aria-hidden="true" />}
          />

          <NotebookTrackSection
            title="Advanced Implementation References (Notebooks 04–07)"
            subtitle="Self-attention equations, 6-layer Pre-LN encoder, mask-aware pooling, projection, and InfoNCE training."
            items={advancedNotebooks}
            icon={<Code2 className="h-5 w-5 text-violet" aria-hidden="true" />}
          />

          <NotebookTrackSection
            title="Planned Autoregressive LLM Track (Notebooks 08–11)"
            subtitle="Single-cell markdown placeholders in Tiny-Research-lab awaiting decoder & inference implementations."
            items={plannedNotebooks}
            icon={<Compass className="h-5 w-5 text-ink-secondary" aria-hidden="true" />}
            dashed
          />

          <Callout variant="note" title="Documentation Directory Status">
            The <code className="font-mono text-xs">docs/</code> folder in
            the source repository is currently empty locally; all learning
            materials on this page are compiled directly from{" "}
            <code className="font-mono text-xs">notebooks/</code>,{" "}
            <code className="font-mono text-xs">src/tinylm/</code>, and{" "}
            <code className="font-mono text-xs">README.md</code>.{" "}
            <span className="mt-2 inline-flex flex-wrap gap-1.5">
              <SourceLink path={TRACKED_REPO_PATHS.readme} compact />
              <SourceLink path={TRACKED_REPO_PATHS.scriptDemoTokenMapper} compact />
            </span>
          </Callout>
        </Container>
      </section>
    </div>
  );
}
