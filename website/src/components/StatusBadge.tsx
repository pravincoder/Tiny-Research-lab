import { CheckCircle2, Clock, Compass, FlaskConical } from "lucide-react";

export type ProjectStatus =
  | "Completed"
  | "In Progress"
  | "Planned"
  | "Experimental";

const STATUS_STYLES: Record<
  ProjectStatus,
  { badge: string; icon: typeof CheckCircle2 }
> = {
  Completed: {
    badge:
      "border-teal/30 bg-teal/10 text-emerald-800 dark:text-teal",
    icon: CheckCircle2,
  },
  "In Progress": {
    badge:
      "border-violet/30 bg-violet/10 text-violet",
    icon: Clock,
  },
  Experimental: {
    badge:
      "border-amber-500/30 bg-amber-500/10 text-amber-800",
    icon: FlaskConical,
  },
  Planned: {
    badge:
      "border-slate-300 bg-slate-100 text-slate-700",
    icon: Compass,
  },
};

const DARK_STATUS_STYLES: Record<ProjectStatus, string> = {
  Completed: "border-teal/40 bg-teal/15 text-teal",
  "In Progress": "border-violet/50 bg-violet/20 text-indigo-200",
  Experimental: "border-amber-400/40 bg-amber-400/15 text-amber-200",
  Planned: "border-slate-600 bg-slate-800/70 text-slate-muted",
};

interface StatusBadgeProps {
  status: ProjectStatus;
  dark?: boolean;
}

export function StatusBadge({ status, dark = false }: StatusBadgeProps) {
  const Icon = STATUS_STYLES[status].icon;
  const colorClass = dark
    ? DARK_STATUS_STYLES[status]
    : STATUS_STYLES[status].badge;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-xs font-medium ${colorClass}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
