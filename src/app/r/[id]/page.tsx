import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { CostBreakdown } from "@/components/CostBreakdown";
import { getPublicReportById } from "@/lib/db";
import { TASK_TYPE_LABELS, getModelById } from "@/lib/models";

interface PageProps {
  params: Promise<{ id: string }>;
}

function formatUsdWhole(amount: number): string {
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const report = await getPublicReportById(id);

  if (!report) {
    return {
      title: "Report Not Found — TokenOpt",
    };
  }

  const savingsYr = formatUsdWhole(report.result.totalAnnualSavings);
  const currentMo = formatUsdWhole(report.result.currentMonthlyCost);
  const optMo = formatUsdWhole(report.result.optimisedWithMeterlineCost);

  const title = `Save ${savingsYr}/yr on LLM APIs — TokenOpt Cost Audit`;
  const description = `Optimising ${report.lines.length} LLM workload${report.lines.length === 1 ? "" : "s"} from ${currentMo}/mo down to ${optMo}/mo using model downgrades, prompt caching, batching, and routing.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [
        {
          url: `/r/${id}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/r/${id}/opengraph-image`],
    },
  };
}

export default async function PublicReportPage({ params }: PageProps) {
  const { id } = await params;
  const report = await getPublicReportById(id);

  if (!report) {
    notFound();
  }

  const createdDate = new Date(report.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Run your own audit
        </Link>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Public Report • Email &amp; company stripped • {createdDate}
        </div>
      </div>

      <header className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          LLM Cost Optimisation Audit
        </h1>
        <p className="text-sm text-slate-600">
          Deterministic breakdown across {report.lines.length} workload
          {report.lines.length === 1 ? "" : "s"} using published provider API
          pricing.
        </p>
      </header>

      {/* Public Workload Inputs Summary (No PII) */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-slate-900">
          Audited Workloads
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3 font-semibold">Workload</th>
                <th className="py-2 pr-3 font-semibold">Current Model</th>
                <th className="py-2 pr-3 font-semibold">Task</th>
                <th className="py-2 pr-3 font-semibold">Requests/mo</th>
                <th className="py-2 font-semibold">Avg Tokens (In / Out)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {report.lines.map((line) => {
                const model = getModelById(line.modelId);
                return (
                  <tr key={line.id}>
                    <td className="py-2 pr-3 font-semibold text-slate-900">
                      {line.label}
                    </td>
                    <td className="py-2 pr-3 text-slate-700">
                      {model?.name ?? line.modelId}
                    </td>
                    <td className="py-2 pr-3 text-slate-600">
                      {TASK_TYPE_LABELS[line.taskType]}
                    </td>
                    <td className="py-2 pr-3 font-medium text-slate-900">
                      {line.requestsPerMonth.toLocaleString("en-US")}
                    </td>
                    <td className="py-2 text-slate-600">
                      {line.avgInputTokens.toLocaleString("en-US")} /{" "}
                      {line.avgOutputTokens.toLocaleString("en-US")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <CostBreakdown result={report.result} />

      {/* Growth Loop CTA */}
      <section className="rounded-2xl bg-slate-900 p-6 text-white sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-400">
            Free • No Login Required
          </p>
          <h2 className="text-xl font-bold">
            Wonder how much your team is overpaying for LLM APIs?
          </h2>
          <p className="text-sm text-slate-300">
            Get a deterministic breakdown across 6 providers in 60 seconds.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
        >
          Audit My Stack →
        </Link>
      </section>
    </main>
  );
}
