import type { ReactNode } from "react";
import { Info } from "lucide-react";
import { StatusBadge, type ProjectStatus } from "./StatusBadge";

interface EmptyStateProps {
  title: string;
  description: string;
  status?: ProjectStatus;
  children?: ReactNode;
}

export function EmptyState({
  title,
  description,
  status = "Planned",
  children,
}: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-card p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-surface text-violet">
            <Info className="h-4 w-4" aria-hidden="true" />
          </span>
          <h3 className="font-heading text-lg font-semibold text-navy">
            {title}
          </h3>
        </div>
        <StatusBadge status={status} />
      </div>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary">
        {description}
      </p>
      {children ? <div className="mt-4">{children}</div> : null}
    </div>
  );
}
