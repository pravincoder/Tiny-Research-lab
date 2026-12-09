"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Terminal } from "lucide-react";
import { repoBlobUrl } from "@/config/repo";

interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  sourcePath?: string;
  caption?: string;
}

export function CodeBlock({
  code,
  language = "text",
  filename,
  sourcePath,
  caption,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts; ignore silently.
    }
  };

  return (
    <figure className="overflow-hidden rounded-xl border border-slate-800 bg-navy text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-panel px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
          <span className="font-mono text-xs text-slate-200">
            {filename ?? language}
          </span>
          {filename ? (
            <span className="rounded bg-navy/80 px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-muted">
              {language}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          {sourcePath ? (
            <a
              href={repoBlobUrl(sourcePath)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[11px] text-teal transition-colors hover:text-white"
            >
              <span>View on GitHub</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          ) : null}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded border border-slate-700 bg-navy/70 px-2 py-1 font-mono text-[11px] text-slate-300 transition-colors hover:border-teal/60 hover:text-white"
            aria-label="Copy code snippet"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-teal" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-100 sm:text-[13px]">
        <code>{code}</code>
      </pre>

      {caption ? (
        <figcaption className="border-t border-slate-800 bg-panel/60 px-4 py-2 text-xs text-slate-muted">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
