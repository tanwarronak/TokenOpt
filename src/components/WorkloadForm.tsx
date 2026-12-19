"use client";

import { Plus, RotateCcw, Trash2 } from "lucide-react";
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
    <section aria-labelledby="workload-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="workload-heading"
            className="text-xl font-bold text-slate-900"
          >
            1. Describe Your LLM Workloads
          </h2>
          <p className="text-sm text-slate-600">
            Add each feature or pipeline separately. Changes save automatically
            in your browser.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetExample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Load Example
          </button>
          <button
            type="button"
            onClick={addLine}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Workload Line
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {lines.map((line, index) => {
          const selectedModel = getModelById(line.modelId);
          return (
            <div
              key={line.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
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
                    className="rounded-md border border-slate-200 px-2.5 py-1 text-sm font-semibold text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  />
                </div>
                {lines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLine(line.id)}
                    aria-label={`Remove ${line.label || `workload ${index + 1}`}`}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {/* Model Selection */}
                <div className="sm:col-span-2 lg:col-span-1">
                  <label
                    htmlFor={`model-${line.id}`}
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Current Model
                  </label>
                  <select
                    id={`model-${line.id}`}
                    value={line.modelId}
                    onChange={(e) =>
                      updateLine(line.id, { modelId: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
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
                    <p className="mt-1 text-xs text-slate-500">
                      ${selectedModel.inputPer1M}/1M in • $
                      {selectedModel.outputPer1M}/1M out
                    </p>
                  )}
                </div>

                {/* Task Type */}
                <div>
                  <label
                    htmlFor={`task-${line.id}`}
                    className="block text-xs font-semibold text-slate-700"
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
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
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

                {/* Quality Requirement */}
                <div>
                  <label
                    htmlFor={`quality-${line.id}`}
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Quality Requirement
                  </label>
                  <select
                    id={`quality-${line.id}`}
                    value={line.qualityRequirement}
                    onChange={(e) =>
                      updateLine(line.id, {
                        qualityRequirement: e.target
                          .value as QualityRequirement,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  >
                    {(
                      Object.keys(
                        QUALITY_REQUIREMENT_LABELS
                      ) as QualityRequirement[]
                    ).map((req) => (
                      <option key={req} value={req}>
                        {QUALITY_REQUIREMENT_LABELS[req]}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Requests per Month */}
                <div>
                  <label
                    htmlFor={`reqs-${line.id}`}
                    className="block text-xs font-semibold text-slate-700"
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
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  />
                </div>

                {/* Avg Input Tokens */}
                <div>
                  <label
                    htmlFor={`in-tokens-${line.id}`}
                    className="block text-xs font-semibold text-slate-700"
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
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  />
                </div>

                {/* Avg Output Tokens */}
                <div>
                  <label
                    htmlFor={`out-tokens-${line.id}`}
                    className="block text-xs font-semibold text-slate-700"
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
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  />
                </div>

                {/* Repeated Prefix Share */}
                <div className="sm:col-span-1 lg:col-span-1">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`prefix-${line.id}`}
                      className="text-xs font-semibold text-slate-700"
                    >
                      Repeated Prefix (System Prompt)
                    </label>
                    <span className="text-xs font-bold text-emerald-700">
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
                    className="mt-2 w-full accent-emerald-600"
                  />
                  <p className="mt-0.5 text-xs text-slate-500">
                    ~
                    {Math.round(
                      line.avgInputTokens * line.repeatedPrefixShare
                    ).toLocaleString()}{" "}
                    prefix tokens/req
                  </p>
                </div>

                {/* Batchable Share */}
                <div className="sm:col-span-1 lg:col-span-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`batch-${line.id}`}
                      className="text-xs font-semibold text-slate-700"
                    >
                      Traffic That Can Wait Up to 24h (Batch)
                    </label>
                    <span className="text-xs font-bold text-emerald-700">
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
                    className="mt-2 w-full accent-emerald-600"
                  />
                  <p className="mt-0.5 text-xs text-slate-500">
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

