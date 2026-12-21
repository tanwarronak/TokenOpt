import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { Pool } from "pg";
import {
  PublicReport,
  ReportIntent,
  SpendBand,
  StoredReportRecord,
  toPublicReport,
} from "./report-schema";
import { WorkloadLineInput, calculatePortfolioCost } from "./cost-engine";

let pool: Pool | null = null;
let schemaInitialized = false;

const LOCAL_FALLBACK_FILE = path.join(process.cwd(), ".data", "dev-reports.json");

function getDatabaseUrl(): string | null {
  const url = process.env.DATABASE_URL?.trim();
  return url && url.length > 0 ? url : null;
}

function getPool(): Pool {
  if (!pool) {
    const connectionString = getDatabaseUrl();
    if (!connectionString) {
      throw new Error("DATABASE_URL is not configured");
    }
    const isLocalhost =
      connectionString.includes("localhost") ||
      connectionString.includes("127.0.0.1");

    pool = new Pool({
      connectionString,
      max: 5,
      ssl: isLocalhost ? undefined : { rejectUnauthorized: false },
    });
  }
  return pool;
}

async function ensureSchema(): Promise<void> {
  if (schemaInitialized) return;
  const db = getPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      email TEXT NOT NULL,
      company_name TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT '',
      spend_band TEXT,
      intent TEXT NOT NULL DEFAULT 'save_report',
      lines_json JSONB NOT NULL,
      current_monthly_cost DOUBLE PRECISION NOT NULL,
      optimised_monthly_cost DOUBLE PRECISION NOT NULL,
      annual_savings DOUBLE PRECISION NOT NULL
    );
  `);
  schemaInitialized = true;
}

function generateReportId(): string {
  return crypto.randomBytes(6).toString("base64url");
}

async function readLocalFallbackStore(): Promise<Record<string, StoredReportRecord>> {
  try {
    const raw = await fs.readFile(LOCAL_FALLBACK_FILE, "utf8");
    return JSON.parse(raw) as Record<string, StoredReportRecord>;
  } catch {
    return {};
  }
}

async function writeLocalFallbackStore(
  store: Record<string, StoredReportRecord>
): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_FALLBACK_FILE), { recursive: true });
  await fs.writeFile(LOCAL_FALLBACK_FILE, JSON.stringify(store, null, 2), "utf8");
}

export interface SaveReportInput {
  email: string;
  companyName: string;
  role: string;
  spendBand: SpendBand | null;
  intent: ReportIntent;
  lines: WorkloadLineInput[];
}

export async function saveReport(
  input: SaveReportInput
): Promise<{ record: StoredReportRecord; storage: "postgres" | "local_dev" }> {
  const id = generateReportId();
  const createdAt = new Date().toISOString();
  const portfolio = calculatePortfolioCost(input.lines);

  const record: StoredReportRecord = {
    id,
    createdAt,
    email: input.email,
    companyName: input.companyName,
    role: input.role,
    spendBand: input.spendBand,
    intent: input.intent,
    lines: input.lines,
    currentMonthlyCost: portfolio.currentMonthlyCost,
    optimisedMonthlyCost: portfolio.optimisedWithMeterlineCost,
    annualSavings: portfolio.totalAnnualSavings,
  };

  if (getDatabaseUrl()) {
    await ensureSchema();
    const db = getPool();
    await db.query(
      `
      INSERT INTO reports (
        id, created_at, email, company_name, role, spend_band, intent,
        lines_json, current_monthly_cost, optimised_monthly_cost, annual_savings
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, $11)
      `,
      [
        record.id,
        record.createdAt,
        record.email,
        record.companyName,
        record.role,
        record.spendBand,
        record.intent,
        JSON.stringify(record.lines),
        record.currentMonthlyCost,
        record.optimisedMonthlyCost,
        record.annualSavings,
      ]
    );
    return { record, storage: "postgres" };
  }

  // Local dev fallback when DATABASE_URL is not set yet
  const store = await readLocalFallbackStore();
  store[record.id] = record;
  await writeLocalFallbackStore(store);
  return { record, storage: "local_dev" };
}

/**
 * Loads a saved report by ID and ALWAYS strips PII before returning.
 */
export async function getPublicReportById(
  id: string
): Promise<PublicReport | null> {
  if (!/^[A-Za-z0-9_-]{4,32}$/.test(id)) {
    return null;
  }

  if (getDatabaseUrl()) {
    await ensureSchema();
    const db = getPool();
    const res = await db.query<{
      id: string;
      created_at: Date | string;
      email: string;
      company_name: string;
      role: string;
      spend_band: SpendBand | null;
      intent: ReportIntent;
      lines_json: WorkloadLineInput[];
      current_monthly_cost: number;
      optimised_monthly_cost: number;
      annual_savings: number;
    }>(
      `SELECT id, created_at, email, company_name, role, spend_band, intent,
              lines_json, current_monthly_cost, optimised_monthly_cost, annual_savings
       FROM reports WHERE id = $1 LIMIT 1`,
      [id]
    );

    const row = res.rows[0];
    if (!row) return null;

    const record: StoredReportRecord = {
      id: row.id,
      createdAt:
        row.created_at instanceof Date
          ? row.created_at.toISOString()
          : String(row.created_at),
      email: row.email,
      companyName: row.company_name,
      role: row.role,
      spendBand: row.spend_band,
      intent: row.intent,
      lines: row.lines_json,
      currentMonthlyCost: row.current_monthly_cost,
      optimisedMonthlyCost: row.optimised_monthly_cost,
      annualSavings: row.annual_savings,
    };

    return toPublicReport(record);
  }

  const store = await readLocalFallbackStore();
  const record = store[id];
  return record ? toPublicReport(record) : null;
}
