import { describe, expect, it } from "vitest";
import {
  CreateReportRequestSchema,
  StoredReportRecord,
  toPublicReport,
} from "./report-schema";

describe("report-schema & PII stripping", () => {
  it("1. validates a lead capture request and rejects invalid email", () => {
    const valid = CreateReportRequestSchema.safeParse({
      email: "cto@acme.io",
      companyName: "Acme Corp",
      role: "CTO",
      spendBand: "$5k – $25k/mo",
      intent: "book_call",
      lines: [
        {
          id: "line-1",
          label: "Support Bot",
          modelId: "openai-gpt-6.2-sol",
          requestsPerMonth: 50_000,
          avgInputTokens: 2_000,
          avgOutputTokens: 400,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0.5,
          batchableShare: 0.1,
        },
      ],
    });
    expect(valid.success).toBe(true);

    const invalidEmail = CreateReportRequestSchema.safeParse({
      email: "not-an-email",
      lines: [],
    });
    expect(invalidEmail.success).toBe(false);
  });

  it("2. strips email, companyName, role, and spendBand from public reports", () => {
    const stored: StoredReportRecord = {
      id: "abc12345",
      createdAt: "2026-12-21T12:00:00.000Z",
      email: "secret@company.com",
      companyName: "Stealth Startup Inc",
      role: "Founder",
      spendBand: "$25k – $100k/mo",
      intent: "book_call",
      lines: [
        {
          id: "line-1",
          label: "Support Bot",
          modelId: "anthropic-claude-opus-5.5",
          requestsPerMonth: 40_000,
          avgInputTokens: 2_000,
          avgOutputTokens: 400,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0.6,
          batchableShare: 0.2,
        },
      ],
      currentMonthlyCost: 640,
      optimisedMonthlyCost: 120,
      annualSavings: 6240,
    };

    const pub = toPublicReport(stored);
    const serialized = JSON.stringify(pub);

    expect(serialized).not.toContain("secret@company.com");
    expect(serialized).not.toContain("Stealth Startup Inc");
    expect(serialized).not.toContain("Founder");
    expect("email" in pub).toBe(false);
    expect("companyName" in pub).toBe(false);
    expect(pub.id).toBe("abc12345");
    expect(pub.result.currentMonthlyCost).toBeGreaterThan(0);
  });
});
