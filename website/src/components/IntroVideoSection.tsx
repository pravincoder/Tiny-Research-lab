"use client";

import { useState } from "react";
import { Captions, ChevronDown, ChevronUp, FileText, Play, Video } from "lucide-react";
import { StatusBadge } from "./StatusBadge";

const VIDEO_TRANSCRIPT_SEGMENTS = [
  {
    timestamp: "00:00",
    caption:
      "Welcome to Tiny Research Lab — an open community for understanding language models from first principles.",
  },
  {
    timestamp: "00:18",
    caption:
      "Instead of treating modern models as black boxes, we implement core pieces in small, readable PyTorch modules: byte-level BPE tokenization, RoPE, multi-head attention, and contrastive embeddings.",
  },
  {
    timestamp: "00:42",
    caption:
      "Every notebook and experiment connects directly to tested source files and transparent JSON artifacts—showing what works, what is experimental, and what is still planned.",
  },
  {
    timestamp: "01:05",
    caption:
      "Whether you are learning how self-attention works or helping build our upcoming causal Tiny decoder, you are invited to inspect the code, run experiments, and share what you measure.",
  },
];

interface IntroVideoSectionProps {
  videoSrc?: string | null;
  captionsSrc?: string | null;
}

export function IntroVideoSection({
  videoSrc = null,
  captionsSrc = null,
}: IntroVideoSectionProps) {
  const [showCaptionsOverlay, setShowCaptionsOverlay] = useState(true);
  const [transcriptOpen, setTranscriptOpen] = useState(true);
  const [activeSegmentIdx, setActiveSegmentIdx] = useState(0);

  return (
    <div className="rounded-2xl border border-border-subtle bg-card p-6 sm:p-8 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-violet">
            Introduction Video
          </p>
          <h2 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-navy sm:text-3xl">
            Meet the person behind Tiny Research Lab.
          </h2>
        </div>
        <StatusBadge status="Planned" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {videoSrc ? (
            <div className="overflow-hidden rounded-xl border border-slate-800 bg-navy">
              <video
                controls
                preload="metadata"
                className="aspect-video w-full"
                aria-label="Introduction video: Meet the person behind Tiny Research Lab"
              >
                <source src={videoSrc} type="video/mp4" />
                {captionsSrc ? (
                  <track
                    kind="captions"
                    src={captionsSrc}
                    srcLang="en"
                    label="English captions"
                    default
                  />
                ) : null}
              </video>
            </div>
          ) : (
            <div className="relative flex aspect-video flex-col justify-between overflow-hidden rounded-xl border border-slate-800 bg-navy bg-research-grid p-5 text-white sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-panel/90 px-2.5 py-1 font-mono text-[11px] text-teal">
                  <Video className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Video Asset Placeholder (public/videos/)</span>
                </span>

                <button
                  type="button"
                  onClick={() => setShowCaptionsOverlay((prev) => !prev)}
                  aria-pressed={showCaptionsOverlay}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-panel/90 px-2.5 py-1 font-mono text-[11px] text-slate-200 transition-colors hover:border-teal/60 hover:text-teal"
                >
                  <Captions className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{showCaptionsOverlay ? "Captions: ON" : "Captions: OFF"}</span>
                </button>
              </div>

              <div className="my-auto flex flex-col items-center text-center py-4">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-teal/40 bg-panel text-teal">
                  <Play className="h-5 w-5 translate-x-0.5" aria-hidden="true" />
                </span>
                <p className="mt-3 font-heading text-base font-semibold text-white sm:text-lg">
                  Founder &amp; Community Introduction (Recording Pending)
                </p>
                <p className="mt-1 max-w-md text-xs text-slate-muted sm:text-sm">
                  The video recording has not been published to{" "}
                  <code className="font-mono text-teal">public/videos/</code> yet.
                  Preview the caption track and full transcript alongside.
                </p>
              </div>

              {showCaptionsOverlay ? (
                <div
                  className="rounded-lg border border-slate-700/80 bg-navy/95 px-3.5 py-2.5 text-center"
                  role="region"
                  aria-label="Preview captions"
                >
                  <p className="text-xs leading-relaxed text-slate-100 sm:text-sm">
                    <span className="mr-2 font-mono text-[11px] text-teal">
                      [{VIDEO_TRANSCRIPT_SEGMENTS[activeSegmentIdx].timestamp}]
                    </span>
                    {VIDEO_TRANSCRIPT_SEGMENTS[activeSegmentIdx].caption}
                  </p>
                </div>
              ) : (
                <div className="h-6" />
              )}
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
            <span>
              Supports HTML5 <code className="font-mono text-navy">&lt;track kind=&quot;captions&quot;&gt;</code> (.vtt) and synchronized transcript segments.
            </span>
            <div className="flex items-center gap-1">
              {VIDEO_TRANSCRIPT_SEGMENTS.map((seg, idx) => (
                <button
                  key={seg.timestamp}
                  type="button"
                  onClick={() => setActiveSegmentIdx(idx)}
                  className={`rounded px-2 py-0.5 font-mono text-[11px] transition-colors ${
                    activeSegmentIdx === idx
                      ? "bg-navy text-teal"
                      : "bg-surface text-ink-secondary hover:text-navy"
                  }`}
                >
                  {seg.timestamp}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col rounded-xl border border-border-subtle bg-surface p-4 sm:p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-violet" aria-hidden="true" />
              <h3 className="font-heading text-sm font-semibold text-navy">
                Planned Video Transcript
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setTranscriptOpen((prev) => !prev)}
              aria-expanded={transcriptOpen}
              className="inline-flex items-center gap-1 font-mono text-xs text-violet hover:text-navy"
            >
              <span>{transcriptOpen ? "Hide" : "Show"}</span>
              {transcriptOpen ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          {transcriptOpen ? (
            <ol className="mt-3 space-y-3 overflow-y-auto text-xs leading-relaxed text-ink-secondary sm:text-sm">
              {VIDEO_TRANSCRIPT_SEGMENTS.map((seg, idx) => (
                <li key={seg.timestamp}>
                  <button
                    type="button"
                    onClick={() => setActiveSegmentIdx(idx)}
                    className={`w-full rounded-lg border p-2.5 text-left transition-colors ${
                      activeSegmentIdx === idx
                        ? "border-violet/40 bg-card text-ink"
                        : "border-transparent hover:border-border-subtle hover:bg-card/60"
                    }`}
                  >
                    <span className="font-mono text-[11px] font-medium text-violet">
                      {seg.timestamp}
                    </span>
                    <p className="mt-1">{seg.caption}</p>
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-xs text-ink-secondary">
              Transcript collapsed. Click &ldquo;Show&rdquo; to read the full planned introduction outline.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
