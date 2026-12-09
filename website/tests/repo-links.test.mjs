import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const repoTsPath = path.resolve("src/config/repo.ts");
const repoTs = fs.readFileSync(repoTsPath, "utf8");

test("repo configuration points to Tiny-Research-lab on main", () => {
  assert.match(
    repoTs,
    /url:\s*"https:\/\/github\.com\/pravincoder\/Tiny-Research-lab"/
  );
  assert.match(repoTs, /branch:\s*"main"/);
});

test("tracked repo paths exclude gitignored .pt checkpoints", () => {
  assert.equal(/\.pt["']/.test(repoTs), false);
});

test("next.config.ts enables static export for .github.io hosting", () => {
  const nextConfig = fs.readFileSync(path.resolve("next.config.ts"), "utf8");
  assert.match(nextConfig, /output:\s*"export"/);
  assert.match(nextConfig, /unoptimized:\s*true/);
  assert.match(nextConfig, /trailingSlash:\s*true/);
});

test("foundation content and public directories exist", () => {
  const requiredDirs = [
    "src/content/research",
    "src/content/experiments",
    "src/content/learn",
    "src/content/guides",
    "src/lib",
    "public/images",
    "public/videos",
    "public/diagrams",
  ];
  for (const dir of requiredDirs) {
    assert.equal(fs.existsSync(path.resolve(dir)), true, `Missing ${dir}`);
  }
});

test("reusable components index exports all foundation primitives", () => {
  const componentsIndex = fs.readFileSync(
    path.resolve("src/components/index.ts"),
    "utf8"
  );
  for (const symbol of [
    "ArchitectureFlow",
    "Breadcrumbs",
    "Callout",
    "CodeBlock",
    "Container",
    "EmptyState",
    "IntroVideoSection",
    "ResearchCard",
    "SectionHeading",
    "SiteFooter",
    "SiteHeader",
    "SourceLink",
    "StatusBadge",
    "TrainingLossChart",
  ]) {
    assert.match(componentsIndex, new RegExp(`\\b${symbol}\\b`));
  }
});

test("homepage renders all required Stage 2 sections", () => {
  const homePage = fs.readFileSync(path.resolve("src/app/page.tsx"), "utf8");
  const requiredCopy = [
    "OPEN COMMUNITY FOR LANGUAGE MODEL RESEARCH",
    "Understand language models by building them.",
    "Explore Research",
    "Explore GitHub",
    "Current Research",
    "Explore the Codebase",
    "Experiments & Findings",
    "Learn",
    "Community",
    "IntroVideoSection",
  ];
  for (const snippet of requiredCopy) {
    assert.ok(homePage.includes(snippet), `Homepage missing: ${snippet}`);
  }
});

test("Stage 3 research markdown files and routes exist", () => {
  const expectedSlugs = [
    "bpe-tokenizer",
    "shared-transformer-blocks",
    "tinyembed-encoder",
    "tinylm-decoder",
  ];
  for (const slug of expectedSlugs) {
    const mdPath = path.resolve("src/content/research", `${slug}.md`);
    assert.equal(fs.existsSync(mdPath), true, `Missing research doc: ${slug}.md`);
  }
  assert.equal(fs.existsSync(path.resolve("src/app/research/page.tsx")), true);
  assert.equal(fs.existsSync(path.resolve("src/app/research/[slug]/page.tsx")), true);
  assert.equal(fs.existsSync(path.resolve("src/app/codebase/page.tsx")), true);
});

test("Stage 4 learning guide and routes exist", () => {
  assert.equal(
    fs.existsSync(path.resolve("src/content/learn/learning-guide.md")),
    true
  );
  for (const route of [
    "src/app/experiments/page.tsx",
    "src/app/learn/page.tsx",
    "src/app/benchmarks/page.tsx",
    "src/app/models/page.tsx",
  ]) {
    assert.equal(fs.existsSync(path.resolve(route)), true, `Missing ${route}`);
  }
});

test("Stage 5 community, roadmap, and about routes exist", () => {
  for (const route of [
    "src/app/community/page.tsx",
    "src/app/roadmap/page.tsx",
    "src/app/about/page.tsx",
  ]) {
    assert.equal(fs.existsSync(path.resolve(route)), true, `Missing ${route}`);
  }
});
