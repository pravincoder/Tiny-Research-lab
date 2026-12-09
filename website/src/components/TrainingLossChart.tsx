import type { TrainingEpochPoint } from "@/lib/repo-summary";

interface TrainingLossChartProps {
  epochs: readonly TrainingEpochPoint[];
}

export function TrainingLossChart({ epochs }: TrainingLossChartProps) {
  const width = 460;
  const height = 210;
  const padLeft = 44;
  const padRight = 20;
  const padTop = 18;
  const padBottom = 34;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxLoss = Math.max(
    ...epochs.flatMap((e) => [e.trainLoss, e.valLoss]),
    2.2
  );
  const yMax = Math.ceil(maxLoss * 2) / 2; // 2.5

  const xForIndex = (idx: number) => {
    if (epochs.length <= 1) return padLeft + plotW / 2;
    return padLeft + (idx / (epochs.length - 1)) * plotW;
  };

  const yForLoss = (loss: number) =>
    padTop + plotH - (loss / yMax) * plotH;

  const trainPoints = epochs
    .map((e, i) => `${xForIndex(i).toFixed(1)},${yForLoss(e.trainLoss).toFixed(1)}`)
    .join(" ");

  const valPoints = epochs
    .map((e, i) => `${xForIndex(i).toFixed(1)},${yForLoss(e.valLoss).toFixed(1)}`)
    .join(" ");

  const yTicks = [0, 0.5, 1.0, 1.5, 2.0, 2.5].filter((v) => v <= yMax + 0.01);

  return (
    <div className="rounded-xl border border-border-subtle bg-surface p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs font-medium text-navy">
          TinyEmbed InfoNCE Loss (3-Epoch CPU Run)
        </p>
        <div className="flex items-center gap-4 font-mono text-[11px] text-ink-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-violet" aria-hidden="true" />
            Train Loss
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-teal" aria-hidden="true" />
            Val Loss
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        role="img"
        aria-label="Line chart of TinyEmbed training and validation InfoNCE loss across 3 epochs"
      >
        {yTicks.map((tick) => {
          const y = yForLoss(tick);
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#cbd5e1"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-500 font-mono text-[10px]"
              >
                {tick.toFixed(1)}
              </text>
            </g>
          );
        })}

        <polyline
          fill="none"
          stroke="#635BFF"
          strokeWidth="2.5"
          points={trainPoints}
        />
        <polyline
          fill="none"
          stroke="#35BFA3"
          strokeWidth="2.5"
          points={valPoints}
        />

        {epochs.map((e, i) => {
          const cx = xForIndex(i);
          const cyTrain = yForLoss(e.trainLoss);
          const cyVal = yForLoss(e.valLoss);
          return (
            <g key={e.epoch}>
              <circle cx={cx} cy={cyTrain} r="4" fill="#635BFF" />
              <text
                x={cx}
                y={cyTrain - 8}
                textAnchor="middle"
                className="fill-[#635BFF] font-mono text-[10px] font-semibold"
              >
                {e.trainLoss.toFixed(2)}
              </text>

              <circle cx={cx} cy={cyVal} r="4" fill="#35BFA3" />
              <text
                x={cx}
                y={cyVal + 14}
                textAnchor="middle"
                className="fill-emerald-700 font-mono text-[10px] font-semibold"
              >
                {e.valLoss.toFixed(2)}
              </text>

              <text
                x={cx}
                y={height - 10}
                textAnchor="middle"
                className="fill-slate-600 font-mono text-[10px]"
              >
                Epoch {e.epoch}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
