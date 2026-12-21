import { NextRequest, NextResponse } from "next/server";
import { saveReport } from "@/lib/db";
import { sendReportEmail } from "@/lib/email";
import { checkIpRateLimit } from "@/lib/rate-limit";
import { CreateReportRequestSchema } from "@/lib/report-schema";

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip") || "unknown";
}

function getBaseUrl(req: NextRequest): string {
  const envUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, "");
  const proto = req.headers.get("x-forwarded-proto") || "http";
  const host = req.headers.get("host") || "localhost:3000";
  return `${proto}://${host}`;
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = CreateReportRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ||
          "Please check your form fields and try again.",
      },
      { status: 400 }
    );
  }

  // Honeypot check against automated spam bots
  if (parsed.data.website.trim().length > 0) {
    return NextResponse.json({ error: "Submission rejected." }, { status: 400 });
  }

  // Per-IP rate limit on lead capture: 5 submissions per 10 minutes
  const ip = getClientIp(req);
  const rate = checkIpRateLimit(`lead:${ip}`, 5, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many report saves from this IP. Please try again in ${rate.retryAfterSeconds}s.`,
      },
      { status: 429 }
    );
  }

  try {
    const { record, storage } = await saveReport({
      email: parsed.data.email,
      companyName: parsed.data.companyName,
      role: parsed.data.role,
      spendBand: parsed.data.spendBand ?? null,
      intent: parsed.data.intent,
      lines: parsed.data.lines,
    });

    const reportPath = `/r/${record.id}`;
    const reportUrl = `${getBaseUrl(req)}${reportPath}`;

    const emailResult = await sendReportEmail({
      to: record.email,
      reportUrl,
      currentMonthlyCost: record.currentMonthlyCost,
      optimisedMonthlyCost: record.optimisedMonthlyCost,
      annualSavings: record.annualSavings,
      intent: record.intent,
    });

    return NextResponse.json(
      {
        id: record.id,
        reportPath,
        reportUrl,
        emailSent: emailResult.sent,
        storage,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not save report right now. Please try again." },
      { status: 500 }
    );
  }
}
