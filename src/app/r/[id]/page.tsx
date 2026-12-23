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
    <div className="min-h-screen">
      <nav
        aria-label="Report navigation"
        className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070b14]/85 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-400 text-slate-950 font-black text-sm">
              T
            </span>
            <span className="text-base font-extrabold tracking-tight text-white">
              TokenOpt
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-400/50 hover:text-emerald-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Run Your Own Audit
          </Link>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14 space-y-8">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Public Shared Report • Email &amp; company stripped • {createdDate}
        </div>

        <header className="space-y-2">
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
            LLM Cost Optimisation Audit
          </h1>
          <p className="text-sm text-slate-300">
            Deterministic breakdown across {report.lines.length} workload
            {report.lines.length === 1 ? "" : "s"} using published provider API
            pricing.
          </p>
        </header>

        {/* Public Workload Inputs Summary (No PII) */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg shadow-black/25">
          <h2 className="mb-3 text-sm font-bold text-white">
            Audited Workloads
          </h2>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/90 text-slate-400">
                <tr className="border-b border-slate-800">
                  <th className="py-2.5 pl-3 pr-3 font-semibold">Workload</th>
                  <th className="py-2.5 pr-3 font-semibold">Current Model</th>
                  <th className="py-2.5 pr-3 font-semibold">Task</th>
                  <th className="py-2.5 pr-3 font-semibold">Requests/mo</th>
                  <th className="py-2.5 pr-3 font-semibold">
                    Avg Tokens (In / Out)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {report.lines.map((line) => {
                  const model = getModelById(line.modelId);
                  return (
                    <tr key={line.id} className="bg-slate-900/40">
                      <td className="py-2.5 pl-3 pr-3 font-semibold text-white">
                        {line.label}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-200">
                        {model?.name ?? line.modelId}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-300">
                        {TASK_TYPE_LABELS[line.taskType]}
                      </td>
                      <td className="font-mono-num py-2.5 pr-3 font-semibold text-white">
                        {line.requestsPerMonth.toLocaleString("en-US")}
                      </td>
                      <td className="font-mono-num py-2.5 pr-3 text-slate-300">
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
        <section className="rounded-2xl border border-emerald-400/30 bg-gradient-to-r from-slate-900 via-[#0b1324] to-emerald-950/50 p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 shadow-xl shadow-black/30">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Free • No Login Required
            </p>
            <h2 className="text-xl font-extrabold text-white">
              Wonder how much your team is overpaying for LLM APIs?
            </h2>
            <p className="text-sm text-slate-300">
              Get a deterministic breakdown across 6 providers in 60 seconds.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-300"
          >
            Audit My Stack →
          </Link>
        </section>
      </main>
    </div>
  );
}
