import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  INTAKE_MAX_INPUT_CHARS,
  buildIntakeSystemPrompt,
  parseAndValidateIntakeResponse,
} from "@/lib/intake-schema";
import {
  checkDailySpendCap,
  checkIpRateLimit,
  recordDailySpend,
} from "@/lib/rate-limit";

const RequestBodySchema = z.object({
  description: z
    .string()
    .trim()
    .min(5, "Please describe your workload in at least a few words.")
    .max(
      INTAKE_MAX_INPUT_CHARS,
      `Description must be ${INTAKE_MAX_INPUT_CHARS} characters or fewer.`
    ),
});

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { fallback: true, error: "Invalid request payload. Use the manual form below." },
      { status: 400 }
    );
  }

  const parsedBody = RequestBodySchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      {
        fallback: false,
        error: parsedBody.error.issues[0]?.message || "Invalid description.",
      },
      { status: 400 }
    );
  }

  const ip = getClientIp(req);
  const rate = checkIpRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        fallback: true,
        error: `Too many AI intake requests. Try again in ${rate.retryAfterSeconds}s, or fill in the manual form below.`,
      },
      { status: 429 }
    );
  }

  const cap = checkDailySpendCap();
  if (!cap.allowed) {
    return NextResponse.json(
      {
        fallback: true,
        error:
          "Daily AI intake budget reached for today. Please fill in your workload using the manual form below.",
      },
      { status: 503 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        fallback: true,
        error:
          "AI intake is currently turned off (no API key configured). Please use the manual workload form below.",
      },
      { status: 503 }
    );
  }

  // Record spend before dispatching external call so failed/timed-out attempts still count toward cap
  recordDailySpend();

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        signal: AbortSignal.timeout(10_000),
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: buildIntakeSystemPrompt() }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: parsedBody.data.description }],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.1,
            maxOutputTokens: 1024,
          },
        }),
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        {
          fallback: true,
          error:
            "The AI extractor is temporarily unavailable. Please use the manual workload form below.",
        },
        { status: 502 }
      );
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText =
      data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    const validated = parseAndValidateIntakeResponse(rawText);
    if (!validated.ok) {
      return NextResponse.json(
        {
          fallback: true,
          error: `${validated.error} Please use the manual workload form below.`,
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      lines: validated.lines,
    });
  } catch {
    return NextResponse.json(
      {
        fallback: true,
        error:
          "AI extraction timed out or failed. Please use the manual workload form below.",
      },
      { status: 504 }
    );
  }
}

