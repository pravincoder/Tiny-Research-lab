import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.resolve("out");

test("next.config.ts enables static export for GitHub Pages hosting", () => {
  const nextConfig = fs.readFileSync(path.resolve("next.config.ts"), "utf8");
  assert.match(nextConfig, /output:\s*"export"/);
  assert.match(nextConfig, /unoptimized:\s*true/);
  assert.match(nextConfig, /trailingSlash:\s*true/);
});

test("static export contains only home and 404 pages plus .nojekyll", () => {
  assert.equal(fs.existsSync(OUT_DIR), true, "out/ directory missing — run npm run build first");
  assert.equal(fs.existsSync(path.join(OUT_DIR, ".nojekyll")), true, "out/.nojekyll missing");
  assert.equal(fs.existsSync(path.join(OUT_DIR, "index.html")), true, "out/index.html missing");
  assert.equal(fs.existsSync(path.join(OUT_DIR, "404.html")), true, "out/404.html missing");

  const removedRoutes = [
    "about",
    "benchmarks",
    "codebase",
    "community",
    "experiments",
    "learn",
    "models",
    "research",
    "roadmap",
  ];
  for (const route of removedRoutes) {
    assert.equal(
      fs.existsSync(path.join(OUT_DIR, route)),
      false,
      `Removed route directory still exists in out/: ${route}`
    );
  }
});

test("home and 404 pages render Pravin's Research Lab building view cleanly", () => {
  for (const rel of ["index.html", "404.html"]) {
    const html = fs.readFileSync(path.join(OUT_DIR, rel), "utf8");

    assert.match(html, /<html[^>]+lang="en"/, `Missing lang="en" in ${rel}`);
    assert.match(
      html,
      /<meta[^>]+name="viewport"[^>]+width=device-width/,
      `Missing responsive viewport meta in ${rel}`
    );
    assert.match(html, /<title>Pravin&#x27;s Research Lab|Pravin's Research Lab/, `Missing title in ${rel}`);
    assert.match(html, /<main id="main-content"/, `Missing <main id="main-content"> in ${rel}`);
    assert.ok(
      html.includes("Pravin&#x27;s Research Lab") || html.includes("Pravin's Research Lab"),
      `Missing lab name in ${rel}`
    );
    assert.ok(
      html.includes("The Research Lab is currently being built"),
      `Missing building message in ${rel}`
    );

    const h1Matches = html.match(/<h1\b/g) ?? [];
    assert.equal(h1Matches.length, 1, `Expected 1 <h1> in ${rel}, found ${h1Matches.length}`);
  }
});
