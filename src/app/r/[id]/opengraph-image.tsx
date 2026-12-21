import { ImageResponse } from "next/og";
import { getPublicReportById } from "@/lib/db";

export const runtime = "nodejs";
export const alt = "TokenOpt LLM Cost Audit Savings";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function formatUsdWhole(amount: number): string {
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await getPublicReportById(id);

  const annualSavings = report
    ? formatUsdWhole(report.result.totalAnnualSavings)
    : "$0";
  const currentMonthly = report
    ? formatUsdWhole(report.result.currentMonthlyCost)
    : "$0";
  const optimisedMonthly = report
    ? formatUsdWhole(report.result.optimisedWithMeterlineCost)
    : "$0";
  const reductionPct =
    report && report.result.currentMonthlyCost > 0
      ? Math.round(
          (report.result.totalMonthlySavings /
            report.result.currentMonthlyCost) *
            100
        )
      : 0;
  const workloadCount = report?.lines.length ?? 0;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0f172a",
          color: "#ffffff",
          padding: "56px 64px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: "24px",
              fontWeight: 800,
              color: "#34d399",
            }}
          >
            <span>TokenOpt</span>
            <span style={{ color: "#64748b", fontWeight: 500 }}>
              by Meterline
            </span>
          </div>
          <div
            style={{
              display: "flex",
              padding: "8px 18px",
              borderRadius: "999px",
              backgroundColor: "rgba(52, 211, 153, 0.14)",
              color: "#6ee7b7",
              fontSize: "18px",
              fontWeight: 700,
            }}
          >
            {reductionPct}% Cost Reduction
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div
            style={{
              fontSize: "24px",
              color: "#94a3b8",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              fontWeight: 700,
            }}
          >
            Potential Annual LLM Savings
          </div>
          <div
            style={{
              fontSize: "96px",
              fontWeight: 900,
              lineHeight: 1.05,
              color: "#34d399",
            }}
          >
            {annualSavings}/yr
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            borderTop: "1px solid #334155",
            paddingTop: "28px",
          }}
        >
          <div style={{ display: "flex", gap: "48px" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "18px", color: "#94a3b8" }}>
                Current Spend
              </span>
              <span style={{ fontSize: "32px", fontWeight: 800 }}>
                {currentMonthly}/mo
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "18px", color: "#94a3b8" }}>
                Optimised Spend
              </span>
              <span
                style={{
                  fontSize: "32px",
                  fontWeight: 800,
                  color: "#6ee7b7",
                }}
              >
                {optimisedMonthly}/mo
              </span>
            </div>
          </div>
          <div style={{ fontSize: "20px", color: "#cbd5e1" }}>
            {workloadCount} workload{workloadCount === 1 ? "" : "s"} audited •
            Free at TokenOpt
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
