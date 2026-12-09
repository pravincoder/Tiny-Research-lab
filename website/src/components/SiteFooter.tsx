import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { REPO_CONFIG, TRACKED_REPO_PATHS, repoBlobUrl } from "@/config/repo";
import { SITE_CONFIG } from "@/config/site";
import { Container } from "./Container";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-800 bg-navy text-slate-200">
      <Container className="py-12 sm:py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <p className="font-heading text-lg font-semibold text-white">
              {SITE_CONFIG.name}
            </p>
            <p className="mt-1 font-mono text-xs text-teal">
              {SITE_CONFIG.tagline}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-muted">
              {SITE_CONFIG.coreStatement}
            </p>
          </div>

          {SITE_CONFIG.footerColumns.map((column) => (
            <div key={column.title}>
              <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-muted">
                {column.title}
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-slate-300 transition-colors hover:text-teal"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-muted">
              Open Source & Channels
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href={REPO_CONFIG.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 transition-colors hover:text-teal"
                >
                  <span>GitHub Repository</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={repoBlobUrl(TRACKED_REPO_PATHS.readme)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 transition-colors hover:text-teal"
                >
                  <span>Source README.md</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={REPO_CONFIG.issuesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 transition-colors hover:text-teal"
                >
                  <span>GitHub Issues</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li className="text-xs text-slate-muted">
                Hugging Face: Planned (no checkpoints published yet)
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-slate-800 pt-6 text-xs text-slate-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            Source of truth:{" "}
            <a
              href={REPO_CONFIG.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-slate-300 underline decoration-slate-600 underline-offset-4 hover:text-teal"
            >
              {REPO_CONFIG.owner}/{REPO_CONFIG.name}
            </a>
          </p>
          <p>Open community initiative — static-first research journal.</p>
        </div>
      </Container>
    </footer>
  );
}
