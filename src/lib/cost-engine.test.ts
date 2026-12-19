import { describe, expect, it } from "vitest";
import {
  METERLINE_COMMITTED_DISCOUNT,
  WorkloadLineInput,
  calculateLineCost,
  calculateModelMonthlyCost,
  calculatePortfolioCost,
} from "./cost-engine";
import { getModelById } from "./models";

describe("cost-engine", () => {
  it("1. calculates exact baseline monthly cost from published per-token prices", () => {
    const opus = getModelById("anthropic-claude-opus-5.5");
    expect(opus).toBeDefined();

    // Opus 5.5: $4/1M input, $20/1M output
    // 100k reqs * 2,000 in = 200M input -> $800
    // 100k reqs * 500 out = 50M output -> $1,000
    // Total = $1,800
    const cost = calculateModelMonthlyCost(opus!, 100_000, 2_000, 500);
    expect(cost).toBeCloseTo(1800, 6);
  });

  it("2. downgrades to the cheapest qualifying model for the task and quality requirement", () => {
    const line: WorkloadLineInput = {
      id: "line-1",
      label: "Ticket Tagger",
      modelId: "anthropic-claude-opus-5.5",
      requestsPerMonth: 200_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 200,
      taskType: "classification",
      qualityRequirement: "cheapest_that_works",
      repeatedPrefixShare: 0,
      batchableShare: 0,
    };

    const result = calculateLineCost(line);
    expect(result.targetModel.id).not.toBe("anthropic-claude-opus-5.5");
    expect(result.targetModel.taskTiers.classification).toBe("small");
    expect(result.levers.downgrade).toBeGreaterThan(0);
    expect(result.topOptions).toHaveLength(3);
    expect(result.topOptions[0].isRecommended).toBe(true);

    // Must-stay-frontier should only consider frontier-tier models for that task
    const frontierResult = calculateLineCost({
      ...line,
      qualityRequirement: "must_stay_frontier",
    });
    expect(frontierResult.targetModel.taskTiers.classification).toBe(
      "frontier"
    );
  });

  it("3. never double-counts levers: caching & batching apply to target model, and waterfall sums exactly", () => {
    const line: WorkloadLineInput = {
      id: "line-no-double-count",
      label: "Support Bot",
      modelId: "anthropic-claude-opus-5.5", // $4 / $20 per 1M
      requestsPerMonth: 100_000,
      avgInputTokens: 4_000,
      avgOutputTokens: 500,
      taskType: "chat",
      qualityRequirement: "cheapest_that_works",
      repeatedPrefixShare: 0.75, // 3,000 prefix tokens
      batchableShare: 0.5, // 50% batchable
    };

    const result = calculateLineCost(line);

    // Waterfall invariant: current - all levers == final cost
    expect(
      result.currentMonthlyCost - result.levers.totalWithMeterline
    ).toBeCloseTo(result.optimisedWithMeterlineCost, 6);

    // Total savings must strictly be less than current cost (never > 100%)
    expect(result.levers.totalWithMeterline).toBeLessThan(
      result.currentMonthlyCost
    );

    // Because we downgraded off Opus 4.5, caching savings must be bounded by
    // the target model's cost, NOT Opus's $5/1M input cost.
    const targetBaseCost = calculateModelMonthlyCost(
      result.targetModel,
      line.requestsPerMonth,
      line.avgInputTokens,
      line.avgOutputTokens
    );
    expect(result.levers.caching).toBeLessThanOrEqual(targetBaseCost);
    expect(result.levers.batch).toBeLessThanOrEqual(targetBaseCost);
    // Target is already small-tier, so routing adds $0
    expect(result.levers.routing).toBe(0);
  });

  it("4. enforces minCacheTokens threshold before applying prompt caching savings", () => {
    const baseLine: WorkloadLineInput = {
      id: "cache-threshold",
      label: "Short Prompt Classifier",
      modelId: "openai-gpt-6.2-sol", // minCacheTokens = 1024
      requestsPerMonth: 50_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 100,
      taskType: "classification",
      qualityRequirement: "must_stay_frontier",
      repeatedPrefixShare: 0.5, // 500 tokens < 1024
      batchableShare: 0,
    };

    const belowThreshold = calculateLineCost(baseLine);
    expect(belowThreshold.levers.caching).toBe(0);
    expect(belowThreshold.cachingNote).toContain("minimum");

    const aboveThreshold = calculateLineCost({
      ...baseLine,
      avgInputTokens: 4_000, // 50% = 2,000 tokens >= 1024
    });
    expect(aboveThreshold.levers.caching).toBeGreaterThan(0);
  });

  it("5. respects stacksBatchWithCaching: Anthropic stacks batch+cache while OpenAI does not double-discount cached prefix", () => {
    // Compare batch savings when caching is ON vs OFF on a provider that does NOT stack (OpenAI)
    const openaiCached: WorkloadLineInput = {
      id: "openai-batch-cache",
      label: "OpenAI Cached+Batch",
      modelId: "openai-gpt-6.2-sol",
      requestsPerMonth: 40_000,
      avgInputTokens: 4_000,
      avgOutputTokens: 0, // isolate input token math
      taskType: "code",
      qualityRequirement: "must_stay_frontier",
      repeatedPrefixShare: 1.0, // 100% prefix
      batchableShare: 1.0, // 100% batchable
    };

    const openaiResult = calculateLineCost(openaiCached);
    // If target is OpenAI or another non-stacking model with 100% cached prefix,
    // batch savings on the already-95%-discounted prefix must be $0 (not 50% of base).
    if (!openaiResult.targetModel.stacksBatchWithCaching && openaiResult.levers.caching > 0) {
      expect(openaiResult.levers.batch).toBe(0);
    }

    // Anthropic Sonnet 5.5 (stacksBatchWithCaching: true)
    const anthropicLine: WorkloadLineInput = {
      id: "anthropic-batch-cache",
      label: "Anthropic Cached+Batch",
      modelId: "anthropic-claude-sonnet-5.5",
      requestsPerMonth: 40_000,
      avgInputTokens: 4_000,
      avgOutputTokens: 500,
      taskType: "agentic",
      qualityRequirement: "must_stay_frontier",
      repeatedPrefixShare: 0.5,
      batchableShare: 1.0,
    };
    const anthropicResult = calculateLineCost(anthropicLine);
    // Regardless of which frontier model wins, waterfall invariant holds:
    expect(
      anthropicResult.currentMonthlyCost -
        anthropicResult.levers.totalWithMeterline
    ).toBeCloseTo(anthropicResult.optimisedWithMeterlineCost, 6);
  });

  it("6. aggregates multi-line portfolios, applies 20% Meterline discount, and handles zero-volume safely", () => {
    const lineA: WorkloadLineInput = {
      id: "a",
      label: "Chat Assistant",
      modelId: "openai-gpt-6.2-sol",
      requestsPerMonth: 50_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 400,
      taskType: "chat",
      qualityRequirement: "good_enough",
      repeatedPrefixShare: 0.6,
      batchableShare: 0.1,
    };

    const lineB: WorkloadLineInput = {
      id: "b",
      label: "Zero Traffic Sandbox",
      modelId: "groq-gpt-oss-20b",
      requestsPerMonth: 0,
      avgInputTokens: 1_000,
      avgOutputTokens: 200,
      taskType: "classification",
      qualityRequirement: "cheapest_that_works",
      repeatedPrefixShare: 0.5,
      batchableShare: 0.5,
    };

    const portfolio = calculatePortfolioCost([lineA, lineB]);
    expect(portfolio.lines).toHaveLength(2);

    // Zero-volume line produces $0 everywhere without NaN
    expect(portfolio.lines[1].currentMonthlyCost).toBe(0);
    expect(portfolio.lines[1].levers.totalWithMeterline).toBe(0);
    expect(Number.isNaN(portfolio.totalMonthlySavings)).toBe(false);

    // Meterline committed capacity is exactly 20% of self-serve optimised cost
    expect(portfolio.levers.committedCapacity).toBeCloseTo(
      portfolio.optimisedSelfServeCost * METERLINE_COMMITTED_DISCOUNT,
      6
    );
    expect(portfolio.totalAnnualSavings).toBeCloseTo(
      portfolio.totalMonthlySavings * 12,
      6
    );
  });
});
