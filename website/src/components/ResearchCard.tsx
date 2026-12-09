import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StatusBadge, type ProjectStatus } from "./StatusBadge";
import { SourceLink } from "./SourceLink";

interface ResearchCardProps {
  title: string;
  description: string;
  status: ProjectStatus;
  sourcePaths: string[];
  href?: string;
  hrefLabel?: string;
  note?: string;
}

export function ResearchCard({
  title,
  description,
  status,
  sourcePaths,
  href,
  hrefLabel = "Inspect details",
  note,
}: ResearchCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-xl border border-border-subtle bg-card p-6 shadow-xs transition-colors hover:border-slate-300">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusBadge status={status} />
          {note ? (
            <span className="font-mono text-[11px] text-ink-secondary">
              {note}
            </span>
          ) : null}
        </div>

        <h3 className="mt-4 font-heading text-xl font-semibold text-navy">
          {title}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          {description}
        </p>

        <div className="mt-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
            Supporting Source Files
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {sourcePaths.map((path) => (
              <SourceLink key={path} path={path} compact />
            ))}
          </div>
        </div>
      </div>

      {href ? (
        <div className="mt-6 border-t border-border-subtle pt-4">
          <Link
            href={href}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-violet transition-colors hover:text-navy"
          >
            <span>{hrefLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : null}
    </article>
  );
}
