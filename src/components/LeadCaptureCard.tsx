"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PortfolioCostResult, WorkloadLineInput } from "@/lib/cost-engine";
import { ReportIntent, SPEND_BANDS, SpendBand } from "@/lib/report-schema";

interface LeadCaptureCardProps {
  lines: WorkloadLineInput[];
  result: PortfolioCostResult;
}

export function LeadCaptureCard({ lines, result }: LeadCaptureCardProps) {
  const isHighSavings = result.totalMonthlySavings >= 1000;
  const isAlreadyLean =
    result.currentMonthlyCost > 0 && result.totalMonthlySavings < 50;

  const defaultIntent: ReportIntent = isHighSavings
    ? "book_call"
    : isAlreadyLean
      ? "price_alert"
      : "save_report";

  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState<SpendBand | "">("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedReport, setSavedReport] = useState<{
    id: string;
    reportPath: string;
    reportUrl: string;
    emailSent: boolean;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          companyName: companyName.trim(),
          role: role.trim(),
          spendBand: spendBand || undefined,
          intent: defaultIntent,
          website,
          lines,
        }),
      });

      const data = (await res.json()) as {
        id?: string;
        reportPath?: string;
        reportUrl?: string;
        emailSent?: boolean;
        error?: string;
      };

      if (!res.ok || !data.id || !data.reportUrl || !data.reportPath) {
        setError(data.error || "Could not save report. Please try again.");
        return;
      }

      setSavedReport({
        id: data.id,
        reportPath: data.reportPath,
        reportUrl: data.reportUrl,
        emailSent: Boolean(data.emailSent),
      });
    } catch {
      setError("Network error while saving your report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!savedReport) return;
    try {
      await navigator.clipboard.writeText(savedReport.reportUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <section
      aria-labelledby="save-report-heading"
      className={`rounded-2xl border p-6 sm:p-8 shadow-xl shadow-black/30 ${
        isHighSavings
          ? "border-amber-400/40 bg-gradient-to-br from-amber-950/30 via-slate-900 to-emerald-950/30"
          : "border-slate-800 bg-slate-900/80"
      }`}
    >
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Value Framing */}
        <div className="space-y-4 lg:col-span-5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            {isHighSavings ? (
              <>
                <Sparkles
                  className="h-3.5 w-3.5 text-amber-400"
                  aria-hidden="true"
                />
                High-Savings Priority Review
              </>
            ) : isAlreadyLean ? (
              <>
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Price-Drop Alerts
              </>
            ) : (
              <>
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                3. Save &amp; Share Report
              </>
            )}
          </div>

          <h2
            id="save-report-heading"
            className="text-xl font-extrabold tracking-tight text-white sm:text-2xl"
          >
            {isHighSavings
              ? "Save Your Report & Unlock Meterline Capacity"
              : isAlreadyLean
                ? "Tell Me When Prices Drop for My Stack"
                : "Email Yourself This Audit & Get a Public Link"}
          </h2>

          <p className="text-sm leading-relaxed text-slate-300">
            {isHighSavings
              ? "We'll email your permanent share link and offer a 15-minute walkthrough with Meterline to capture the extra 20% committed-use discount."
              : isAlreadyLean
                ? "Your stack is already lean. Save this baseline and get notified automatically when providers cut token prices."
                : "Generate a permanent public URL with a rich savings preview card to drop into Slack, Notion, or board prep."}
          </p>

          <ul className="space-y-2 text-xs text-slate-300">
            <li className="flex items-center gap-2">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
              Email &amp; company name are stripped from public `/r/[id]` URLs
            </li>
            <li className="flex items-center gap-2">
              <Check
                className="h-4 w-4 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
              Dynamic Open Graph savings card for Slack &amp; X previews
            </li>
          </ul>
        </div>

        {/* Right Column: Form or Saved Link */}
        <div className="lg:col-span-7">
          {savedReport ? (
            <div className="rounded-xl border border-emerald-400/35 bg-emerald-950/40 p-5 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-200">
                <Check
                  className="h-4 w-4 text-emerald-400"
                  aria-hidden="true"
                />
                Report saved! Your shareable public link is ready.
              </div>
              <p className="text-xs text-emerald-100/80">
                {savedReport.emailSent
                  ? "We also emailed a copy of this link to your inbox."
                  : "Copy the public link below to share with your team."}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  readOnly
                  aria-label="Shareable public report URL"
                  value={savedReport.reportUrl}
                  className="font-mono-num flex-1 min-w-[220px] rounded-xl border border-emerald-400/30 bg-slate-950 px-3 py-2.5 text-xs text-emerald-200"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-300"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy Link
                    </>
                  )}
                </button>
                <Link
                  href={savedReport.reportPath}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-slate-950 px-4 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-slate-900"
                >
                  Open Public Page
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-xl border border-slate-800 bg-slate-950/70 p-5 space-y-4"
            >
              {/* Honeypot field hidden from human users */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="lead-website">Website</label>
                <input
                  id="lead-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="lead-email"
                    className="block text-xs font-semibold text-slate-300"
                  >
                    Work Email <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="lead-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lead-company"
                    className="block text-xs font-semibold text-slate-300"
                  >
                    Company Name{" "}
                    <span className="text-slate-500">(optional)</span>
                  </label>
                  <input
                    id="lead-company"
                    type="text"
                    maxLength={120}
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme AI"
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lead-role"
                    className="block text-xs font-semibold text-slate-300"
                  >
                    Role <span className="text-slate-500">(optional)</span>
                  </label>
                  <input
                    id="lead-role"
                    type="text"
                    maxLength={100}
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="CTO / Staff Engineer"
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lead-spend-band"
                    className="block text-xs font-semibold text-slate-300"
                  >
                    Monthly LLM Spend{" "}
                    <span className="text-slate-500">(optional)</span>
                  </label>
                  <select
                    id="lead-spend-band"
                    value={spendBand}
                    onChange={(e) =>
                      setSpendBand(e.target.value as SpendBand | "")
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  >
                    <option value="">Select a range...</option>
                    {SPEND_BANDS.map((band) => (
                      <option key={band} value={band}>
                        {band}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {error && (
                <p role="alert" className="text-xs font-semibold text-rose-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || !email.trim()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-45 focus:outline-none focus:ring-2 focus:ring-emerald-300"
              >
                {submitting ? (
                  <>
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin"
                      aria-hidden="true"
                    />
                    Saving Report...
                  </>
                ) : isHighSavings ? (
                  "Save Report & Request Meterline Call"
                ) : isAlreadyLean ? (
                  "Notify Me on Price Drops"
                ) : (
                  "Save & Get Shareable Link"
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
