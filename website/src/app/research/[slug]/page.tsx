import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  Breadcrumbs,
  Callout,
  CodeBlock,
  Container,
  MarkdownRenderer,
  SourceLink,
  StatusBadge,
} from "@/components";
import { TRACKED_REPO_PATHS } from "@/config/repo";
import { getResearchDoc, getResearchSlugs } from "@/lib/markdown";

export const dynamicParams = false;

export function generateStaticParams() {
  return getResearchSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = getResearchDoc(slug);
  if (!doc) {
    return { title: "Research Not Found" };
  }
  return {
    title: doc.frontmatter.title,
    description: doc.frontmatter.summary,
  };
}

const SLUG_CONFIG_SNIPPETS: Record<
  string,
  { filename: string; sourcePath: string; language: string; code: string }
> = {
  "bpe-tokenizer": {
    filename: TRACKED_REPO_PATHS.configTokenizer,
    sourcePath: TRACKED_REPO_PATHS.configTokenizer,
    language: "yaml",
    code: `vocab_size: 16000
min_frequency: 2
pattern: "'(?:[sdmt]|ll|ve|re)| ?\\\\w+| ?[^\\\\s\\\\w]+|\\\\s+(?!\\\\S)|\\\\s+"

special_tokens:
  "<pad>": 15995
  "<unk>": 15996
  "<s>": 15997
  "</s>": 15998
  "<mask>": 15999

corpus_mixture:
  general_english: 0.60
  ai_ml: 0.20
  software_engineering: 0.20`,
  },
  "shared-transformer-blocks": {
    filename: TRACKED_REPO_PATHS.commonAttention,
    sourcePath: TRACKED_REPO_PATHS.commonAttention,
    language: "python",
    code: `class MultiHeadAttention(nn.Module):
    def __init__(
        self,
        hidden_dim: int = 384,
        num_heads: int = 6,
        dropout: float = 0.1,
        bias: bool = True,
        is_causal: bool = False,
    ): ...`,
  },
  "tinyembed-encoder": {
    filename: TRACKED_REPO_PATHS.configEmbedding,
    sourcePath: TRACKED_REPO_PATHS.configEmbedding,
    language: "yaml",
    code: `model:
  vocab_size: 16000
  hidden_dim: 384
  num_layers: 6
  num_heads: 6
  head_dim: 64
  ffn_dim: 1536
  max_seq_len: 256
  projection_dim: 1046
  dropout: 0.1
  use_rope: true
  padding_idx: 15995`,
  },
  "tinylm-decoder": {
    filename: TRACKED_REPO_PATHS.configLlm,
    sourcePath: TRACKED_REPO_PATHS.configLlm,
    language: "json",
    code: `{}`,
  },
};

export default async function ResearchDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = getResearchDoc(slug);
  if (!doc) {
    notFound();
  }

  const allSlugs = getResearchSlugs();
  const currentIdx = allSlugs.indexOf(slug);
  const prevSlug = currentIdx > 0 ? allSlugs[currentIdx - 1] : null;
  const nextSlug =
    currentIdx >= 0 && currentIdx < allSlugs.length - 1
      ? allSlugs[currentIdx + 1]
      : null;

  const snippet = SLUG_CONFIG_SNIPPETS[slug];
  const headings = doc.blocks.filter((b) => b.type === "heading");

  return (
    <div>
      <section className="border-b border-slate-800 bg-navy bg-research-grid py-12 text-white sm:py-14">
        <Container>
          <Breadcrumbs
            dark
            items={[
              { label: "Home", href: "/" },
              { label: "Research", href: "/research/" },
              { label: doc.frontmatter.title },
            ]}
          />

          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={doc.frontmatter.status} dark />
            {doc.frontmatter.note ? (
              <span className="font-mono text-xs text-teal">
                {doc.frontmatter.note}
              </span>
            ) : null}
          </div>

          <h1 className="mt-4 max-w-3xl font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {doc.frontmatter.title}
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {doc.frontmatter.summary}
          </p>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Main curated Markdown article */}
            <article className="space-y-8 lg:col-span-8">
              <div className="rounded-2xl border border-border-subtle bg-card p-6 sm:p-8">
                <MarkdownRenderer blocks={doc.blocks} />
              </div>

              {snippet ? (
                <div>
                  <h2 className="mb-3 font-heading text-xl font-semibold text-navy">
                    Reference Configuration / Signature
                  </h2>
                  <CodeBlock
                    language={snippet.language}
                    filename={snippet.filename}
                    sourcePath={snippet.sourcePath}
                    code={snippet.code}
                  />
                </div>
              ) : null}

              <nav
                aria-label="Research track navigation"
                className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-6"
              >
                {prevSlug ? (
                  <Link
                    href={`/research/${prevSlug}/`}
                    className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-card px-4 py-2 text-sm font-medium text-navy transition-colors hover:border-violet/50 hover:text-violet"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span className="font-mono text-xs">{prevSlug}</span>
                  </Link>
                ) : (
                  <Link
                    href="/research/"
                    className="inline-flex items-center gap-2 text-sm font-medium text-violet hover:text-navy"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>All research tracks</span>
                  </Link>
                )}

                {nextSlug ? (
                  <Link
                    href={`/research/${nextSlug}/`}
                    className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-card px-4 py-2 text-sm font-medium text-navy transition-colors hover:border-violet/50 hover:text-violet"
                  >
                    <span className="font-mono text-xs">{nextSlug}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : null}
              </nav>
            </article>

            {/* Sidebar provenance & links */}
            <aside className="space-y-5 lg:col-span-4">
              {headings.length > 0 ? (
                <div className="rounded-xl border border-border-subtle bg-card p-5">
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    On This Page
                  </p>
                  <ul className="mt-3 space-y-2 text-sm">
                    {headings.map((h) =>
                      h.type === "heading" ? (
                        <li key={h.id}>
                          <a
                            href={`#${h.id}`}
                            className="text-ink-secondary transition-colors hover:text-violet"
                          >
                            {h.text}
                          </a>
                        </li>
                      ) : null
                    )}
                  </ul>
                </div>
              ) : null}

              <div className="rounded-xl border border-border-subtle bg-card p-5 space-y-4">
                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    Implementation Files
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {doc.frontmatter.sources.map((src) => (
                      <SourceLink key={src} path={src} compact />
                    ))}
                  </div>
                </div>

                {doc.frontmatter.configs.length > 0 ? (
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                      Configurations
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {doc.frontmatter.configs.map((cfg) => (
                        <SourceLink key={cfg} path={cfg} compact />
                      ))}
                    </div>
                  </div>
                ) : null}

                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    Verification Tests
                  </p>
                  {doc.frontmatter.tests.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {doc.frontmatter.tests.map((t) => (
                        <SourceLink key={t} path={t} compact />
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1.5 text-xs text-ink-secondary">
                      No unit tests exist yet for this track.
                    </p>
                  )}
                </div>

                {doc.frontmatter.notebooks.length > 0 ? (
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                      Related Notebooks
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {doc.frontmatter.notebooks.map((nb) => (
                        <SourceLink key={nb} path={nb} compact />
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <Callout variant="provenance" title="Inspect Full Source">
                Instead of mirroring full files statically, every link above
                opens the exact file in{" "}
                <code className="font-mono text-xs">Tiny-Research-lab</code>.
              </Callout>
            </aside>
          </div>
        </Container>
      </section>
    </div>
  );
}
