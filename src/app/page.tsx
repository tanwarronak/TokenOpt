"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
    manualSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14 space-y-10">
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          Free LLM Cost Audit • Powered by Meterline
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
          Stop Overpaying for Frontier LLM APIs.
        </h1>
        <p className="max-w-2xl text-base text-slate-600 sm:text-lg">
          Enter your monthly LLM workloads below. TokenOpt deterministically
          calculates today&apos;s spend and defensible savings across model
          downgrades, prompt caching, batch pricing, and smart routing—no login
          required.
        </p>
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
  );
}
