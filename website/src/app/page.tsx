import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Compass,
  ExternalLink,
  FlaskConical,
  FolderGit2,
  GitPullRequest,
  GraduationCap,
  Layers,
  Microscope,
} from "lucide-react";
import {
  ArchitectureFlow,
  Callout,
  Container,
  IntroVideoSection,
  ResearchCard,
  SectionHeading,
  SourceLink,
  StatusBadge,
  TrainingLossChart,
} from "@/components";
import { REPO_CONFIG, TRACKED_REPO_PATHS, repoTreeUrl } from "@/config/repo";
import { SITE_CONFIG } from "@/config/site";
import {
  CODEBASE_CATEGORIES,
  COMMUNITY_TRACKS,
  LEARNING_RESOURCES,
  VERIFIED_REPO_FACTS,
  VERIFIED_RESEARCH_AREAS,
  VERIFIED_TINYEMBED_HISTORY,
  VERIFIED_TOKENIZER_STATS,
} from "@/lib/repo-summary";

export default function HomePage() {
  const introResources = LEARNING_RESOURCES.filter(
    (item) => item.level === "Introductory"
  );
  const advancedResources = LEARNING_RESOURCES.filter(
    (item) => item.level === "Advanced Reference"
  );
  const plannedResources = LEARNING_RESOURCES.filter(
    (item) => item.level === "Planned LLM Track"
  );

  return (
    <div>
      {/* 1. HERO */}
      <section className="border-b border-slate-800 bg-navy bg-research-grid py-14 text-white sm:py-20">
        <Container>
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-teal">
              OPEN COMMUNITY FOR LANGUAGE MODEL RESEARCH
            </p>
            <h1 className="mt-3 font-heading text-3xl font-semibold leading-[1.1] tracking-tight text-white sm:text-5xl">
              Understand language models by building them.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Tiny Research Lab is an open community exploring how language
              models work through implementation, experimentation, evaluation, and
              shared learning.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/research/"
                className="inline-flex items-center gap-2 rounded-lg bg-violet px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet/90"
              >
                <span>Explore Research</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={REPO_CONFIG.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-panel px-5 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-teal/60 hover:text-teal"
              >
                <span>Explore GitHub</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="mt-10">
            <ArchitectureFlow dark />
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-800 bg-panel/80 px-4 py-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-muted">
                Verified Unit Tests
              </p>
              <p className="mt-1 font-heading text-xl font-semibold text-white">
                {VERIFIED_REPO_FACTS.unitTestsCount} passing
              </p>
              <p className="font-mono text-[11px] text-teal">
                {VERIFIED_REPO_FACTS.testFilesCount} test suites
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-panel/80 px-4 py-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-muted">
                TinyEmbed Core
              </p>
              <p className="mt-1 font-heading text-xl font-semibold text-white">
                {VERIFIED_REPO_FACTS.tinyEmbedConfig.numLayers} layers ·{" "}
                {VERIFIED_REPO_FACTS.tinyEmbedConfig.hiddenDim}-d
              </p>
              <p className="font-mono text-[11px] text-teal">
                {VERIFIED_REPO_FACTS.tinyEmbedConfig.projectionDim}-d L2 norm
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-panel/80 px-4 py-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-muted">
                Notebooks
              </p>
              <p className="mt-1 font-heading text-xl font-semibold text-white">
                {VERIFIED_REPO_FACTS.notebooksPopulatedCount} active /{" "}
                {VERIFIED_REPO_FACTS.notebooksTotalCount}
              </p>
              <p className="font-mono text-[11px] text-slate-muted">
                {VERIFIED_REPO_FACTS.notebooksPlannedCount} LLM stubs planned
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-panel/80 px-4 py-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-muted">
                Tiny Decoder
              </p>
              <p className="mt-1 font-heading text-xl font-semibold text-white">
                Planned
              </p>
              <p className="font-mono text-[11px] text-slate-muted">
                src/tinylm/llm/ stubs
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. INTRODUCTION */}
      <section className="border-b border-border-subtle bg-card py-14 sm:py-16">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <SectionHeading
                eyebrow="Why This Lab Exists"
                title="A small-scale, transparent approach to learning language models."
                description={SITE_CONFIG.coreStatement}
              />
              <p className="mt-4 text-sm leading-relaxed text-ink-secondary sm:text-base">
                Tiny Research Lab is an open community initiative rather than
                an established research institution. Instead of relying on opaque
                black-box wrappers, contributors implement tokenization,
                positional encodings, attention blocks, training loops, and
                evaluation scripts from scratch in clean PyTorch modules under{" "}
                <code className="font-mono text-xs text-navy">src/tinylm/</code>.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
                Every explanation on this site traces directly to files,
                configurations, unit tests, and measured JSON outputs in the
                repository—keeping completed work clearly separated from
                experimental runs and planned stubs.
              </p>
            </div>

            <div className="space-y-3 lg:col-span-5">
              <div className="rounded-xl border border-border-subtle bg-surface p-5">
                <div className="flex items-center gap-2 font-heading text-sm font-semibold text-navy">
                  <Microscope className="h-4 w-4 text-violet" aria-hidden="true" />
                  <span>Build → Measure → Document</span>
                </div>
                <ul className="mt-3 space-y-2.5 text-sm text-ink-secondary">
                  <li>
                    <strong className="text-navy">1. Notebooks first:</strong>{" "}
                    Interactive concept walkthroughs under{" "}
                    <code className="font-mono text-xs">notebooks/</code>.
                  </li>
                  <li>
                    <strong className="text-navy">2. Reusable modules:</strong>{" "}
                    Clean PyTorch &amp; Python implementations in{" "}
                    <code className="font-mono text-xs">src/tinylm/</code>.
                  </li>
                  <li>
                    <strong className="text-navy">3. Verified invariants:</strong>{" "}
                    Automated shape, roundtrip, and training checks in{" "}
                    <code className="font-mono text-xs">tests/</code>.
                  </li>
                </ul>
                <div className="mt-4 flex flex-wrap gap-2">
                  <SourceLink path={TRACKED_REPO_PATHS.readme} compact />
                  <SourceLink path={TRACKED_REPO_PATHS.pyproject} compact />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 3. CURRENT RESEARCH */}
      <section className="border-b border-border-subtle py-14 sm:py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Current Research"
              title="Verified implementation tracks & honest status"
              description="Each research track reflects actual files and test coverage in Tiny-Research-lab."
            />
            <Link
              href="/research/"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-violet transition-colors hover:text-navy"
            >
              <span>All research modules</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {VERIFIED_RESEARCH_AREAS.map((area) => (
              <ResearchCard
                key={area.slug}
                title={area.name}
                status={area.status}
                note={area.note}
                description={area.summary}
                sourcePaths={area.sourcePaths}
                href={`/research/${area.slug}/`}
                hrefLabel="Read technical specification"
              />
            ))}
          </div>
        </Container>
      </section>

      {/* 4. EXPLORE THE CODEBASE */}
      <section className="border-b border-border-subtle bg-card py-14 sm:py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Explore the Codebase"
              title="Navigate the actual repository structure"
              description="Direct entry points into model modules, tokenization, training, evaluation, configurations, tests, and notebooks."
            />
            <Link
              href="/codebase/"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-violet transition-colors hover:text-navy"
            >
              <span>Open codebase index</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CODEBASE_CATEGORIES.map((category) => (
              <div
                key={category.id}
                className="flex flex-col justify-between rounded-xl border border-border-subtle bg-surface p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FolderGit2
                        className="h-4 w-4 text-violet"
                        aria-hidden="true"
                      />
                      <h3 className="font-heading text-base font-semibold text-navy">
                        {category.title}
                      </h3>
                    </div>
                    <StatusBadge status={category.status} />
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                    {category.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {category.files.slice(0, 3).map((filePath) => (
                      <SourceLink key={filePath} path={filePath} compact />
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3 font-mono text-xs">
                  <Link
                    href={`/codebase/#${category.id}`}
                    className="text-violet hover:text-navy"
                  >
                    Inspect section →
                  </Link>
                  <a
                    href={repoTreeUrl(category.dirPath)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-ink-secondary hover:text-navy"
                  >
                    <span>{category.dirPath}/</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 5. EXPERIMENTS AND FINDINGS */}
      <section className="border-b border-border-subtle py-14 sm:py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Experiments & Findings"
              title="Measured artifacts with recorded provenance"
              description="Only outputs committed in artifacts/ are reported here—with exact counts, configs, and scope limitations."
            />
            <Link
              href="/experiments/"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-violet transition-colors hover:text-navy"
            >
              <span>Full experiment logs</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {/* Experiment 1: Tokenizer stats */}
            <article className="flex flex-col justify-between rounded-xl border border-border-subtle bg-card p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-violet">
                    <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                    EXP-01 · TOKENIZATION
                  </span>
                  <StatusBadge status="Completed" />
                </div>

                <h3 className="mt-3 font-heading text-xl font-semibold text-navy">
                  Byte-Level BPE Fertility &amp; Term Coverage
                </h3>
                <p className="mt-2 text-sm text-ink-secondary">
                  Validation metrics saved from{" "}
                  <code className="font-mono text-xs">CuratedCorpus</code> (60%
                  general English, 20% AI/ML, 20% software engineering) across{" "}
                  {VERIFIED_TOKENIZER_STATS.validationSamples} validation samples.
                </p>

                <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-border-subtle bg-surface p-3">
                    <dt className="font-mono text-[11px] text-ink-secondary">
                      Tokens / Word
                    </dt>
                    <dd className="mt-0.5 font-heading text-lg font-semibold text-navy">
                      {VERIFIED_TOKENIZER_STATS.avgTokensPerWord}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-border-subtle bg-surface p-3">
                    <dt className="font-mono text-[11px] text-ink-secondary">
                      Bytes / Token
                    </dt>
                    <dd className="mt-0.5 font-heading text-lg font-semibold text-navy">
                      {VERIFIED_TOKENIZER_STATS.avgBytesPerToken}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-border-subtle bg-surface p-3 col-span-2 sm:col-span-1">
                    <dt className="font-mono text-[11px] text-ink-secondary">
                      1-Token Terms
                    </dt>
                    <dd className="mt-0.5 font-heading text-lg font-semibold text-navy">
                      {VERIFIED_TOKENIZER_STATS.singleTokenTerms}/
                      {VERIFIED_TOKENIZER_STATS.techTermsEvaluated} (
                      {VERIFIED_TOKENIZER_STATS.singleTokenPercentage}%)
                    </dd>
                  </div>
                </dl>

                <div className="mt-4">
                  <Callout variant="limitation" title="Artifact Provenance Note">
                    <code className="font-mono text-xs">tokenizer_stats.json</code>{" "}
                    records {VERIFIED_TOKENIZER_STATS.numMerges} merges (vocab{" "}
                    {VERIFIED_TOKENIZER_STATS.vocabSize}), whereas the latest{" "}
                    <code className="font-mono text-xs">tokenizer.json</code> on
                    disk holds {VERIFIED_TOKENIZER_STATS.artifactTokenizerJsonMerges}{" "}
                    merges (vocab {VERIFIED_TOKENIZER_STATS.artifactTokenizerJsonVocab}
                    ) and{" "}
                    <code className="font-mono text-xs">configs/tokenizer.yaml</code>{" "}
                    targets {VERIFIED_TOKENIZER_STATS.configTargetVocab}.
                  </Callout>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-1.5 border-t border-border-subtle pt-4">
                <SourceLink
                  path={TRACKED_REPO_PATHS.artifactTokenizerStats}
                  compact
                />
                <SourceLink path={TRACKED_REPO_PATHS.configTokenizer} compact />
                <SourceLink
                  path={TRACKED_REPO_PATHS.scriptTrainTokenizer}
                  compact
                />
              </div>
            </article>

            {/* Experiment 2: TinyEmbed training history */}
            <article className="flex flex-col justify-between rounded-xl border border-border-subtle bg-card p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-violet">
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    EXP-02 · TINYEMBED CONTRASTIVE RUN
                  </span>
                  <StatusBadge status="Experimental" />
                </div>

                <h3 className="mt-3 font-heading text-xl font-semibold text-navy">
                  InfoNCE Training Pipeline Verification Run
                </h3>
                <p className="mt-2 text-sm text-ink-secondary">
                  3-epoch CPU run ({VERIFIED_TINYEMBED_HISTORY.totalSteps} steps in{" "}
                  {VERIFIED_TINYEMBED_HISTORY.totalDurationSec}s) on the{" "}
                  {VERIFIED_REPO_FACTS.curatedEmbedPairsCount}-pair curated
                  contrastive dataset. Best validation loss:{" "}
                  <strong className="font-mono text-navy">
                    {VERIFIED_TINYEMBED_HISTORY.bestValLoss}
                  </strong>{" "}
                  (Epoch 1).
                </p>

                <div className="mt-4">
                  <TrainingLossChart epochs={VERIFIED_TINYEMBED_HISTORY.epochs} />
                </div>

                <div className="mt-4">
                  <Callout variant="limitation" title="Scope Limitation">
                    Validation loss rose at Epoch 3 (2.1273) because this run
                    exercises the pipeline on only{" "}
                    {VERIFIED_REPO_FACTS.curatedEmbedPairsCount} curated pairs.
                    STS/Retrieval numbers from{" "}
                    <code className="font-mono text-xs">scripts/eval_embed.py</code>{" "}
                    are not yet saved as artifacts.
                  </Callout>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-1.5 border-t border-border-subtle pt-4">
                <SourceLink
                  path={TRACKED_REPO_PATHS.artifactEmbedHistory}
                  compact
                />
                <SourceLink path={TRACKED_REPO_PATHS.configEmbedding} compact />
                <SourceLink path={TRACKED_REPO_PATHS.scriptTrainEmbed} compact />
              </div>
            </article>
          </div>
        </Container>
      </section>

      {/* 6. LEARN */}
      <section className="border-b border-border-subtle bg-card py-14 sm:py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Learn"
              title="From interactive notebooks to PyTorch references"
              description="Introductory explanations are separated from advanced architecture modules and upcoming LLM notebooks."
            />
            <Link
              href="/learn/"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-violet transition-colors hover:text-navy"
            >
              <span>Browse learning path</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {/* Introductory */}
            <div className="rounded-xl border border-border-subtle bg-surface p-5">
              <div className="flex items-center gap-2">
                <GraduationCap
                  className="h-4 w-4 text-teal"
                  aria-hidden="true"
                />
                <h3 className="font-heading text-base font-semibold text-navy">
                  Introductory Explanations
                </h3>
              </div>
              <p className="mt-1.5 text-xs text-ink-secondary">
                Notebooks 00–03: setup, byte-level BPE, and token/positional embeddings.
              </p>
              <div className="mt-4 space-y-3">
                {introResources.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-border-subtle bg-card p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge status={item.status} />
                    </div>
                    <h4 className="mt-2 font-heading text-sm font-semibold text-navy">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                      {item.summary}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <SourceLink path={item.notebookPath} compact />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Advanced Reference */}
            <div className="rounded-xl border border-border-subtle bg-surface p-5">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-violet" aria-hidden="true" />
                <h3 className="font-heading text-base font-semibold text-navy">
                  Advanced References
                </h3>
              </div>
              <p className="mt-1.5 text-xs text-ink-secondary">
                Notebooks 04–07: attention equations, 6-layer encoder, pooling, and InfoNCE.
              </p>
              <div className="mt-4 space-y-3">
                {advancedResources.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-border-subtle bg-card p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge status={item.status} />
                    </div>
                    <h4 className="mt-2 font-heading text-sm font-semibold text-navy">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                      {item.summary}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <SourceLink path={item.notebookPath} compact />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Planned LLM Track */}
            <div className="rounded-xl border border-dashed border-slate-300 bg-surface p-5">
              <div className="flex items-center gap-2">
                <Compass
                  className="h-4 w-4 text-ink-secondary"
                  aria-hidden="true"
                />
                <h3 className="font-heading text-base font-semibold text-navy">
                  Planned LLM Track
                </h3>
              </div>
              <p className="mt-1.5 text-xs text-ink-secondary">
                Notebooks 08–11 are currently 1-cell markdown outlines awaiting decoder modules.
              </p>
              <div className="mt-4 space-y-3">
                {plannedResources.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-border-subtle bg-card p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge status={item.status} />
                    </div>
                    <h4 className="mt-2 font-heading text-sm font-semibold text-navy">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                      {item.summary}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <SourceLink path={item.notebookPath} compact />
                      <SourceLink path={item.relatedSourcePath} compact />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 7. COMMUNITY */}
      <section className="border-b border-border-subtle py-14 sm:py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Community"
              title="Open collaboration across six contribution tracks"
              description="Tiny Research Lab welcomes engineers, students, researchers, and writers—every contribution maps directly to GitHub."
            />
            <Link
              href="/community/"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-violet transition-colors hover:text-navy"
            >
              <span>Contribution guide</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {COMMUNITY_TRACKS.map((track) => (
              <div
                key={track.title}
                className="flex flex-col justify-between rounded-xl border border-border-subtle bg-card p-5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <GitPullRequest
                      className="h-4 w-4 text-violet"
                      aria-hidden="true"
                    />
                    <h3 className="font-heading text-base font-semibold text-navy">
                      {track.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {track.description}
                  </p>
                </div>

                <div className="mt-4 border-t border-border-subtle pt-3">
                  <a
                    href={track.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-violet transition-colors hover:text-navy"
                  >
                    <span>{track.actionLabel}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 8. INTRODUCTION VIDEO */}
      <section className="bg-surface py-14 sm:py-16">
        <Container>
          <IntroVideoSection />
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-secondary">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-violet" aria-hidden="true" />
              <span>
                All claims, metrics, and statuses on this homepage are derived
                from{" "}
                <a
                  href={REPO_CONFIG.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-navy underline decoration-slate-400 underline-offset-4 hover:text-violet"
                >
                  {REPO_CONFIG.owner}/{REPO_CONFIG.name}
                </a>
                .
              </span>
            </span>
            <Link
              href="/roadmap/"
              className="font-mono text-violet hover:text-navy"
            >
              View project roadmap →
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}
