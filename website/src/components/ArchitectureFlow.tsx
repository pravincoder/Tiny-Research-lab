import { ArrowDown, ArrowRight } from "lucide-react";

export interface PipelineStage {
  label: string;
  detail: string;
  shape: string;
  status: "implemented" | "shared" | "planned";
}

const DEFAULT_STAGES: PipelineStage[] = [
  {
    label: "Tokens",
    detail: "Byte-Level BPE",
    shape: "[B, L]",
    status: "implemented",
  },
  {
    label: "Embeddings",
    detail: "Token + RoPE / Pos",
    shape: "[B, L, 384]",
    status: "shared",
  },
  {
    label: "Attention",
    detail: "6-Head Scaled Dot-Product",
    shape: "[B, 6, L, L]",
    status: "shared",
  },
  {
    label: "Transformer Layers",
    detail: "Pre-LN + GELU FFN",
    shape: "[B, L, 384]",
    status: "shared",
  },
  {
    label: "Predictions",
    detail: "TinyEmbed (1046-d) / Tiny (Planned)",
    shape: "[B, 1046] | [B, L, V]",
    status: "planned",
  },
];

interface ArchitectureFlowProps {
  stages?: PipelineStage[];
  dark?: boolean;
}

export function ArchitectureFlow({
  stages = DEFAULT_STAGES,
  dark = true,
}: ArchitectureFlowProps) {
  return (
    <div
      className={`rounded-xl border p-4 sm:p-5 ${
        dark
          ? "border-slate-700/80 bg-panel/90"
          : "border-border-subtle bg-card"
      }`}
      aria-label="Language model pipeline architecture"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span
          className={`font-mono text-[11px] uppercase tracking-wider ${
            dark ? "text-slate-muted" : "text-ink-secondary"
          }`}
        >
          Architecture Pipeline
        </span>
        <span
          className={`font-mono text-[11px] ${
            dark ? "text-teal" : "text-violet"
          }`}
        >
          d_model = 384 · heads = 6 · ffn = 1536
        </span>
      </div>

      <div className="flex flex-col items-stretch gap-2 lg:flex-row lg:items-center lg:gap-1.5">
        {stages.map((stage, idx) => (
          <div
            key={stage.label}
            className="flex flex-1 flex-col items-stretch lg:flex-row lg:items-center"
          >
            <div
              className={`flex-1 rounded-lg border px-3 py-2.5 ${
                dark
                  ? "border-slate-700 bg-navy/80"
                  : "border-border-subtle bg-surface"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-heading text-sm font-semibold ${
                    dark ? "text-white" : "text-navy"
                  }`}
                >
                  {stage.label}
                </span>
                <span
                  className={`h-2 w-2 rounded-full ${
                    stage.status === "implemented"
                      ? "bg-teal"
                      : stage.status === "shared"
                      ? "bg-violet"
                      : "bg-slate-muted"
                  }`}
                  title={stage.status}
                  aria-hidden="true"
                />
              </div>
              <p
                className={`mt-0.5 text-xs ${
                  dark ? "text-slate-muted" : "text-ink-secondary"
                }`}
              >
                {stage.detail}
              </p>
              <p
                className={`mt-1 font-mono text-[11px] ${
                  dark ? "text-teal/90" : "text-violet"
                }`}
              >
                {stage.shape}
              </p>
            </div>

            {idx < stages.length - 1 ? (
              <div className="flex items-center justify-center py-0.5 lg:px-1 lg:py-0">
                <ArrowDown
                  className={`h-4 w-4 lg:hidden ${
                    dark ? "text-slate-muted" : "text-ink-secondary"
                  }`}
                  aria-hidden="true"
                />
                <ArrowRight
                  className={`hidden h-4 w-4 lg:block ${
                    dark ? "text-slate-muted" : "text-ink-secondary"
                  }`}
                  aria-hidden="true"
                />
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
