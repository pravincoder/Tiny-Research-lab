import type { Metadata } from "next";
import { ExternalLink, GitPullRequest, MessageSquare, Wrench } from "lucide-react";
import {
  Breadcrumbs,
  Callout,
  CodeBlock,
  Container,
  SectionHeading,
  SourceLink,
  StatusBadge,
} from "@/components";
import { REPO_CONFIG, TRACKED_REPO_PATHS } from "@/config/repo";
import { COMMUNITY_TRACKS, VERIFIED_REPO_FACTS } from "@/lib/repo-summary";

export const metadata: Metadata = {
  title: "Community",
  description:
    "How to contribute code, unit tests, documentation, learning notebooks, experiments, and research ideas to Tiny Research Lab.",
};

const CONCRETE_OPPORTUNITIES = [
  {
    area: "Wire configs/embedding.yaml into train_embed.py",
    status: "In Progress" as const,
    detail:
      "scripts/train_embed.py currently hardcodes hidden_dim=384, num_layers=6, and projection_dim=1046 instead of loading YAML values.",
    path: TRACKED_REPO_PATHS.scriptTrainEmbed,
  },
  {
    area: "Fix unnormalized branch in TinyEmbed.encode()",
    status: "In Progress" as const,
    detail:
      "When normalize_embeddings=False, TinyEmbed.encode() re-runs encoder(token_embedding(input_ids)) without positional embeddings or RoPE.",
    path: TRACKED_REPO_PATHS.embeddingModel,
  },
  {
    area: "Persist eval_embed.py outputs to artifacts/",
    status: "Planned" as const,
    detail:
      "Save STS Spearman, Recall@K, MRR, nDCG@5, and latency runs to JSON so Benchmarks can cite reproducible results.",
    path: TRACKED_REPO_PATHS.scriptEvalEmbed,
  },
  {
    area: "Populate Tiny decoder & notebooks 08–11",
    status: "Planned" as const,
    detail:
      "Implement causal_mask.py, decoder.py, model.py, inference/__init__.py, configs/llm.yaml, and interactive exercises.",
    path: TRACKED_REPO_PATHS.llmModel,
  },
  {
    area: "Add documentation inside docs/",
    status: "Planned" as const,
    detail:
      "The docs/ directory in Tiny-Research-lab is currently empty locally and ready for architecture guides and contributor notes.",
    path: TRACKED_REPO_PATHS.readme,
  },
];

export default function CommunityPage() {
  return (
    <div>
      <section className="border-b border-slate-800 bg-navy bg-research-grid py-12 text-white sm:py-16">
        <Container>
          <Breadcrumbs
            dark
            items={[{ label: "Home", href: "/" }, { label: "Community" }]}
          />
          <SectionHeading
            as="h1"
            dark
            eyebrow="Open Collaboration"
            title="Participate in Tiny Research Lab"
            description="A growing community initiative for AI/ML engineers, students, researchers, developers, and open-source contributors."
          />

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={REPO_CONFIG.issuesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-violet px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet/90"
            >
              <span>Browse GitHub Issues</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={REPO_CONFIG.discussionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-panel px-4 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-teal/60 hover:text-teal"
            >
              <MessageSquare className="h-4 w-4 text-teal" aria-hidden="true" />
              <span>GitHub Discussions</span>
            </a>
          </div>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container className="space-y-12">
          <Callout variant="provenance" title="Early-Stage Community Transparency">
            Tiny Research Lab is an early, growing initiative—we do not
            display fabricated star counts, contributor rosters, or synthetic
            activity metrics. Every contribution track below links directly to{" "}
            <a
              href={REPO_CONFIG.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs text-violet underline underline-offset-4"
            >
              {REPO_CONFIG.owner}/{REPO_CONFIG.name}
            </a>
            .
          </Callout>

          <div>
            <SectionHeading
              eyebrow="Ways to Participate"
              title="Six contribution tracks"
              description="Choose a track matching your background—from writing PyTorch modules to improving educational notebooks."
            />

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {COMMUNITY_TRACKS.map((track) => (
                <article
                  key={track.title}
                  className="flex flex-col justify-between rounded-xl border border-border-subtle bg-card p-6"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <GitPullRequest
                        className="h-4 w-4 text-violet"
                        aria-hidden="true"
                      />
                      <h2 className="font-heading text-lg font-semibold text-navy">
                        {track.title}
                      </h2>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                      {track.description}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-border-subtle pt-3.5">
                    <a
                      href={track.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-violet hover:text-navy"
                    >
                      <span>{track.actionLabel}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div>
            <SectionHeading
              eyebrow="Repository-Backed Starter Tasks"
              title="Real gaps identified in the current codebase"
              description="Concrete technical tasks directly observed in Tiny-Research-lab."
            />

            <div className="mt-6 divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-card">
              {CONCRETE_OPPORTUNITIES.map((item) => (
                <div
                  key={item.area}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Wrench
                        className="h-4 w-4 text-violet"
                        aria-hidden="true"
                      />
                      <h3 className="font-heading text-base font-semibold text-navy">
                        {item.area}
                      </h3>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="text-sm text-ink-secondary">{item.detail}</p>
                  </div>
                  <div className="shrink-0">
                    <SourceLink path={item.path} compact />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <SectionHeading
              eyebrow="Local Setup"
              title="Contributor verification workflow"
              description={`Run the ${VERIFIED_REPO_FACTS.unitTestsCount} existing unit tests before opening a pull request.`}
            />

            <CodeBlock
              language="bash"
              filename="Contributor Workflow"
              sourcePath={TRACKED_REPO_PATHS.readme}
              code={`git clone https://github.com/pravincoder/Tiny-Research-lab.git
cd Tiny-Research-lab
python3 -m venv .venv
source .venv/bin/activate

python -m pip install -r requirements.txt
python -m pip install -e .

# Verify all ${VERIFIED_REPO_FACTS.unitTestsCount} unit tests pass before submitting a PR
python -m unittest discover -s tests -v`}
            />
          </div>
        </Container>
      </section>
    </div>
  );
}
