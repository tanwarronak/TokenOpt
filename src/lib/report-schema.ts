import { z } from "zod";
import {
  PortfolioCostResult,
  QualityRequirement,
  WorkloadLineInput,
  calculatePortfolioCost,
} from "./cost-engine";
import { MODEL_CATALOG, TaskType } from "./models";

const VALID_MODEL_IDS = new Set(MODEL_CATALOG.map((m) => m.id));

export const SPEND_BANDS = [
  "< $1k/mo",
  "$1k – $5k/mo",
  "$5k – $25k/mo",
  "$25k – $100k/mo",
  "$100k+/mo",
] as const;

export type SpendBand = (typeof SPEND_BANDS)[number];

export const REPORT_INTENTS = [
  "save_report",
  "book_call",
  "price_alert",
] as const;

export type ReportIntent = (typeof REPORT_INTENTS)[number];

export const WorkloadLineSchema = z.object({
  id: z.string().trim().min(1).max(80),
  label: z.string().trim().min(1).max(100),
  modelId: z.string().refine((id) => VALID_MODEL_IDS.has(id), {
    message: "Unknown modelId",
  }),
  requestsPerMonth: z.number().finite().min(0).max(1_000_000_000),
  avgInputTokens: z.number().finite().min(0).max(2_000_000),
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
});

export const CreateReportRequestSchema = z.object({
  email: z.string().trim().email("Please enter a valid work email.").max(160),
  companyName: z.string().trim().max(120).optional().default(""),
  role: z.string().trim().max(100).optional().default(""),
  spendBand: z.enum(SPEND_BANDS).optional(),
  intent: z.enum(REPORT_INTENTS).default("save_report"),
  /** Honeypot field for bot detection; legitimate users leave this empty. */
  website: z.string().max(200).optional().default(""),
  lines: z.array(WorkloadLineSchema).min(1).max(10),
});

export type CreateReportRequest = z.infer<typeof CreateReportRequestSchema>;

export interface StoredReportRecord {
  id: string;
  createdAt: string;
  email: string;
  companyName: string;
  role: string;
  spendBand: SpendBand | null;
  intent: ReportIntent;
  lines: WorkloadLineInput[];
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  annualSavings: number;
}

/**
 * Public-facing report payload.
 * NEVER includes email, companyName, role, or spendBand.
 */
export interface PublicReport {
  id: string;
  createdAt: string;
  lines: WorkloadLineInput[];
  result: PortfolioCostResult;
}

/**
 * Strips all PII (email, companyName, role, spendBand) and deterministically
 * computes the portfolio cost breakdown for public viewing at /r/[id].
 */
export function toPublicReport(record: StoredReportRecord): PublicReport {
  return {
    id: record.id,
    createdAt: record.createdAt,
    lines: record.lines,
    result: calculatePortfolioCost(record.lines),
  };
}
