import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, ExternalLink, ShieldCheck, Users } from "lucide-react";
import {
  Breadcrumbs,
  Callout,
  Container,
  SectionHeading,
  SourceLink,
} from "@/components";
import { REPO_CONFIG, TRACKED_REPO_PATHS } from "@/config/repo";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Tiny Research Lab—an open, community-driven initiative for understanding language models through small-scale implementation and transparent measurement.",
};

const AUDIENCE_GROUPS = [
  "AI & ML engineers seeking clean first-principles PyTorch references",
  "Students and beginners moving from high-level APIs to Transformer internals",
  "Independent researchers running small-scale ablations on consumer hardware",
  "Software developers learning tokenization, embeddings, and attention mechanics",
  "Open-source contributors improving tests, documentation, and notebooks",
];

const EDITORIAL_PRINCIPLES = [
  {
    title: "Repository as Source of Truth",
    detail:
      "Every architectural claim, hyperparameter, and status badge maps directly to inspected files in Tiny-Research-lab.",
  },
  {
    title: "Honest Status Separation",
    detail:
      "Completed modules with unit tests are clearly separated from Experimental smoke runs, In Progress wiring, and Planned stubs.",
  },
  {
    title: "Zero Fabricated Metrics",
    detail:
      "We never invent benchmark numbers, training curves, stars, contributors, or model downloads. Unavailable data displays an honest empty state.",
  },
  {
    title: "Static-First & Offline Buildable",
    detail:
      "This website requires no database, authentication, or runtime GitHub API calls and exports cleanly to static HTML for GitHub Pages and Vercel.",
  },
];

export default function AboutPage() {
  return (
    <div>
      <section className="border-b border-slate-800 bg-navy bg-research-grid py-12 text-white sm:py-16">
        <Container>
          <Breadcrumbs
            dark
            items={[{ label: "Home", href: "/" }, { label: "About" }]}
          />
          <SectionHeading
            as="h1"
            dark
            eyebrow="About The Initiative"
            title={SITE_CONFIG.name}
            description={SITE_CONFIG.description}
          />
          <p className="mt-4 font-mono text-xs text-teal">
            {SITE_CONFIG.tagline} — {SITE_CONFIG.coreStatement}
          </p>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container className="space-y-12">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-violet" aria-hidden="true" />
                <h2 className="font-heading text-2xl font-semibold text-navy">
                  Mission &amp; Community Positioning
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
                Tiny Research Lab is a growing, open community initiative—not
                an established research institution. Our goal is to demystify
                modern language models and text embedding systems by building
                small, readable implementations, measuring them honestly, and
                documenting every step publicly.
              </p>
              <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
                Rather than duplicating large source files onto the web, this
                journal summarizes architecture decisions, curated study guides,
                and verified JSON artifacts while linking directly back to the
                source repository for full inspection.
              </p>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-card p-6 lg:col-span-5">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-teal" aria-hidden="true" />
                <h2 className="font-heading text-lg font-semibold text-navy">
                  Who This Lab Is For
                </h2>
              </div>
              <ul className="mt-3 list-disc space-y-2 pl-4 text-sm text-ink-secondary">
                {AUDIENCE_GROUPS.map((group) => (
                  <li key={group}>{group}</li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-violet" aria-hidden="true" />
              <h2 className="font-heading text-2xl font-semibold text-navy">
                Editorial &amp; Engineering Principles
              </h2>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {EDITORIAL_PRINCIPLES.map((p) => (
                <div
                  key={p.title}
                  className="rounded-xl border border-border-subtle bg-card p-5"
                >
                  <h3 className="font-heading text-base font-semibold text-navy">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {p.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <Callout variant="provenance" title="Unified Lab Repository">
            <p>
              The Python/PyTorch research codebase, notebooks, configurations,
              tests, and this static Next.js research journal (<code className="font-mono text-xs">website/</code>)
              live together inside{" "}
              <a
                href={REPO_CONFIG.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs text-violet underline underline-offset-4 hover:text-navy"
              >
                <span>{REPO_CONFIG.owner}/{REPO_CONFIG.name}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              .
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <SourceLink path={TRACKED_REPO_PATHS.readme} compact />
              <SourceLink path={TRACKED_REPO_PATHS.pyproject} compact />
              <Link
                href="/codebase/"
                className="inline-flex items-center rounded-md border border-border-subtle bg-card px-2.5 py-1 font-mono text-xs text-violet hover:text-navy"
              >
                Browse Codebase Index →
              </Link>
            </div>
          </Callout>
        </Container>
      </section>
    </div>
  );
}
