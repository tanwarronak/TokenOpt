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
      className={`rounded-2xl border p-6 shadow-sm space-y-5 ${
        isHighSavings
          ? "border-amber-300 bg-gradient-to-br from-amber-50/80 via-white to-emerald-50/50"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-700">
          {isHighSavings ? (
            <>
              <Sparkles className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              High-Savings Workload • Meterline Priority Review
            </>
          ) : isAlreadyLean ? (
            <>
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              Price-Drop Alerts
            </>
          ) : (
            <>
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              3. Save &amp; Share This Breakdown
            </>
          )}
        </div>
        <h2
          id="save-report-heading"
          className="text-xl font-bold text-slate-900"
        >
          {isHighSavings
            ? "Save Your Report & Unlock Meterline Committed Capacity"
            : isAlreadyLean
              ? "Tell Me When Prices Drop for My Stack"
              : "Email Yourself This Report & Get a Shareable Link"}
        </h2>
        <p className="text-sm text-slate-600">
          {isHighSavings
            ? "We'll email your public report link and offer a 15-minute walkthrough with Meterline to capture the extra 20% committed-use discount."
            : isAlreadyLean
              ? "Your current setup is already efficient. Enter your email to save this baseline and get notified when provider prices drop."
              : "Get a unique public URL with a rich preview card to share with your team. Your email and company name are automatically stripped from the public page."}
        </p>
      </div>

      {savedReport ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-950">
            <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            Report saved! Your shareable link is ready.
          </div>
          <p className="text-xs text-emerald-900">
            {savedReport.emailSent
              ? "We also emailed a copy of this link to your inbox."
              : "Copy the public link below to share with your team (email delivery is disabled in local dev without RESEND_API_KEY)."}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              readOnly
              aria-label="Shareable public report URL"
              value={savedReport.reportUrl}
              className="flex-1 min-w-[220px] rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-mono text-slate-800"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
            >
              Open Public Page
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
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

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="lead-email"
                className="block text-xs font-semibold text-slate-700"
              >
                Work Email <span className="text-rose-600">*</span>
              </label>
              <input
                id="lead-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@company.com"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="lead-company"
                className="block text-xs font-semibold text-slate-700"
              >
                Company Name <span className="text-slate-400">(optional)</span>
              </label>
              <input
                id="lead-company"
                type="text"
                maxLength={120}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Acme AI"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="lead-role"
                className="block text-xs font-semibold text-slate-700"
              >
                Role <span className="text-slate-400">(optional)</span>
              </label>
              <input
                id="lead-role"
                type="text"
                maxLength={100}
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="CTO / Staff Engineer / Founder"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="lead-spend-band"
                className="block text-xs font-semibold text-slate-700"
              >
                Monthly LLM Spend Band{" "}
                <span className="text-slate-400">(optional)</span>
              </label>
              <select
                id="lead-spend-band"
                value={spendBand}
                onChange={(e) =>
                  setSpendBand(e.target.value as SpendBand | "")
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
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
            <p role="alert" className="text-xs font-semibold text-rose-600">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Email &amp; company name are never shown on public report URLs.
            </p>
            <button
              type="submit"
              disabled={submitting || !email.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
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
          </div>
        </form>
      )}
    </section>
  );
}
