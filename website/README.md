# Tiny Research Lab — Website

Public research journal and documentation website for **Tiny Research Lab** (`Build. Experiment. Understand. Share.`).

- **Repository**: [`pravincoder/Tiny-Research-lab`](https://github.com/pravincoder/Tiny-Research-lab) (`website/` directory in the monorepo, or standalone Next.js workspace)
- **Architecture**: Static-first Next.js App Router + TypeScript + Tailwind CSS (no database, authentication, or runtime GitHub API calls).

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Verification & Static Build

```bash
npm run typecheck
npm run lint
npm run build
npm test
```

Running `npm run build` outputs a complete static site in `out/`.

## Hosting on GitHub Pages (`*.github.io`)

The monorepo's `.github/workflows/deploy.yml` (and `public/.nojekyll`) builds from `website/` and deploys `website/out` to GitHub Pages (`https://pravincoder.github.io/Tiny-Research-lab/`):

1. In GitHub **Settings → Pages → Build and deployment**, select **Source: GitHub Actions**.
2. On pushes to `main`, the workflow sets `NEXT_PUBLIC_BASE_PATH=/Tiny-Research-lab` (or `""` if hosted on `<username>.github.io` / custom `CNAME`), runs typecheck/lint/tests, builds static HTML, and deploys.
