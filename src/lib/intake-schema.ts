import { z } from "zod";
import { MODEL_CATALOG, TaskType } from "./models";
import { QualityRequirement, WorkloadLineInput } from "./cost-engine";

export const INTAKE_MAX_INPUT_CHARS = 2000;

const VALID_MODEL_IDS = new Set(MODEL_CATALOG.map((m) => m.id));

export const INFERRED_FIELD_KEYS = [
  "modelId",
  "requestsPerMonth",
  "avgInputTokens",
  "avgOutputTokens",
  "taskType",
  "qualityRequirement",
  "repeatedPrefixShare",
  "batchableShare",
] as const;

export type InferredFieldKey = (typeof INFERRED_FIELD_KEYS)[number];

export const IntakeExtractedLineSchema = z.object({
  label: z.string().trim().min(1).max(80),
  modelId: z
    .string()
    .refine((id) => VALID_MODEL_IDS.has(id), {
      message: "Unknown modelId not in catalog",
    }),
  requestsPerMonth: z.number().finite().min(0).max(1_000_000_000),
  avgInputTokens: z.number().finite().min(1).max(2_000_000),
  avgOutputTokens: z.number().finite().min(0).max(500_000),
  taskType: z.enum([
    "chat",
    "classification",
    "summarisation",
    "code",
    "rag",
    "agentic",
  ] satisfies [TaskType, ...TaskType[]]),
  qualityRequirement: z.enum([
    "must_stay_frontier",
    "good_enough",
    "cheapest_that_works",
  ] satisfies [QualityRequirement, ...QualityRequirement[]]),
  repeatedPrefixShare: z.number().finite().min(0).max(1),
  batchableShare: z.number().finite().min(0).max(1),
  inferredFields: z.array(z.enum(INFERRED_FIELD_KEYS)).default([]),
});

export const IntakeLLMResponseSchema = z.object({
  lines: z.array(IntakeExtractedLineSchema).min(1).max(10),
});

export type IntakeExtractedLine = z.infer<typeof IntakeExtractedLineSchema>;
export type IntakeLLMResponse = z.infer<typeof IntakeLLMResponseSchema>;

export interface ExtractedWorkloadLine extends WorkloadLineInput {
  inferredFields: InferredFieldKey[];
}

export type ParseIntakeResult =
  | { ok: true; lines: ExtractedWorkloadLine[] }
  | { ok: false; error: string };

/**
 * Builds the system prompt for Gemini structured JSON extraction.
 * Kept in code and mirrored in PROMPTS.md.
 */
export function buildIntakeSystemPrompt(): string {
  const catalogSummary = MODEL_CATALOG.map(
    (m) => `- "${m.id}": ${m.name} (${m.providerLabel}, ${m.sizeTier})`
  ).join("\n");

  return `You are a structured workload extractor for an LLM API cost calculator.
Your ONLY job is to convert a user's plain-English description of their LLM usage into a JSON object matching the exact schema below. Do NOT calculate costs or give advice.

Allowed modelId values (pick the closest match when the user names a model family like "GPT-4" or "Claude"):
${catalogSummary}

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
Return ONLY valid JSON with no markdown fences or extra commentary.`;
}

/**
 * Strips optional markdown code fences and validates LLM JSON output against IntakeLLMResponseSchema.
 */
export function parseAndValidateIntakeResponse(
  rawText: string
): ParseIntakeResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: false, error: "Empty response from AI extractor." };
  }

  // Strip ```json ... ``` or ``` ... ``` if the model wrapped its output
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(unfenced);
  } catch {
    return { ok: false, error: "AI returned invalid JSON." };
  }

  const validated = IntakeLLMResponseSchema.safeParse(parsedJson);
  if (!validated.success) {
    const issue = validated.error.issues[0];
    return {
      ok: false,
      error: `AI output failed schema validation: ${issue?.path.join(".") || "root"} (${issue?.message || "invalid"})`,
    };
  }

  const lines: ExtractedWorkloadLine[] = validated.data.lines.map(
    (line, idx) => ({
      id: `ai-line-${Date.now()}-${idx}`,
      label: line.label,
      modelId: line.modelId,
      requestsPerMonth: Math.round(line.requestsPerMonth),
      avgInputTokens: Math.round(line.avgInputTokens),
      avgOutputTokens: Math.round(line.avgOutputTokens),
      taskType: line.taskType,
      qualityRequirement: line.qualityRequirement,
      repeatedPrefixShare: line.repeatedPrefixShare,
      batchableShare: line.batchableShare,
      inferredFields: line.inferredFields,
    })
  );

  return { ok: true, lines };
}

