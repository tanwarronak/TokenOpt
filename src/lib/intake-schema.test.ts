import { beforeEach, describe, expect, it } from "vitest";
import { parseAndValidateIntakeResponse } from "./intake-schema";
import {
  _resetRateLimitStateForTests,
  checkDailySpendCap,
  checkIpRateLimit,
  recordDailySpend,
} from "./rate-limit";

describe("intake-schema (LLM output validation)", () => {
  it("1. validates well-formed LLM JSON output and preserves inferredFields", () => {
    const raw = JSON.stringify({
      lines: [
        {
          label: "Support Chat Bot",
          modelId: "openai-gpt-6.2-sol",
          requestsPerMonth: 40000,
          avgInputTokens: 2500,
          avgOutputTokens: 400,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0.6,
          batchableShare: 0.05,
          inferredFields: [
            "avgInputTokens",
            "avgOutputTokens",
            "qualityRequirement",
            "repeatedPrefixShare",
          ],
        },
      ],
    });

    const result = parseAndValidateIntakeResponse(raw);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.lines).toHaveLength(1);
      expect(result.lines[0].modelId).toBe("openai-gpt-6.2-sol");
      expect(result.lines[0].inferredFields).toContain("avgInputTokens");
    }
  });

  it("2. strips markdown code fences around valid JSON", () => {
    const raw = `\`\`\`json
{
  "lines": [
    {
      "label": "Nightly Ticket Tagger",
      "modelId": "anthropic-claude-opus-5.5",
      "requestsPerMonth": 200000,
      "avgInputTokens": 800,
      "avgOutputTokens": 100,
      "taskType": "classification",
      "qualityRequirement": "cheapest_that_works",
      "repeatedPrefixShare": 0.4,
      "batchableShare": 0.9,
      "inferredFields": ["avgInputTokens", "avgOutputTokens"]
    }
  ]
}
\`\`\``;

    const result = parseAndValidateIntakeResponse(raw);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.lines[0].taskType).toBe("classification");
      expect(result.lines[0].batchableShare).toBe(0.9);
    }
  });

  it("3. rejects unknown modelId, invalid JSON, and out-of-range numbers", () => {
    // Unknown model
    const unknownModel = parseAndValidateIntakeResponse(
      JSON.stringify({
        lines: [
          {
            label: "Bad Model",
            modelId: "non-existent-gpt-99",
            requestsPerMonth: 1000,
            avgInputTokens: 500,
            avgOutputTokens: 100,
            taskType: "chat",
            qualityRequirement: "good_enough",
            repeatedPrefixShare: 0.2,
            batchableShare: 0,
            inferredFields: [],
          },
        ],
      })
    );
    expect(unknownModel.ok).toBe(false);

    // Out-of-range share (> 1)
    const badShare = parseAndValidateIntakeResponse(
      JSON.stringify({
        lines: [
          {
            label: "Bad Share",
            modelId: "openai-gpt-6.2-sol",
            requestsPerMonth: 1000,
            avgInputTokens: 500,
            avgOutputTokens: 100,
            taskType: "chat",
            qualityRequirement: "good_enough",
            repeatedPrefixShare: 1.5,
            batchableShare: 0,
            inferredFields: [],
          },
        ],
      })
    );
    expect(badShare.ok).toBe(false);

    // Non-JSON text
    const nonJson = parseAndValidateIntakeResponse(
      "Sorry, I cannot extract that."
    );
    expect(nonJson.ok).toBe(false);
  });
});

describe("rate-limit & daily spend cap", () => {
  beforeEach(() => {
    _resetRateLimitStateForTests();
  });

  it("4. enforces per-IP rate limit and hard daily spend cap", () => {
    // Per-IP limit of 2 requests
    expect(checkIpRateLimit("1.2.3.4", 2, 60_000, 1000).allowed).toBe(true);
    expect(checkIpRateLimit("1.2.3.4", 2, 60_000, 2000).allowed).toBe(true);
    const blocked = checkIpRateLimit("1.2.3.4", 2, 60_000, 3000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    // Daily spend cap (default $2.00)
    expect(checkDailySpendCap(1.5).allowed).toBe(true);
    recordDailySpend(1.5);
    expect(checkDailySpendCap(0.6).allowed).toBe(false);
  });
});

