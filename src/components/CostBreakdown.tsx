"use client";

import { ArrowRight, CheckCircle2, Info, Sparkles, TrendingDown } from "lucide-react";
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
      color: "bg-emerald-600",
    },
    {
      label: "Prompt Caching",
      amount: result.levers.caching,
      color: "bg-teal-500",
    },
    {
      label: "Batch Pricing (24h)",
      amount: result.levers.batch,
      color: "bg-sky-500",
    },
    {
      label: "Smart Routing",
      amount: result.levers.routing,
      color: "bg-indigo-500",
    },
    {
      label: "Meterline Committed Capacity (20%)",
      amount: result.levers.committedCapacity,
      color: "bg-amber-500",
    },
  ];

  const maxLever = Math.max(
    1,
    ...leverRows.map((row) => row.amount)
  );

  return (
    <section aria-labelledby="results-heading" className="space-y-6">
      <div>
        <h2 id="results-heading" className="text-xl font-bold text-slate-900">
          2. Your Instant Cost Breakdown
        </h2>
        <p className="text-sm text-slate-600">
          Deterministic waterfall calculation across published provider rates.
          Levers never double-count.
        </p>
      </div>

      {/* Headline Metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Today&apos;s Monthly Spend
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {formatUsd(result.currentMonthlyCost)}
            <span className="text-sm font-normal text-slate-500">/mo</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {formatUsd(result.currentMonthlyCost * 12)}/year at current rates
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
            Optimised Monthly Spend
          </p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-950">
            {formatUsd(result.optimisedWithMeterlineCost)}
            <span className="text-sm font-normal text-emerald-700">/mo</span>
          </p>
          <p className="mt-1 text-xs text-emerald-800">
            {formatUsd(result.optimisedSelfServeCost)}/mo self-serve ({selfServePct}% off) • {savingsPct}% total reduction
          </p>
        </div>

        <div className="rounded-xl border border-slate-900 bg-slate-900 p-5 text-white shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-400">
            Potential Annual Savings
          </p>
          <p className="mt-2 text-3xl font-extrabold">
            {formatUsd(result.totalAnnualSavings)}
            <span className="text-sm font-normal text-slate-300">/yr</span>
          </p>
          <p className="mt-1 text-xs text-slate-300">
            {formatUsd(result.totalMonthlySavings)}/mo saved ({formatUsd(result.selfServeAnnualSavings)}/yr self-serve)
          </p>
        </div>
      </div>

      {/* Honest Threshold Callout */}
      {hasSpend && result.totalMonthlySavings >= 1000 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-300 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-amber-950">
                High-savings workload detected ({formatUsd(result.totalMonthlySavings)}/mo)
              </p>
              <p className="text-xs text-amber-900">
                Meterline&apos;s routing gateway and committed-use capacity add{" "}
                <strong>{formatUsd(result.levers.committedCapacity)}/mo</strong>{" "}
                on top of your engineering optimisations.
              </p>
            </div>
          </div>
        </div>
      )}

      {hasSpend && result.totalMonthlySavings < 50 && (
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-100 p-4">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <div>
            <p className="text-sm font-bold text-slate-900">
              Your setup is already lean
            </p>
            <p className="text-xs text-slate-600">
              Potential savings are under $50/month. Rather than inventing
              savings, we recommend keeping your current stack and watching
              for future provider price drops.
            </p>
          </div>
        </div>
      )}

      {/* Lever Contribution Chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <TrendingDown className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            Savings by Lever (Monthly)
          </h3>
          <span className="text-xs text-slate-500">
            Applied sequentially so levers never overlap
          </span>
        </div>
        <div className="space-y-3">
          {leverRows.map((row) => {
            const widthPct =
              row.amount > 0 ? Math.max(2, (row.amount / maxLever) * 100) : 0;
            return (
              <div key={row.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">{row.label}</span>
                  <span className="font-bold text-slate-900">
                    {formatUsd(row.amount)}/mo
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${row.color}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Per-Line Breakdown */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-900">
          Per-Workload Recommendations
        </h3>
        {result.lines.map((line) => (
          <div
            key={line.lineId}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  {line.label || "Untitled Workload"}
                </h4>
                <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-sm text-slate-700">
                  <span className="font-medium">{line.currentModel.name}</span>
                  <span className="text-slate-400">
                    ({formatUsd(line.currentMonthlyCost)}/mo)
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span className="font-semibold text-emerald-700">
                    {line.targetModel.name}
                  </span>
                  <span className="text-slate-500">
                    ({formatUsd(line.optimisedWithMeterlineCost)}/mo w/ Meterline)
                  </span>
                </p>
              </div>
              <div className="text-right">
                <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                  Save {formatUsd(line.levers.totalWithMeterline)}/mo
                </span>
              </div>
            </div>

            <p className="text-sm font-medium text-slate-800">
              {line.recommendationReason}
            </p>

            <div className="grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                <span className="font-semibold text-slate-700">Caching: </span>
                {line.cachingNote}
              </div>
              <div className="rounded-lg bg-slate-50 px-3 py-2">
                <span className="font-semibold text-slate-700">Batching: </span>
                {line.batchNote}
              </div>
            </div>

            {/* Top 3 Model Comparison */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Top 3 Qualifying Model Options
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3 font-semibold">Model</th>
                      <th className="py-2 pr-3 font-semibold">Task Tier</th>
                      <th className="py-2 pr-3 font-semibold">Base Cost/mo</th>
                      <th className="py-2 font-semibold">Trade-off</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {line.topOptions.map((opt) => (
                      <tr
                        key={opt.model.id}
                        className={opt.isRecommended ? "bg-emerald-50/50" : ""}
                      >
                        <td className="py-2 pr-3 font-semibold text-slate-900">
                          {opt.model.name}
                          {opt.isRecommended && (
                            <span className="ml-1.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                              Recommended
                            </span>
                          )}
                          {opt.isCurrent && (
                            <span className="ml-1.5 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                              Current
                            </span>
                          )}
                        </td>
                        <td className="py-2 pr-3 capitalize text-slate-700">
                          {opt.qualityTier}
                        </td>
                        <td className="py-2 pr-3 font-medium text-slate-900">
                          {formatUsd(opt.monthlyCost)}
                        </td>
                        <td className="py-2 text-slate-600">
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

      {/* Anti-double-counting waterfall explanation */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Info className="h-4 w-4 text-slate-600" aria-hidden="true" />
          How We Prevent Double-Counting
        </h3>
        <ol className="mt-2 space-y-1.5 text-xs text-slate-600">
          {LEVER_ORDER_EXPLANATION.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}

