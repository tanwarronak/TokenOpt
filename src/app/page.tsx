"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Calculator, LockOpen, ShieldCheck, Zap } from "lucide-react";
import { CostBreakdown } from "@/components/CostBreakdown";
import { LandingFaqAndProof } from "@/components/LandingFaqAndProof";
import { LeadCaptureCard } from "@/components/LeadCaptureCard";
import { PlainEnglishIntake } from "@/components/PlainEnglishIntake";
import { WorkloadForm } from "@/components/WorkloadForm";
import {
  WorkloadLineInput,
  calculatePortfolioCost,
} from "@/lib/cost-engine";
import { getModelById } from "@/lib/models";

const STORAGE_KEY = "tokenopt_workload_lines_v1";

const DEFAULT_WORKLOAD: WorkloadLineInput[] = [
  {
    id: "example-support-bot",
    label: "Support Chat Bot",
    modelId: "openai-gpt-6.2-sol",
    requestsPerMonth: 40_000,
    avgInputTokens: 2_500,
    avgOutputTokens: 450,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.6,
    batchableShare: 0.1,
  },
  {
    id: "example-ticket-tagger",
    label: "Nightly Ticket Tagger",
    modelId: "anthropic-claude-opus-5.5",
    requestsPerMonth: 200_000,
    avgInputTokens: 1_200,
    avgOutputTokens: 150,
    taskType: "classification",
    qualityRequirement: "cheapest_that_works",
    repeatedPrefixShare: 0.5,
    batchableShare: 0.9,
  },
];

function isValidStoredLines(data: unknown): data is WorkloadLineInput[] {
  if (!Array.isArray(data) || data.length === 0) return false;
  return data.every(
    (item) =>
      typeof item === "object" &&
      item !== null &&
      typeof item.id === "string" &&
      typeof item.modelId === "string" &&
      getModelById(item.modelId) !== undefined &&
      typeof item.requestsPerMonth === "number"
  );
}

export default function HomePage() {
  const [lines, setLines] = useState<WorkloadLineInput[]>(DEFAULT_WORKLOAD);
  const [hydrated, setHydrated] = useState(false);
  const manualSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isValidStoredLines(parsed)) {
          setLines(parsed);
        }
      }
    } catch {
      // Ignore storage errors and keep default workload
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Ignore storage quota errors
    }
  }, [lines, hydrated]);

  const portfolioResult = useMemo(
    () => calculatePortfolioCost(lines),
    [lines]
  );

  const handleResetExample = () => {
    setLines(DEFAULT_WORKLOAD);
  };

  const handleFallbackToManual = () => {
    manualSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="min-h-screen">
      {/* Sticky Top Navbar */}
      <nav
        aria-label="Primary"
        className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070b14]/85 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-400 text-slate-950 font-black text-sm shadow-md shadow-emerald-500/20">
              T
            </span>
            <span className="text-base font-extrabold tracking-tight text-white">
              TokenOpt
            </span>
            <span className="hidden sm:inline-flex items-center rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
              by Meterline
            </span>
          </div>

          <div className="flex items-center gap-5 text-xs font-semibold text-slate-300">
            <a href="#calculator" className="hover:text-emerald-300 transition">
              Calculator
            </a>
            <a href="#methodology" className="hover:text-emerald-300 transition">
              How Math Works
            </a>
            <a href="#faq" className="hover:text-emerald-300 transition">
              FAQ
            </a>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14 space-y-10">
        {/* Hero */}
        <header className="space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            Free LLM Cost Audit • Powered by Meterline
          </div>
          <h1 className="max-w-3xl text-3xl font-black tracking-tight text-white sm:text-5xl sm:leading-[1.1]">
            Stop Overpaying for{" "}
            <span className="bg-gradient-to-r from-emerald-300 via-teal-300 to-sky-300 bg-clip-text text-transparent">
              Frontier LLM APIs.
            </span>
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Audit your LLM spend across 6 providers in 60 seconds. Get
            deterministic downgrade, caching, batch, and routing savings—no
            login required.
          </p>

          {/* 3-Chip Trust Strip */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/90 px-3 py-1.5 font-medium">
              <Calculator
                className="h-3.5 w-3.5 text-emerald-400"
                aria-hidden="true"
              />
              6 Providers • 18 Current Models
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/90 px-3 py-1.5 font-medium">
              <ShieldCheck
                className="h-3.5 w-3.5 text-teal-400"
                aria-hidden="true"
              />
              Zero Double-Counting Math
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/90 px-3 py-1.5 font-medium">
              <LockOpen
                className="h-3.5 w-3.5 text-sky-400"
                aria-hidden="true"
              />
              No Login Required
            </span>
          </div>
        </header>

        <PlainEnglishIntake
          onApplyLines={(extracted) => setLines(extracted)}
          onFallbackToManual={handleFallbackToManual}
        />

        <div ref={manualSectionRef}>
          <WorkloadForm
            lines={lines}
            onChange={setLines}
            onResetExample={handleResetExample}
          />
        </div>

        <CostBreakdown result={portfolioResult} />

        <LeadCaptureCard lines={lines} result={portfolioResult} />

        <LandingFaqAndProof />
      </main>
    </div>
  );
}
