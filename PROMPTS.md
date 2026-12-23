# LLM Prompts & Output Schema (`PROMPTS.md`)

TokenOpt uses an LLM **only** for the Plain-English Intake feature (`POST /api/intake` via `src/lib/intake-schema.ts`). All cost math, model downgrade rankings, caching/batching interactions, and recommendations are 100% deterministic TypeScript in `src/lib/cost-engine.ts`.

---

## Model & Parameters
- **Model:** `gemini-3.5-flash-lite` (Google Gemini REST API)
- **Temperature:** `0.1` (low variance for deterministic field extraction)
- **Response MIME type:** `application/json`
- **Max output tokens:** `1024`
- **Timeout:** `10,000 ms` (`AbortSignal.timeout(10_000)`)
- **Max user input:** `2,000` characters

---

## Full System Prompt

Generated dynamically in `buildIntakeSystemPrompt()` (`src/lib/intake-schema.ts`) so the allowed `modelId` list always stays in sync with `MODEL_CATALOG`:

```text
You are a structured workload extractor for an LLM API cost calculator.
Your ONLY job is to convert a user's plain-English description of their LLM usage into a JSON object matching the exact schema below. Do NOT calculate costs or give advice.

Allowed modelId values (pick the closest match when the user names a model family like "GPT-4" or "Claude"):
<list of all 18 model IDs, names, providers, and size tiers from MODEL_CATALOG>

Output JSON schema:
{
  "lines": [
    {
      "label": "short descriptive name (e.g. Support Chat Bot)",
      "modelId": "exact modelId from the list above",
      "requestsPerMonth": number (>= 0),
      "avgInputTokens": number (>= 1),
      "avgOutputTokens": number (>= 0),
      "taskType": "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic",
      "qualityRequirement": "must_stay_frontier" | "good_enough" | "cheapest_that_works",
      "repeatedPrefixShare": number between 0 and 1,
      "batchableShare": number between 0 and 1,
      "inferredFields": array of field names from ["modelId","requestsPerMonth","avgInputTokens","avgOutputTokens","taskType","qualityRequirement","repeatedPrefixShare","batchableShare"] that you had to estimate or assume because the user did not state them explicitly
    }
  ]
}

Estimation rules when values are omitted:
- "long system prompt" -> repeatedPrefixShare ~0.6, avgInputTokens ~2500.
- "nightly" / "batch" / "offline" / "async" -> batchableShare ~0.9.
- Real-time user-facing chat -> batchableShare 0.0 to 0.1.
- Classification / tagging -> avgInputTokens ~800, avgOutputTokens ~100, qualityRequirement "cheapest_that_works".
- Chat / RAG -> avgInputTokens ~1800, avgOutputTokens ~400, qualityRequirement "good_enough".
- Code / Agentic -> avgInputTokens ~3000, avgOutputTokens ~800, qualityRequirement "must_stay_frontier".
- Always include every estimated or defaulted field in "inferredFields".
Return ONLY valid JSON with no markdown fences or extra commentary.
```

---

## Zod Validation Schema (`src/lib/intake-schema.ts`)

Every LLM response is parsed and validated in code before reaching the UI:

```ts
export const IntakeExtractedLineSchema = z.object({
  label: z.string().trim().min(1).max(80),
  modelId: z.string().refine((id) => VALID_MODEL_IDS.has(id), {
    message: "Unknown modelId not in catalog",
  }),
  requestsPerMonth: z.number().finite().min(0).max(1_000_000_000),
  avgInputTokens: z.number().finite().min(1).max(2_000_000),
  avgOutputTokens: z.number().finite().min(0).max(500_000),
  taskType: z.enum(["chat", "classification", "summarisation", "code", "rag", "agentic"]),
  qualityRequirement: z.enum(["must_stay_frontier", "good_enough", "cheapest_that_works"]),
  repeatedPrefixShare: z.number().finite().min(0).max(1),
  batchableShare: z.number().finite().min(0).max(1),
  inferredFields: z.array(z.enum(INFERRED_FIELD_KEYS)).default([]),
});
```

---

## Why We Wrote It This Way
1. **Dynamic catalog injection:** Injecting `MODEL_CATALOG` IDs directly into the system prompt prevents the model from hallucinating deprecated or unpriced model names like `"gpt-4o"` or `"claude-3.5-sonnet"` when our deterministic catalog uses current 2026-12-18 SKUs.
2. **Explicit `inferredFields` array:** Users rarely know their exact average token counts or repeated prefix percentage. Asking the LLM to self-report which fields it estimated lets the UI display `"Inferred"` badges and require user review **before** any cost is calculated.
3. **Strict separation of concerns:** The prompt explicitly forbids the LLM from calculating costs or giving recommendations so all financial math stays deterministic and testable.

## What We Tried That Didn't Work
1. **Unconstrained model names without catalog injection:** Early testing with generic descriptions like `"GPT-4-class models"` caused the LLM to return `"gpt-4"` or `"gpt-4-turbo"`, which failed our strict `MODEL_CATALOG` lookup. Adding the explicit allowed `modelId` list + `"pick the closest match"` rule resolved this.
2. **Relying solely on `JSON.parse` without markdown fence stripping:** Even with `responseMimeType: "application/json"`, LLMs occasionally wrap JSON in ```` ```json ... ``` ```` blocks. Adding deterministic fence stripping in `parseAndValidateIntakeResponse` before `JSON.parse` and Zod validation eliminated spurious parse failures.

