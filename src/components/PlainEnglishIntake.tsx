"use client";

import { useState } from "react";
import { AlertTriangle, Check, Loader2, Sparkles, Wand2, X } from "lucide-react";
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

const PRESET_PROMPTS = [
  {
    title: "Support Bot + Ticket Tagger",
    text: "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.",
  },
  {
    title: "RAG Search + Nightly Summaries",
    text: "We use Claude Opus for a customer RAG Q&A assistant (~80k queries/month with shared doc context) plus a batch job summarising 30k call transcripts every night.",
  },
  {
    title: "Coding Agent Heavy",
    text: "Our dev tool runs 25k multi-step coding agent sessions a month on Claude Opus with large repo context, plus 150k fast PR title classifications on GPT-6.2 Sol.",
  },
];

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
    <span className="ml-1.5 inline-flex items-center rounded-md border border-amber-400/30 bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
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
      className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-5 sm:p-6 shadow-xl shadow-black/30 backdrop-blur-sm space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2
            id="ai-intake-heading"
            className="flex items-center gap-2 text-base font-bold text-white"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-400/15 text-emerald-400">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            Quick Start: Describe Your Workload in Plain English
          </h2>
          <p className="text-xs text-slate-300">
            Don&apos;t know your exact token counts? Type your stack in plain
            English and review every inferred number before cost math runs.
          </p>
        </div>
      </div>

      {/* 1-click preset chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Try a preset:
        </span>
        {PRESET_PROMPTS.map((preset) => (
          <button
            key={preset.title}
            type="button"
            onClick={() => setDescription(preset.text)}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950/80 px-3 py-1 text-xs font-medium text-slate-200 transition hover:border-emerald-400/60 hover:text-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          >
            <Wand2 className="h-3 w-3 text-emerald-400" aria-hidden="true" />
            {preset.title}
          </button>
        ))}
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
            placeholder={PRESET_PROMPTS[0].text}
            className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 transition focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
          />
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              AI is used <strong className="text-slate-200">only</strong> for
              extraction—every dollar calculation is 100% deterministic.
            </span>
            <span className="font-mono-num text-slate-400">
              {description.length} / {INTAKE_MAX_INPUT_CHARS}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={loading || description.trim().length < 5}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-45 focus:outline-none focus:ring-2 focus:ring-emerald-300"
          >
            {loading ? (
              <>
                <Loader2
                  className="h-3.5 w-3.5 animate-spin"
                  aria-hidden="true"
                />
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
          className="flex items-start gap-2.5 rounded-xl border border-amber-400/40 bg-amber-950/40 p-3.5 text-xs text-amber-100"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-semibold text-amber-200">{errorMsg}</p>
            <p className="text-amber-200/80">
              You can edit or enter your workload lines directly in the manual
              form below.
            </p>
          </div>
        </div>
      )}

      {/* Review & Edit Extracted Fields BEFORE Cost Calculation */}
      {draftLines && (
        <div className="rounded-xl border border-amber-400/40 bg-slate-950/90 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">
                Review Extracted Fields Before Calculating
              </h3>
              <p className="text-xs text-slate-300">
                Fields marked{" "}
                <span className="rounded border border-amber-400/30 bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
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
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-3">
            {draftLines.map((line) => (
              <div
                key={line.id}
                className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 space-y-3"
              >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300">
                      Label
                    </label>
                    <input
                      type="text"
                      value={line.label}
                      onChange={(e) =>
                        updateDraftLine(line.id, { label: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300">
                      Model
                      <InferredBadge line={line} field="modelId" />
                    </label>
                    <select
                      value={line.modelId}
                      onChange={(e) =>
                        updateDraftLine(line.id, { modelId: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-400 focus:outline-none"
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
                    <label className="block text-[11px] font-semibold text-slate-300">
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
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-400 focus:outline-none"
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
                    <label className="block text-[11px] font-semibold text-slate-300">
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
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-400 focus:outline-none"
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
                    <label className="block text-[11px] font-semibold text-slate-300">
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
                      className="font-mono-num mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300">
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
                      className="font-mono-num mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300">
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
                      className="font-mono-num mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300">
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
                              Math.max(
                                0,
                                Math.min(100, Number(e.target.value) || 0)
                              ) / 100,
                          })
                        }
                        className="font-mono-num mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300">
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
                              Math.max(
                                0,
                                Math.min(100, Number(e.target.value) || 0)
                              ) / 100,
                          })
                        }
                        className="font-mono-num mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-400 focus:outline-none"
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
              className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Confirm &amp; Calculate Cost
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
