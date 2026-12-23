"use client";

import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Info,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import {
  LEVER_ORDER_EXPLANATION,
  PortfolioCostResult,
} from "@/lib/cost-engine";

interface CostBreakdownProps {
  result: PortfolioCostResult;
}

function formatUsd(amount: number): string {
  if (amount >= 1000) {
    return `$${amount.toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })}`;
  }
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function CostBreakdown({ result }: CostBreakdownProps) {
  const hasSpend = result.currentMonthlyCost > 0;
  const savingsPct = hasSpend
    ? Math.round((result.totalMonthlySavings / result.currentMonthlyCost) * 100)
    : 0;
  const selfServePct = hasSpend
    ? Math.round(
        (result.selfServeMonthlySavings / result.currentMonthlyCost) * 100
      )
    : 0;

  const leverRows = [
    {
      label: "Model Downgrade",
      amount: result.levers.downgrade,
      barColor: "bg-emerald-400",
      dotColor: "bg-emerald-400",
    },
    {
      label: "Prompt Caching",
      amount: result.levers.caching,
      barColor: "bg-teal-400",
      dotColor: "bg-teal-400",
    },
    {
      label: "Batch Pricing (24h)",
      amount: result.levers.batch,
      barColor: "bg-sky-400",
      dotColor: "bg-sky-400",
    },
    {
      label: "Smart Routing",
      amount: result.levers.routing,
      barColor: "bg-indigo-400",
      dotColor: "bg-indigo-400",
    },
    {
      label: "Meterline Committed Capacity (20%)",
      amount: result.levers.committedCapacity,
      barColor: "bg-amber-400",
      dotColor: "bg-amber-400",
    },
  ];

  const maxLever = Math.max(1, ...leverRows.map((row) => row.amount));
  const totalSavingsBase = Math.max(1e-9, result.totalMonthlySavings);

  return (
    <section aria-labelledby="results-heading" className="space-y-6">
      <div>
        <h2
          id="results-heading"
          className="flex items-center gap-2 text-xl font-bold text-white"
        >
          <TrendingDown
            className="h-5 w-5 text-emerald-400"
            aria-hidden="true"
          />
          2. Your Instant Cost Breakdown
        </h2>
        <p className="text-sm text-slate-400">
          Deterministic waterfall across published provider pricing. Levers
          never double-count.
        </p>
      </div>

      {/* Screenshot-worthy Hero Savings Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-500/35 bg-gradient-to-br from-slate-900 via-[#0b1324] to-emerald-950/60 p-6 sm:p-8 shadow-2xl shadow-black/40">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              Potential Annual Savings
            </p>
            <p className="font-mono-num text-4xl font-black tracking-tight text-white sm:text-6xl">
              {formatUsd(result.totalAnnualSavings)}
              <span className="text-lg font-semibold text-emerald-400 sm:text-2xl">
                /yr
              </span>
            </p>
            <p className="font-mono-num text-xs text-slate-300 sm:text-sm">
              {formatUsd(result.totalMonthlySavings)}/mo total saved •{" "}
              {formatUsd(result.selfServeAnnualSavings)}/yr self-serve
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-2">
            <span className="font-mono-num inline-flex items-center rounded-full border border-emerald-400/40 bg-emerald-400/15 px-3.5 py-1 text-sm font-bold text-emerald-300">
              {savingsPct}% Cost Reduction
            </span>
            <div className="font-mono-num inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-2 text-xs text-slate-200">
              <span className="text-slate-400 line-through">
                {formatUsd(result.currentMonthlyCost)}/mo
              </span>
              <ArrowRight
                className="h-3.5 w-3.5 text-emerald-400"
                aria-hidden="true"
              />
              <span className="font-bold text-emerald-300">
                {formatUsd(result.optimisedWithMeterlineCost)}/mo
              </span>
            </div>
          </div>
        </div>

        {/* 3-Metric Strip */}
        <div className="mt-6 grid gap-3 border-t border-slate-800/90 pt-5 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Today&apos;s Spend
            </p>
            <p className="font-mono-num mt-1 text-2xl font-extrabold text-white">
              {formatUsd(result.currentMonthlyCost)}
              <span className="text-xs font-normal text-slate-400">/mo</span>
            </p>
            <p className="font-mono-num mt-0.5 text-[11px] text-slate-400">
              {formatUsd(result.currentMonthlyCost * 12)}/year at list rates
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
              Self-Serve Optimised
            </p>
            <p className="font-mono-num mt-1 text-2xl font-extrabold text-white">
              {formatUsd(result.optimisedSelfServeCost)}
              <span className="text-xs font-normal text-slate-400">/mo</span>
            </p>
            <p className="font-mono-num mt-0.5 text-[11px] text-slate-400">
              {selfServePct}% off via downgrade, cache, batch &amp; routing
            </p>
          </div>

          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              With Meterline (20% Off)
            </p>
            <p className="font-mono-num mt-1 text-2xl font-extrabold text-emerald-300">
              {formatUsd(result.optimisedWithMeterlineCost)}
              <span className="text-xs font-normal text-emerald-400/80">
                /mo
              </span>
            </p>
            <p className="font-mono-num mt-0.5 text-[11px] text-emerald-200/80">
              Adds {formatUsd(result.levers.committedCapacity)}/mo committed
              discount
            </p>
          </div>
        </div>
      </div>

      {/* Honest Threshold Callout */}
      {hasSpend && result.totalMonthlySavings >= 1000 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-400/40 bg-amber-950/30 p-4">
          <div className="flex items-start gap-3">
            <Sparkles
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-400"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-bold text-amber-200">
                High-savings workload detected (
                {formatUsd(result.totalMonthlySavings)}/mo)
              </p>
              <p className="text-xs text-amber-100/85">
                Meterline&apos;s routing gateway and committed-use capacity add{" "}
                <strong className="font-mono-num text-amber-200">
                  {formatUsd(result.levers.committedCapacity)}/mo
                </strong>{" "}
                on top of your self-serve optimisations. Save your report below
                to request a 15-minute capacity walkthrough.
              </p>
            </div>
          </div>
        </div>
      )}

      {hasSpend && result.totalMonthlySavings < 50 && (
        <div className="flex items-start gap-3 rounded-2xl border border-slate-700 bg-slate-900/90 p-4">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-bold text-white">
              Your setup is already lean
            </p>
            <p className="text-xs text-slate-300">
              Potential savings are under $50/month. Rather than inventing
              savings, we recommend keeping your current stack and signing up
              below for price-drop alerts.
            </p>
          </div>
        </div>
      )}

      {/* Lever Contribution Waterfall Chart */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6 shadow-lg shadow-black/25">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-bold text-white">
            <TrendingDown
              className="h-4 w-4 text-emerald-400"
              aria-hidden="true"
            />
            Monthly Savings by Lever
          </h3>
          <span className="text-xs text-slate-400">
            Applied sequentially so levers never overlap
          </span>
        </div>

        <div className="space-y-3.5">
          {leverRows.map((row) => {
            const widthPct =
              row.amount > 0 ? Math.max(2, (row.amount / maxLever) * 100) : 0;
            const sharePct =
              result.totalMonthlySavings > 0
                ? Math.round((row.amount / totalSavingsBase) * 100)
                : 0;
            return (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-medium text-slate-200">
                    <span
                      className={`h-2 w-2 rounded-full ${row.dotColor}`}
                      aria-hidden="true"
                    />
                    {row.label}
                  </span>
                  <span className="font-mono-num font-bold text-white">
                    {formatUsd(row.amount)}/mo{" "}
                    <span className="font-normal text-slate-400">
                      ({sharePct}%)
                    </span>
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-950">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${row.barColor}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Per-Line Recommendations */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white">
          Per-Workload Recommendations
        </h3>
        {result.lines.map((line) => (
          <div
            key={line.lineId}
            className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg shadow-black/25 space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3.5">
              <div className="space-y-1">
                <h4 className="text-base font-bold text-white">
                  {line.label || "Untitled Workload"}
                </h4>
                <p className="flex flex-wrap items-center gap-1.5 text-sm text-slate-300">
                  <span className="font-medium text-slate-200">
                    {line.currentModel.name}
                  </span>
                  <span className="font-mono-num text-xs text-slate-400">
                    ({formatUsd(line.currentMonthlyCost)}/mo)
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span className="font-bold text-emerald-300">
                    {line.targetModel.name}
                  </span>
                  <span className="font-mono-num text-xs text-slate-400">
                    ({formatUsd(line.optimisedWithMeterlineCost)}/mo w/
                    Meterline)
                  </span>
                </p>
              </div>
              <span className="font-mono-num inline-flex items-center rounded-full border border-emerald-400/30 bg-emerald-400/15 px-3 py-1 text-xs font-bold text-emerald-300">
                Save {formatUsd(line.levers.totalWithMeterline)}/mo
              </span>
            </div>

            <p className="text-sm font-medium text-slate-100">
              {line.recommendationReason}
            </p>

            {/* Compact Lever Pills */}
            <div className="flex flex-wrap gap-2 text-[11px] font-mono-num">
              <span className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-slate-300">
                Downgrade:{" "}
                <strong className="text-emerald-300">
                  {formatUsd(line.levers.downgrade)}
                </strong>
              </span>
              <span className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-slate-300">
                Cache:{" "}
                <strong className="text-teal-300">
                  {formatUsd(line.levers.caching)}
                </strong>
              </span>
              <span className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-slate-300">
                Batch:{" "}
                <strong className="text-sky-300">
                  {formatUsd(line.levers.batch)}
                </strong>
              </span>
              <span className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-slate-300">
                Route:{" "}
                <strong className="text-indigo-300">
                  {formatUsd(line.levers.routing)}
                </strong>
              </span>
            </div>

            <div className="grid gap-2 text-xs text-slate-300 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
                <span className="font-semibold text-teal-300">Caching: </span>
                {line.cachingNote}
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
                <span className="font-semibold text-sky-300">Batching: </span>
                {line.batchNote}
              </div>
            </div>

            {/* Top 3 Model Comparison */}
            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Top 3 Qualifying Model Options
              </p>
              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/90 text-slate-400">
                    <tr className="border-b border-slate-800">
                      <th className="py-2.5 pl-3 pr-3 font-semibold">Model</th>
                      <th className="py-2.5 pr-3 font-semibold">Task Tier</th>
                      <th className="py-2.5 pr-3 font-semibold">
                        Base Cost/mo
                      </th>
                      <th className="py-2.5 pr-3 font-semibold">Trade-off</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {line.topOptions.map((opt, idx) => (
                      <tr
                        key={opt.model.id}
                        className={
                          opt.isRecommended ? "bg-emerald-500/10" : "bg-slate-900/40"
                        }
                      >
                        <td className="py-2.5 pl-3 pr-3 font-semibold text-white">
                          <span className="font-mono-num mr-2 text-[10px] text-slate-400">
                            #{idx + 1}
                          </span>
                          {opt.model.name}
                          {opt.isRecommended && (
                            <span className="ml-1.5 rounded-md border border-emerald-400/30 bg-emerald-400/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                              Recommended
                            </span>
                          )}
                          {opt.isCurrent && (
                            <span className="ml-1.5 rounded-md border border-slate-600 bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-200">
                              Current
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 pr-3 capitalize text-slate-300">
                          {opt.qualityTier}
                        </td>
                        <td className="font-mono-num py-2.5 pr-3 font-bold text-white">
                          {formatUsd(opt.monthlyCost)}
                        </td>
                        <td className="py-2.5 pr-3 text-slate-300">
                          {opt.model.tradeoffNote}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Collapsible Anti-double-counting waterfall explanation */}
      <details
        id="methodology"
        className="group rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-bold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded">
          <span className="flex items-center gap-2">
            <Info className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            How We Prevent Double-Counting (5-Step Waterfall Order)
          </span>
          <ChevronDown
            className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <ol className="mt-3 space-y-2 border-t border-slate-800 pt-3 text-xs leading-relaxed text-slate-300">
          {LEVER_ORDER_EXPLANATION.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </details>
    </section>
  );
}
