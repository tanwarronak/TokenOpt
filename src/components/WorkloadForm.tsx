"use client";

import { Layers, Plus, RotateCcw, Trash2 } from "lucide-react";
import {
  QUALITY_REQUIREMENT_LABELS,
  QualityRequirement,
  WorkloadLineInput,
} from "@/lib/cost-engine";
import {
  MODEL_CATALOG,
  PROVIDER_LABELS,
  ProviderId,
  TASK_TYPE_LABELS,
  TaskType,
  getModelById,
} from "@/lib/models";

interface WorkloadFormProps {
  lines: WorkloadLineInput[];
  onChange: (lines: WorkloadLineInput[]) => void;
  onResetExample: () => void;
}

const PROVIDER_ORDER: ProviderId[] = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq",
];

const PROVIDER_DOT_COLORS: Record<ProviderId, string> = {
  openai: "bg-emerald-400",
  anthropic: "bg-amber-400",
  google: "bg-sky-400",
  mistral: "bg-orange-400",
  deepseek: "bg-indigo-400",
  groq: "bg-rose-400",
};

const QUALITY_OPTIONS: Array<{
  value: QualityRequirement;
  shortLabel: string;
}> = [
  { value: "must_stay_frontier", shortLabel: "Frontier" },
  { value: "good_enough", shortLabel: "Good enough" },
  { value: "cheapest_that_works", shortLabel: "Cheapest" },
];

function formatCompactTokens(total: number): string {
  if (total >= 1_000_000_000) return `${(total / 1_000_000_000).toFixed(1)}B`;
  if (total >= 1_000_000) return `${(total / 1_000_000).toFixed(1)}M`;
  if (total >= 1_000) return `${(total / 1_000).toFixed(0)}K`;
  return `${Math.round(total)}`;
}

export function createEmptyLine(index: number): WorkloadLineInput {
  return {
    id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    label: `Workload #${index}`,
    modelId: "openai-gpt-6.2-sol",
    requestsPerMonth: 25_000,
    avgInputTokens: 1_500,
    avgOutputTokens: 400,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.4,
    batchableShare: 0.1,
  };
}

export function WorkloadForm({
  lines,
  onChange,
  onResetExample,
}: WorkloadFormProps) {
  const updateLine = (id: string, patch: Partial<WorkloadLineInput>) => {
    onChange(
      lines.map((line) => (line.id === id ? { ...line, ...patch } : line))
    );
  };

  const addLine = () => {
    onChange([...lines, createEmptyLine(lines.length + 1)]);
  };

  const removeLine = (id: string) => {
    if (lines.length <= 1) return;
    onChange(lines.filter((line) => line.id !== id));
  };

  return (
    <section
      id="calculator"
      aria-labelledby="workload-heading"
      className="space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="workload-heading"
            className="flex items-center gap-2 text-xl font-bold text-white"
          >
            <Layers className="h-5 w-5 text-emerald-400" aria-hidden="true" />
            1. Your LLM Workloads
          </h2>
          <p className="text-sm text-slate-400">
            Add each feature or batch pipeline separately. Saved automatically
            in your browser.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetExample}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Example
          </button>
          <button
            type="button"
            onClick={addLine}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Workload Line
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {lines.map((line, index) => {
          const selectedModel = getModelById(line.modelId);
          const monthlyIn = line.requestsPerMonth * line.avgInputTokens;
          const monthlyOut = line.requestsPerMonth * line.avgOutputTokens;
          const dotColor = selectedModel
            ? PROVIDER_DOT_COLORS[selectedModel.provider]
            : "bg-slate-400";

          return (
            <div
              key={line.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg shadow-black/25 transition hover:border-slate-700"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono-num inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400/15 text-xs font-bold text-emerald-300">
                    {index + 1}
                  </span>
                  <label htmlFor={`label-${line.id}`} className="sr-only">
                    Workload name
                  </label>
                  <input
                    id={`label-${line.id}`}
                    type="text"
                    value={line.label}
                    onChange={(e) =>
                      updateLine(line.id, { label: e.target.value })
                    }
                    placeholder="e.g., Support Chat Bot"
                    className="rounded-lg border border-slate-700/80 bg-slate-950 px-3 py-1.5 text-sm font-semibold text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  />
                  {selectedModel && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-medium text-slate-300">
                      <span
                        className={`h-2 w-2 rounded-full ${dotColor}`}
                        aria-hidden="true"
                      />
                      {selectedModel.providerLabel}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono-num rounded-lg border border-slate-800 bg-slate-950/90 px-2.5 py-1 text-[11px] text-slate-300">
                    {formatCompactTokens(monthlyIn)} in •{" "}
                    {formatCompactTokens(monthlyOut)} out / mo
                  </span>
                  {lines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLine(line.id)}
                      aria-label={`Remove ${line.label || `workload ${index + 1}`}`}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {/* Model Selection */}
                <div className="sm:col-span-2 lg:col-span-1">
                  <label
                    htmlFor={`model-${line.id}`}
                    className="block text-xs font-semibold text-slate-300"
                  >
                    Current Model
                  </label>
                  <select
                    id={`model-${line.id}`}
                    value={line.modelId}
                    onChange={(e) =>
                      updateLine(line.id, { modelId: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  >
                    {PROVIDER_ORDER.map((provider) => (
                      <optgroup
                        key={provider}
                        label={PROVIDER_LABELS[provider]}
                      >
                        {MODEL_CATALOG.filter(
                          (m) => m.provider === provider
                        ).map((model) => (
                          <option key={model.id} value={model.id}>
                            {model.name} (${model.inputPer1M} / $
                            {model.outputPer1M} per 1M)
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  {selectedModel && (
                    <p className="font-mono-num mt-1 text-[11px] text-slate-400">
                      ${selectedModel.inputPer1M}/1M in • $
                      {selectedModel.outputPer1M}/1M out
                    </p>
                  )}
                </div>

                {/* Task Type */}
                <div>
                  <label
                    htmlFor={`task-${line.id}`}
                    className="block text-xs font-semibold text-slate-300"
                  >
                    Task Type
                  </label>
                  <select
                    id={`task-${line.id}`}
                    value={line.taskType}
                    onChange={(e) =>
                      updateLine(line.id, {
                        taskType: e.target.value as TaskType,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  >
                    {(Object.keys(TASK_TYPE_LABELS) as TaskType[]).map(
                      (task) => (
                        <option key={task} value={task}>
                          {TASK_TYPE_LABELS[task]}
                        </option>
                      )
                    )}
                  </select>
                </div>

                {/* Quality Requirement Segmented Pills */}
                <div>
                  <span
                    id={`quality-label-${line.id}`}
                    className="block text-xs font-semibold text-slate-300"
                  >
                    Quality Requirement
                  </span>
                  <div
                    role="radiogroup"
                    aria-labelledby={`quality-label-${line.id}`}
                    className="mt-1.5 grid grid-cols-3 gap-1 rounded-xl border border-slate-700 bg-slate-950 p-1"
                  >
                    {QUALITY_OPTIONS.map((opt) => {
                      const active = line.qualityRequirement === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          title={QUALITY_REQUIREMENT_LABELS[opt.value]}
                          onClick={() =>
                            updateLine(line.id, {
                              qualityRequirement: opt.value,
                            })
                          }
                          className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                            active
                              ? "bg-emerald-400 text-slate-950 shadow-sm"
                              : "text-slate-300 hover:bg-slate-800 hover:text-white"
                          }`}
                        >
                          {opt.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Requests per Month */}
                <div>
                  <label
                    htmlFor={`reqs-${line.id}`}
                    className="block text-xs font-semibold text-slate-300"
                  >
                    Requests / Month
                  </label>
                  <input
                    id={`reqs-${line.id}`}
                    type="number"
                    min={0}
                    step={1000}
                    value={line.requestsPerMonth}
                    onChange={(e) =>
                      updateLine(line.id, {
                        requestsPerMonth: Math.max(
                          0,
                          Number(e.target.value) || 0
                        ),
                      })
                    }
                    className="font-mono-num mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  />
                </div>

                {/* Avg Input Tokens */}
                <div>
                  <label
                    htmlFor={`in-tokens-${line.id}`}
                    className="block text-xs font-semibold text-slate-300"
                  >
                    Avg Input Tokens / Req
                  </label>
                  <input
                    id={`in-tokens-${line.id}`}
                    type="number"
                    min={0}
                    step={100}
                    value={line.avgInputTokens}
                    onChange={(e) =>
                      updateLine(line.id, {
                        avgInputTokens: Math.max(
                          0,
                          Number(e.target.value) || 0
                        ),
                      })
                    }
                    className="font-mono-num mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  />
                </div>

                {/* Avg Output Tokens */}
                <div>
                  <label
                    htmlFor={`out-tokens-${line.id}`}
                    className="block text-xs font-semibold text-slate-300"
                  >
                    Avg Output Tokens / Req
                  </label>
                  <input
                    id={`out-tokens-${line.id}`}
                    type="number"
                    min={0}
                    step={50}
                    value={line.avgOutputTokens}
                    onChange={(e) =>
                      updateLine(line.id, {
                        avgOutputTokens: Math.max(
                          0,
                          Number(e.target.value) || 0
                        ),
                      })
                    }
                    className="font-mono-num mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  />
                </div>

                {/* Repeated Prefix Share */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 sm:col-span-1 lg:col-span-1">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`prefix-${line.id}`}
                      className="text-xs font-semibold text-slate-300"
                    >
                      Repeated Prefix
                    </label>
                    <span className="font-mono-num text-xs font-bold text-emerald-400">
                      {Math.round(line.repeatedPrefixShare * 100)}%
                    </span>
                  </div>
                  <input
                    id={`prefix-${line.id}`}
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(line.repeatedPrefixShare * 100)}
                    onChange={(e) =>
                      updateLine(line.id, {
                        repeatedPrefixShare: Number(e.target.value) / 100,
                      })
                    }
                    className="mt-2 w-full accent-emerald-400"
                  />
                  <p className="font-mono-num mt-1 text-[11px] text-slate-400">
                    ~
                    {Math.round(
                      line.avgInputTokens * line.repeatedPrefixShare
                    ).toLocaleString()}{" "}
                    prefix tokens/req
                  </p>
                </div>

                {/* Batchable Share */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 sm:col-span-1 lg:col-span-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`batch-${line.id}`}
                      className="text-xs font-semibold text-slate-300"
                    >
                      Traffic That Can Wait Up to 24h (Batch API)
                    </label>
                    <span className="font-mono-num text-xs font-bold text-sky-400">
                      {Math.round(line.batchableShare * 100)}%
                    </span>
                  </div>
                  <input
                    id={`batch-${line.id}`}
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(line.batchableShare * 100)}
                    onChange={(e) =>
                      updateLine(line.id, {
                        batchableShare: Number(e.target.value) / 100,
                      })
                    }
                    className="mt-2 w-full accent-sky-400"
                  />
                  <p className="mt-1 text-[11px] text-slate-400">
                    Async jobs, nightly evals, and bulk tagging qualify for
                    24-hour batch pricing.
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
