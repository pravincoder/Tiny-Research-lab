"use client";

import { useEffect, useState } from "react";
import { Atom, Cpu, FlaskConical, Sparkles } from "lucide-react";

const BUILD_STAGES = [
  "Training foundational models & tokenizers...",
  "Running core transformer & embedding experiments...",
  "Synthesizing architecture benchmarks...",
  "Preparing research lab documentation...",
];

const ORBIT_NODES = [
  { angle: 0, color: "bg-teal-400 shadow-[0_0_16px_rgba(53,191,163,0.9)]" },
  { angle: 120, color: "bg-violet-400 shadow-[0_0_16px_rgba(99,91,255,0.9)]" },
  { angle: 240, color: "bg-sky-400 shadow-[0_0_16px_rgba(56,189,248,0.9)]" },
];

export function BuildingLabView() {
  const [stageIndex, setStageIndex] = useState(0);
  const [dots, setDots] = useState(".");

  useEffect(() => {
    const stageTimer = setInterval(() => {
      setStageIndex((prev) => (prev + 1) % BUILD_STAGES.length);
    }, 3200);

    const dotsTimer = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "." : prev + "."));
    }, 550);

    return () => {
      clearInterval(stageTimer);
      clearInterval(dotsTimer);
    };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full flex-1 flex-col items-center justify-center overflow-hidden px-6 py-16">
      {/* Animated background grid and ambient glows */}
      <div className="bg-lab-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="animate-scan-line pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-teal-400/40 to-transparent"
        aria-hidden="true"
      />
      <div
        className="animate-float-orb pointer-events-none absolute -top-28 left-1/4 h-96 w-96 rounded-full bg-violet-600/20 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="animate-float-orb pointer-events-none absolute -bottom-28 right-1/4 h-96 w-96 rounded-full bg-teal-500/15 blur-[120px]"
        style={{ animationDelay: "-3.5s" }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        {/* Animated Orbital Lab Core */}
        <div className="relative mb-10 flex h-44 w-44 items-center justify-center">
          {/* Outer pulsing aura */}
          <div
            className="animate-pulse-glow absolute inset-0 rounded-full bg-gradient-to-tr from-violet-500/25 via-sky-500/15 to-teal-400/25 blur-xl"
            aria-hidden="true"
          />

          {/* Outer rotating orbital ring with nodes */}
          <div
            className="animate-spin-slow absolute inset-0 rounded-full border border-slate-700/70"
            aria-hidden="true"
          >
            {ORBIT_NODES.map((node) => (
              <span
                key={node.angle}
                className="absolute top-1/2 left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2"
                style={{
                  transform: `rotate(${node.angle}deg) translateY(-88px)`,
                }}
              >
                <span className={`block h-2.5 w-2.5 rounded-full ${node.color}`} />
              </span>
            ))}
          </div>

          {/* Middle counter-rotating dashed ring */}
          <div
            className="animate-spin-reverse absolute inset-5 rounded-full border border-dashed border-teal-400/45"
            aria-hidden="true"
          />

          {/* Inner glowing core */}
          <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl border border-white/15 bg-slate-900/80 shadow-[0_0_40px_rgba(99,91,255,0.28)] backdrop-blur-md">
            <FlaskConical className="h-10 w-10 text-teal-300" strokeWidth={1.75} />
            <Sparkles className="absolute -top-2 -right-2 h-5 w-5 animate-pulse text-violet-400" />
          </div>
        </div>

        {/* Status Pill */}
        <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-teal-400/30 bg-teal-500/10 px-4 py-1.5 text-xs font-medium tracking-wider text-teal-300 uppercase backdrop-blur-sm">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-400" />
          </span>
          Active Research Mode
        </div>

        {/* Main Title */}
        <h1 className="animate-gradient-text bg-gradient-to-r from-white via-teal-200 to-violet-300 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl md:text-6xl">
          Pravin&apos;s Research Lab
        </h1>

        {/* Building Message */}
        <p className="mt-5 max-w-xl text-lg font-medium text-slate-200 sm:text-xl">
          The Research Lab is currently being built{dots}
        </p>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-400 sm:text-base">
          All distractions have been cleared to focus on core model architecture,
          training experiments, and foundational research.
        </p>

        {/* Animated Progress & Live Status Card */}
        <div className="mt-9 w-full max-w-md rounded-2xl border border-slate-800/90 bg-slate-900/65 p-5 shadow-2xl backdrop-blur-md">
          <div className="mb-3 flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <Cpu className="h-3.5 w-3.5 text-violet-400" />
              LAB_STATUS
            </span>
            <span className="text-teal-300">IN_PROGRESS</span>
          </div>

          {/* Shimmering Progress Track */}
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-violet-500 via-sky-400 to-teal-400" />
            <div className="animate-shimmer absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/50 to-transparent" />
          </div>

          {/* Cycling Status Line */}
          <div className="mt-3.5 flex items-center gap-2 font-mono text-xs text-slate-300">
            <Atom className="h-3.5 w-3.5 shrink-0 animate-spin-slow text-teal-400" />
            <span className="truncate">{BUILD_STAGES[stageIndex]}</span>
          </div>
        </div>

        {/* Minimal GitHub Link */}
        <div className="mt-8">
          <a
            href="https://github.com/pravincoder/Tiny-Research-lab"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-teal-400/40 hover:bg-slate-800/80 hover:text-white"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4 fill-current text-slate-400"
            >
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
            </svg>
            Follow Research on GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
