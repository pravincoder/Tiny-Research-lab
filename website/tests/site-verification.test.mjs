import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.resolve("out");
const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

const EXPECTED_ROUTE_FILES = [
  "index.html",
  "about/index.html",
  "benchmarks/index.html",
  "codebase/index.html",
  "community/index.html",
  "experiments/index.html",
  "learn/index.html",
  "models/index.html",
  "research/index.html",
  "research/bpe-tokenizer/index.html",
  "research/shared-transformer-blocks/index.html",
  "research/tinyembed-encoder/index.html",
  "research/tinylm-decoder/index.html",
  "roadmap/index.html",
  "404.html",
];

function collectHtmlFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectHtmlFiles(full));
    } else if (entry.name.endsWith(".html")) {
      results.push(full);
    }
  }
  return results;
}

function getTrackedPathsAndDirsFromRepoConfig() {
  const repoTs = fs.readFileSync(path.resolve("src/config/repo.ts"), "utf8");
  const matches = [...repoTs.matchAll(/:\s*"([^"]+)"/g)].map((m) => m[1]);
  return new Set(matches);
}

test("all expected static routes and .nojekyll exist in out/", () => {
  assert.equal(fs.existsSync(OUT_DIR), true, "out/ directory missing — run npm run build first");
  assert.equal(
    fs.existsSync(path.join(OUT_DIR, ".nojekyll")),
    true,
    "out/.nojekyll missing for GitHub Pages"
  );

  for (const rel of EXPECTED_ROUTE_FILES) {
    const full = path.join(OUT_DIR, rel);
    assert.equal(fs.existsSync(full), true, `Missing exported route HTML: ${rel}`);
  }
});

test("all internal links across exported HTML resolve to existing static routes", () => {
  const htmlFiles = collectHtmlFiles(OUT_DIR);
  assert.ok(htmlFiles.length >= EXPECTED_ROUTE_FILES.length);

  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, "utf8");
    const hrefMatches = [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);

    for (const rawHref of hrefMatches) {
      assert.notEqual(rawHref, "", `Empty href found in ${file}`);

      if (
        rawHref.startsWith("http://") ||
        rawHref.startsWith("https://") ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:")
      ) {
        continue;
      }

      // Skip Next.js / static asset files
      let cleanPath = rawHref.split("#")[0].split("?")[0];
      if (BASE_PATH && cleanPath.startsWith(BASE_PATH)) {
        cleanPath = cleanPath.slice(BASE_PATH.length) || "/";
      }

      if (
        cleanPath.startsWith("/_next/") ||
        cleanPath.endsWith(".ico") ||
        cleanPath.endsWith(".svg") ||
        cleanPath.endsWith(".png") ||
        cleanPath.endsWith(".css") ||
        cleanPath.endsWith(".js")
      ) {
        continue;
      }

      const trimmed = cleanPath.replace(/^\/+/, "").replace(/\/+$/, "");
      const candidateIndex = trimmed
        ? path.join(OUT_DIR, trimmed, "index.html")
        : path.join(OUT_DIR, "index.html");
      const candidateDirect = trimmed ? path.join(OUT_DIR, trimmed) : candidateIndex;

      assert.equal(
        fs.existsSync(candidateIndex) || fs.existsSync(candidateDirect),
        true,
        `Broken internal link "${rawHref}" in ${path.relative(OUT_DIR, file)}`
      );
    }
  }
});

test("all GitHub source blob and tree links reference verified tracked paths", () => {
  const trackedSet = getTrackedPathsAndDirsFromRepoConfig();
  const htmlFiles = collectHtmlFiles(OUT_DIR);

  const blobPrefix =
    "https://github.com/pravincoder/Tiny-Research-lab/blob/main/";
  const treePrefix =
    "https://github.com/pravincoder/Tiny-Research-lab/tree/main/";

  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, "utf8");
    const hrefMatches = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);

    for (const href of hrefMatches) {
      if (href.startsWith(blobPrefix)) {
        const repoPath = href.slice(blobPrefix.length);
        assert.equal(
          repoPath.endsWith(".pt"),
          false,
          `Must not link to gitignored checkpoint: ${repoPath}`
        );
        assert.equal(
          trackedSet.has(repoPath),
          true,
          `Unverified blob path "${repoPath}" in ${path.relative(OUT_DIR, file)}`
        );
      } else if (href.startsWith(treePrefix)) {
        const dirPath = href.slice(treePrefix.length);
        assert.equal(
          trackedSet.has(dirPath),
          true,
          `Unverified tree path "${dirPath}" in ${path.relative(OUT_DIR, file)}`
        );
      }
    }
  }
});

test("accessibility, landmarks, responsive viewport, and content hygiene checks pass on all pages", () => {
  const pageFiles = EXPECTED_ROUTE_FILES.filter((f) => f !== "404.html");

  for (const rel of pageFiles) {
    const html = fs.readFileSync(path.join(OUT_DIR, rel), "utf8");

    assert.match(html, /<html[^>]+lang="en"/, `Missing lang="en" in ${rel}`);
    assert.match(
      html,
      /<meta[^>]+name="viewport"[^>]+width=device-width/,
      `Missing responsive viewport meta in ${rel}`
    );
    assert.match(html, /<title>[^<]+<\/title>/, `Empty or missing <title> in ${rel}`);
    assert.match(html, /href="#main-content"/, `Missing skip-to-content link in ${rel}`);
    assert.match(html, /<main id="main-content"/, `Missing <main id="main-content"> in ${rel}`);
    assert.match(html, /<header\b/, `Missing <header> landmark in ${rel}`);
    assert.match(html, /<nav\b/, `Missing <nav> landmark in ${rel}`);
    assert.match(html, /<footer\b/, `Missing <footer> landmark in ${rel}`);
    assert.match(
      html,
      /aria-controls="mobile-nav-menu"/,
      `Missing responsive mobile menu control in ${rel}`
    );

    const h1Matches = html.match(/<h1\b/g) ?? [];
    assert.equal(
      h1Matches.length,
      1,
      `Expected exactly 1 <h1> in ${rel}, found ${h1Matches.length}`
    );

    assert.equal(/lorem ipsum/i.test(html), false, `Placeholder Lorem ipsum in ${rel}`);
    assert.equal(
      html.includes("Stage 1 — Website Foundation Preview"),
      false,
      `Stale Stage 1 preview text in ${rel}`
    );
  }
});
