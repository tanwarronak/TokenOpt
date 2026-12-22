# Automated Tests (`TESTS.md`)

TokenOpt includes **14 automated unit tests** across 4 test files using **Vitest**. They run locally via `npm test` and automatically in GitHub Actions (`.github/workflows/ci.yml`) on every push and pull request to `main`.

## How to Run

```bash
# Run all tests once
npm test

# Run tests in watch mode during development
npm run test:watch

# Run full CI verification suite (lint + type-check + tests)
npm run lint && npm run typecheck && npm test
```

---

## Test Inventory (14 Total)

### 1. `src/lib/models.test.ts` (2 tests)
- **Catalog coverage across 6 providers:** Verifies `MODEL_CATALOG` contains all 6 required providers (`openai`, `anthropic`, `google`, `mistral`, `deepseek`, `groq`) and that every provider includes `flagship`, `mid`, and `smallest` tiers.
- **Pricing & source metadata integrity:** Verifies every model has positive per-1M token prices, valid official `pricingUrl` links, `checkedDate` timestamps, and consistent caching/batch metadata.

### 2. `src/lib/cost-engine.test.ts` (6 tests)
- **Test 1 — Exact baseline monthly cost:** Verifies `calculateModelMonthlyCost()` computes exact monthly spend from published per-1M input and output token rates (`Claude Opus 5.5` at `$4/$20` per 1M).
- **Test 2 — Task-aware model downgrade & top-3 options:** Verifies `calculateLineCost()` downgrades to the cheapest qualifying model for `cheapest_that_works`, stays in `frontier` tier for `must_stay_frontier`, and returns top-3 ranked options.
- **Test 3 — Zero double-counting across levers (waterfall invariant):** Proves that when downgrading off an expensive model, caching and batching are bounded strictly by the *target* model's cost (never the replaced model's), routing adds `$0` on an already-small target, total savings never reach 100%, and `currentMonthlyCost - totalWithMeterline === optimisedWithMeterlineCost`.
- **Test 4 — Prompt caching `minCacheTokens` threshold:** Verifies that repeated prefixes below the model's minimum cacheable token threshold (e.g., 500 < 1,024 tokens) yield `$0` caching savings, while prefixes above the threshold apply real provider cache read/write rates.
- **Test 5 — Provider `stacksBatchWithCaching` rules:** Verifies that non-stacking providers (e.g., OpenAI) do not double-discount an already-cached prefix when batch pricing is enabled, and that stacking providers (Anthropic) maintain the exact waterfall invariant.
- **Test 6 — Multi-line portfolio aggregation, Meterline 20% discount & zero-volume safety:** Verifies `calculatePortfolioCost()` aggregates multiple lines cleanly, applies `METERLINE_COMMITTED_DISCOUNT` (`20%`) strictly on top of self-serve optimised spend, annualises (`× 12`) accurately, and handles `0`-request lines without `NaN`.

### 3. `src/lib/intake-schema.test.ts` (4 tests)
- **Test 1 — Valid LLM JSON extraction:** Verifies `parseAndValidateIntakeResponse()` accepts valid structured JSON from Gemini and preserves `inferredFields`.
- **Test 2 — Markdown code-fence stripping:** Verifies that JSON wrapped in ```` ```json ... ``` ```` fences is safely cleaned and validated.
- **Test 3 — Invalid LLM output rejection:** Verifies rejection of hallucinated/unknown `modelId` values, out-of-range shares (`> 1.0`), and non-JSON prose responses.
- **Test 4 — Per-IP rate limit & hard daily spend cap:** Verifies `checkIpRateLimit()` blocks requests exceeding the window with a positive `retryAfterSeconds`, and `checkDailySpendCap()` / `recordDailySpend()` block calls once the daily USD cap is reached.

### 4. `src/lib/report-schema.test.ts` (2 tests)
- **Test 1 — Lead capture Zod validation:** Verifies `CreateReportRequestSchema` accepts valid lead + workload payloads and rejects malformed emails or empty workload arrays.
- **Test 2 — Public report PII stripping:** Verifies `toPublicReport()` strips `email`, `companyName`, `role`, and `spendBand` completely from the serialized `/r/[id]` payload while preserving deterministic cost results.
