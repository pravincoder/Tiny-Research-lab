import type { ReactNode } from "react";
import { AlertTriangle, FileCheck2, Info } from "lucide-react";

export type CalloutVariant = "note" | "provenance" | "limitation";

const VARIANT_STYLES: Record<
  CalloutVariant,
  { container: string; iconColor: string; label: string; icon: typeof Info }
> = {
  note: {
    container: "border-violet/25 bg-violet/[0.04]",
    iconColor: "text-violet",
    label: "Technical Note",
    icon: Info,
  },
  provenance: {
    container: "border-teal/35 bg-teal/[0.06]",
    iconColor: "text-emerald-700",
    label: "Repository Provenance",
    icon: FileCheck2,
  },
  limitation: {
    container: "border-amber-500/35 bg-amber-500/[0.06]",
    iconColor: "text-amber-700",
    label: "Recorded Limitation",
    icon: AlertTriangle,
  },
};

interface CalloutProps {
  variant?: CalloutVariant;
  title?: string;
  children: ReactNode;
}

export function Callout({
  variant = "note",
  title,
  children,
}: CalloutProps) {
  const style = VARIANT_STYLES[variant];
  const Icon = style.icon;

  return (
    <aside
      className={`rounded-xl border p-4 sm:p-5 ${style.container}`}
      aria-label={title ?? style.label}
    >
      <div className="flex items-start gap-3">
        <Icon
          className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-navy">
            {title ?? style.label}
          </p>
          <div className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
            {children}
          </div>
        </div>
      </div>
    </aside>
  );
}
