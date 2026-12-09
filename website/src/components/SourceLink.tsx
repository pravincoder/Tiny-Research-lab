import { ExternalLink, FileCode2 } from "lucide-react";
import { repoBlobUrl, repoTreeUrl } from "@/config/repo";

interface SourceLinkProps {
  path: string;
  label?: string;
  isDirectory?: boolean;
  dark?: boolean;
  compact?: boolean;
}

export function SourceLink({
  path,
  label,
  isDirectory = false,
  dark = false,
  compact = false,
}: SourceLinkProps) {
  const href = isDirectory ? repoTreeUrl(path) : repoBlobUrl(path);
  const display = label ?? path;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`group inline-flex items-center gap-1.5 rounded-md border font-mono transition-colors ${
        compact ? "px-2 py-1 text-xs" : "px-2.5 py-1.5 text-xs"
      } ${
        dark
          ? "border-slate-700 bg-navy/70 text-slate-200 hover:border-teal/60 hover:text-teal"
          : "border-border-subtle bg-surface text-ink hover:border-violet/50 hover:text-violet"
      }`}
    >
      <FileCode2
        className={`h-3.5 w-3.5 shrink-0 ${
          dark
            ? "text-slate-muted group-hover:text-teal"
            : "text-ink-secondary group-hover:text-violet"
        }`}
        aria-hidden="true"
      />
      <span className="truncate max-w-[240px] sm:max-w-none">{display}</span>
      <ExternalLink
        className="h-3 w-3 shrink-0 opacity-60 group-hover:opacity-100"
        aria-hidden="true"
      />
    </a>
  );
}
