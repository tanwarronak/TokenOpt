import { describe, it, expect } from "vitest";
import { MODEL_CATALOG, type ProviderId } from "./models";

describe("MODEL_CATALOG integrity", () => {
  it("covers at least six providers with flagship, mid, and smallest tiers each", () => {
    const requiredProviders: ProviderId[] = [
      "openai",
      "anthropic",
      "google",
      "mistral",
      "deepseek",
      "groq",
    ];

    for (const provider of requiredProviders) {
      const models = MODEL_CATALOG.filter((m) => m.provider === provider);
      expect(models.length).toBeGreaterThanOrEqual(3);
      const tiers = new Set(models.map((m) => m.sizeTier));
      expect(tiers.has("flagship")).toBe(true);
      expect(tiers.has("mid")).toBe(true);
      expect(tiers.has("smallest")).toBe(true);
    }
  });

  it("has valid positive token prices and consistent caching/batch metadata", () => {
    for (const model of MODEL_CATALOG) {
      expect(model.inputPer1M).toBeGreaterThan(0);
      expect(model.outputPer1M).toBeGreaterThan(0);
      expect(model.pricingUrl.startsWith("https://")).toBe(true);

      if (model.supportsCaching) {
        expect(model.cacheReadPer1M).not.toBeNull();
        expect(model.cacheWritePer1M).not.toBeNull();
        expect(model.cacheReadPer1M!).toBeLessThan(model.inputPer1M);
      }

      if (model.supportsBatch) {
        expect(model.batchDiscount).toBeGreaterThan(0);
        expect(model.batchDiscount).toBeLessThan(1);
      }
    }
  });
});
