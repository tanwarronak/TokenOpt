import { ReportIntent } from "./report-schema";

export interface SendReportEmailParams {
  to: string;
  reportUrl: string;
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  annualSavings: number;
  intent: ReportIntent;
}

export interface SendEmailResult {
  sent: boolean;
  reason?: string;
}

function formatUsd(amount: number): string {
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

/**
 * Sends a transactional email via Resend REST API with the saved report link.
 * Gracefully skips (without throwing) when RESEND_API_KEY is not configured locally.
 */
export async function sendReportEmail(
  params: SendReportEmailParams
): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() || "TokenOpt <onboarding@resend.dev>";

  if (!apiKey) {
    return {
      sent: false,
      reason: "RESEND_API_KEY not configured (skipped in local dev).",
    };
  }

  const subject =
    params.intent === "price_alert"
      ? "You're subscribed to TokenOpt LLM price-drop alerts"
      : `Your TokenOpt LLM Cost Audit: Save ${formatUsd(params.annualSavings)}/year`;

  const ctaLine =
    params.intent === "book_call"
      ? "Because your estimated savings exceed $1,000/month, a Meterline solutions engineer will follow up shortly to walk through committed-use capacity."
      : params.intent === "price_alert"
        ? "Your stack is already lean. We saved your baseline and will alert you when provider prices drop for your models."
        : "Your shareable report strips your email and company name so you can safely post it in Slack or with your team.";

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; color: #0f172a; line-height: 1.5;">
      <p style="font-size: 12px; font-weight: 700; color: #047857; text-transform: uppercase; letter-spacing: 0.05em;">TokenOpt by Meterline</p>
      <h1 style="font-size: 22px; margin: 8px 0 16px;">Your LLM Cost Breakdown is Ready</h1>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; margin-bottom: 16px;">
        <p style="margin: 0 0 8px;"><strong>Today's spend:</strong> ${formatUsd(params.currentMonthlyCost)}/mo</p>
        <p style="margin: 0 0 8px;"><strong>Optimised spend:</strong> ${formatUsd(params.optimisedMonthlyCost)}/mo</p>
        <p style="margin: 0; font-size: 16px; color: #047857;"><strong>Potential annual savings:</strong> ${formatUsd(params.annualSavings)}/year</p>
      </div>
      <p style="font-size: 14px; color: #334155;">${ctaLine}</p>
      <p style="margin: 24px 0;">
        <a href="${params.reportUrl}" style="display: inline-block; background: #0f172a; color: #ffffff; text-decoration: none; font-weight: 600; padding: 12px 20px; border-radius: 8px;">
          View &amp; Share Your Report →
        </a>
      </p>
      <p style="font-size: 12px; color: #64748b;">Public link (PII stripped): <a href="${params.reportUrl}" style="color: #047857;">${params.reportUrl}</a></p>
    </div>
  `;

  const text = [
    "TokenOpt by Meterline — Your LLM Cost Breakdown",
    "",
    `Today's spend: ${formatUsd(params.currentMonthlyCost)}/mo`,
    `Optimised spend: ${formatUsd(params.optimisedMonthlyCost)}/mo`,
    `Potential annual savings: ${formatUsd(params.annualSavings)}/year`,
    "",
    ctaLine,
    "",
    `View & share your public report (email & company stripped): ${params.reportUrl}`,
  ].join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      signal: AbortSignal.timeout(8_000),
      body: JSON.stringify({
        from,
        to: [params.to],
        subject,
        html,
        text,
      }),
    });

    if (!res.ok) {
      return {
        sent: false,
        reason: `Resend API returned HTTP ${res.status}.`,
      };
    }

    return { sent: true };
  } catch {
    return {
      sent: false,
      reason: "Email delivery timed out or failed.",
    };
  }
}
