/**
 * In-memory per-IP sliding-window rate limiter and hard daily LLM spend cap.
 * Note: In a multi-instance serverless deployment, replace this store with
 * Upstash Redis / Postgres for cross-instance enforcement (documented in ARCHITECTURE.md).
 */

export const HARD_MAX_DAILY_CAP_USD = 5.0;
export const DEFAULT_DAILY_CAP_USD = 2.0;

// Conservative per-call upper-bound estimate for Gemini 2.5 Flash (~1500 in + 1024 out tokens)
export const ESTIMATED_MAX_CALL_COST_USD = 0.004;

interface RateBucket {
  timestamps: number[];
}

const ipBuckets = new Map<string, RateBucket>();

interface DailySpendState {
  utcDate: string;
  spentUsd: number;
  requestCount: number;
}

let dailySpend: DailySpendState = {
  utcDate: new Date().toISOString().slice(0, 10),
  spentUsd: 0,
  requestCount: 0,
};

function currentUtcDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function rollDailySpendIfNeeded(): void {
  const today = currentUtcDate();
  if (dailySpend.utcDate !== today) {
    dailySpend = {
      utcDate: today,
      spentUsd: 0,
      requestCount: 0,
    };
  }
}

export function getConfiguredDailyCapUsd(): number {
  const raw = process.env.DAILY_LLM_SPEND_CAP_USD;
  if (!raw) return DEFAULT_DAILY_CAP_USD;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_DAILY_CAP_USD;
  return Math.min(HARD_MAX_DAILY_CAP_USD, parsed);
}

export function checkIpRateLimit(
  ip: string,
  limit = 10,
  windowMs = 10 * 60 * 1000,
  now = Date.now()
): { allowed: boolean; retryAfterSeconds: number } {
  const bucket = ipBuckets.get(ip) ?? { timestamps: [] };
  const cutoff = now - windowMs;
  bucket.timestamps = bucket.timestamps.filter((ts) => ts > cutoff);

  if (bucket.timestamps.length >= limit) {
    const oldest = bucket.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    ipBuckets.set(ip, bucket);
    return { allowed: false, retryAfterSeconds };
  }

  bucket.timestamps.push(now);
  ipBuckets.set(ip, bucket);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function checkDailySpendCap(
  estimatedCostUsd = ESTIMATED_MAX_CALL_COST_USD
): { allowed: boolean; spentUsd: number; capUsd: number } {
  rollDailySpendIfNeeded();
  const capUsd = getConfiguredDailyCapUsd();
  const allowed = dailySpend.spentUsd + estimatedCostUsd <= capUsd;
  return { allowed, spentUsd: dailySpend.spentUsd, capUsd };
}

export function recordDailySpend(costUsd = ESTIMATED_MAX_CALL_COST_USD): void {
  rollDailySpendIfNeeded();
  dailySpend.spentUsd += Math.max(0, costUsd);
  dailySpend.requestCount += 1;
}

/** Test-only helper to reset in-memory rate-limit & spend state. */
export function _resetRateLimitStateForTests(): void {
  ipBuckets.clear();
  dailySpend = {
    utcDate: currentUtcDate(),
    spentUsd: 0,
    requestCount: 0,
  };
}

