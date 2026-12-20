"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";
import {
  QUALITY_REQUIREMENT_LABELS,
  QualityRequirement,
  WorkloadLineInput,
} from "@/lib/cost-engine";
import {
  ExtractedWorkloadLine,
  INTAKE_MAX_INPUT_CHARS,
  InferredFieldKey,
} from "@/lib/intake-schema";
import {
  MODEL_CATALOG,
  PROVIDER_LABELS,
  ProviderId,
  TASK_TYPE_LABELS,
  TaskType,
} from "@/lib/models";

interface PlainEnglishIntakeProps {
  onApplyLines: (lines: WorkloadLineInput[]) => void;
  onFallbackToManual: () => void;
}

const EXAMPLE_PROMPT =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

const PROVIDER_ORDER: ProviderId[] = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq",
];

function InferredBadge({
  line,
  field,
}: {
  line: ExtractedWorkloadLine;
  field: InferredFieldKey;
}) {
  if (!line.inferredFields.includes(field)) return null;
  return (
    <span className="ml-1.5 inline-flex items-center rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
      Inferred
    </span>
  );
}

export function PlainEnglishIntake({
  onApplyLines,
  onFallbackToManual,
}: PlainEnglishIntakeProps) {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [draftLines, setDraftLines] = useState<ExtractedWorkloadLine[] | null>(
    null
  );

  const handleExtract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = (await res.json()) as {
        lines?: ExtractedWorkloadLine[];
        error?: string;
        fallback?: boolean;
      };

      if (!res.ok || !data.lines) {
        setErrorMsg(
          data.error ||
            "Could not extract workload automatically. Please use the manual form below."
        );
        if (data.fallback) {
          onFallbackToManual();
        }
        return;
      }

      setDraftLines(data.lines);
    } catch {
      setErrorMsg(
        "Network error reaching AI intake. Please fill in your workload using the manual form below."
      );
      onFallbackToManual();
    } finally {
      setLoading(false);
    }
  };

  const updateDraftLine = (
    id: string,
    patch: Partial<ExtractedWorkloadLine>
  ) => {
    if (!draftLines) return;
    setDraftLines(
      draftLines.map((line) => (line.id === id ? { ...line, ...patch } : line))
    );
  };

  const handleConfirm = () => {
    if (!draftLines) return;
    const cleanLines: WorkloadLineInput[] = draftLines.map(
      ({ inferredFields: _unused, ...rest }) => {
        void _unused;
        return rest;
      }
    );
    onApplyLines(cleanLines);
    setDraftLines(null);
  };

  return (
    <section
      aria-labelledby="ai-intake-heading"
      className="rounded-xl border border-emerald-200 bg-white p-5 shadow-sm space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2
            id="ai-intake-heading"
            className="flex items-center gap-2 text-base font-bold text-slate-900"
          >
            <Sparkles className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            Quick Start: Describe Your Workload in Plain English
          </h2>
          <p className="text-xs text-slate-600">
            Don&apos;t know your exact token counts? Describe your stack and
            we&apos;ll extract the fields for you to review before calculating.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDescription(EXAMPLE_PROMPT)}
          className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          Try Example
        </button>
      </div>

      <form onSubmit={handleExtract} className="space-y-3">
        <div>
          <label htmlFor="plain-english-input" className="sr-only">
            Describe your LLM workload in plain English
          </label>
          <textarea
            id="plain-english-input"
            rows={3}
            maxLength={INTAKE_MAX_INPUT_CHARS}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={EXAMPLE_PROMPT}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
          <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
            <span>
              AI is only used for extraction—all cost math is deterministic.
            </span>
            <span>
              {description.length} / {INTAKE_MAX_INPUT_CHARS}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={loading || description.trim().length < 5}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Extracting Fields...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Extract Workload Fields
              </>
            )}
          </button>
        </div>
      </form>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-semibold">{errorMsg}</p>
            <p className="text-amber-800">
              You can edit or enter your workload lines directly in the manual
              form below.
            </p>
          </div>
        </div>
      )}

      {/* Review & Edit Extracted Fields BEFORE Cost Calculation */}
      {draftLines && (
        <div className="rounded-xl border border-amber-300 bg-amber-50/40 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Review Extracted Fields Before Calculating
              </h3>
              <p className="text-xs text-slate-600">
                Fields marked{" "}
                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                  Inferred
                </span>{" "}
                were estimated from your description. Edit anything before
                applying.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDraftLines(null)}
              aria-label="Discard extracted fields"
              className="rounded-md p-1 text-slate-500 hover:bg-slate-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-3">
            {draftLines.map((line) => (
              <div
                key={line.id}
                className="rounded-lg border border-slate-200 bg-white p-3 space-y-3"
              >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700">
                      Label
                    </label>
                    <input
                      type="text"
                      value={line.label}
                      onChange={(e) =>
                        updateDraftLine(line.id, { label: e.target.value })
                      }
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700">
                      Model
                      <InferredBadge line={line} field="modelId" />
                    </label>
                    <select
                      value={line.modelId}
                      onChange={(e) =>
                        updateDraftLine(line.id, { modelId: e.target.value })
                      }
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                    >
                      {PROVIDER_ORDER.map((provider) => (
                        <optgroup
                          key={provider}
                          label={PROVIDER_LABELS[provider]}
                        >
                          {MODEL_CATALOG.filter(
                            (m) => m.provider === provider
                          ).map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700">
                      Task Type
                      <InferredBadge line={line} field="taskType" />
                    </label>
                    <select
                      value={line.taskType}
                      onChange={(e) =>
                        updateDraftLine(line.id, {
                          taskType: e.target.value as TaskType,
                        })
                      }
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                    >
                      {(Object.keys(TASK_TYPE_LABELS) as TaskType[]).map(
                        (t) => (
                          <option key={t} value={t}>
                            {TASK_TYPE_LABELS[t]}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700">
                      Quality Requirement
                      <InferredBadge line={line} field="qualityRequirement" />
                    </label>
                    <select
                      value={line.qualityRequirement}
                      onChange={(e) =>
                        updateDraftLine(line.id, {
                          qualityRequirement: e.target
                            .value as QualityRequirement,
                        })
                      }
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                    >
                      {(
                        Object.keys(
                          QUALITY_REQUIREMENT_LABELS
                        ) as QualityRequirement[]
                      ).map((q) => (
                        <option key={q} value={q}>
                          {QUALITY_REQUIREMENT_LABELS[q]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700">
                      Requests / Mo
                      <InferredBadge line={line} field="requestsPerMonth" />
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={line.requestsPerMonth}
                      onChange={(e) =>
                        updateDraftLine(line.id, {
                          requestsPerMonth: Math.max(
                            0,
                            Number(e.target.value) || 0
                          ),
                        })
                      }
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700">
                      Avg Input Tokens
                      <InferredBadge line={line} field="avgInputTokens" />
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={line.avgInputTokens}
                      onChange={(e) =>
                        updateDraftLine(line.id, {
                          avgInputTokens: Math.max(
                            1,
                            Number(e.target.value) || 1
                          ),
                        })
                      }
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700">
                      Avg Output Tokens
                      <InferredBadge line={line} field="avgOutputTokens" />
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={line.avgOutputTokens}
                      onChange={(e) =>
                        updateDraftLine(line.id, {
                          avgOutputTokens: Math.max(
                            0,
                            Number(e.target.value) || 0
                          ),
                        })
                      }
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700">
                        Prefix %
                        <InferredBadge
                          line={line}
                          field="repeatedPrefixShare"
                        />
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={Math.round(line.repeatedPrefixShare * 100)}
                        onChange={(e) =>
                          updateDraftLine(line.id, {
                            repeatedPrefixShare:
                              Math.max(0, Math.min(100, Number(e.target.value) || 0)) /
                              100,
                          })
                        }
                        className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700">
                        Batch %
                        <InferredBadge line={line} field="batchableShare" />
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={Math.round(line.batchableShare * 100)}
                        onChange={(e) =>
                          updateDraftLine(line.id, {
                            batchableShare:
                              Math.max(0, Math.min(100, Number(e.target.value) || 0)) /
                              100,
                          })
                        }
                        className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setDraftLines(null)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Confirm & Calculate Cost
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

