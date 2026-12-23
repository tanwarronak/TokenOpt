# Architecture (`ARCHITECTURE.md`)

TokenOpt is a free, zero-login LLM API cost optimizer built for Meterline. The core architectural principle is **strict separation between AI extraction and deterministic financial math**: an LLM is used *only* to parse plain-English workload descriptions into a structured schema, while every dollar figure, model recommendation, and lever interaction is calculated by pure, unit-tested TypeScript.

---

## 1. System Diagram

```mermaid
flowchart TD
    U["Visitor (Browser)"] -->|"1. Plain-English text (<=2000 chars)"| API_IN["POST /api/intake (Serverless)"]
    U -->|"2. Manual workload edits (localStorage)"| CE["Pure TS Cost Engine (src/lib/cost-engine.ts)"]

    subgraph Guardrails["Abuse & Cost Safety Layer"]
        RL["Per-IP Rate Limiter"]
        CAP["Hard Daily Spend Cap (<= $5/day)"]
        ZOD["Zod Schema Validator"]
    end

    API_IN --> RL --> CAP -->|"10s timeout, JSON mode"| GEM["Gemini 3.5 Flash-Lite API"]
    GEM -->|"Raw JSON"| ZOD
    ZOD -->|"Valid lines + inferredFields"| REV["Review & Edit Panel (Before Cost Math)"]
    ZOD -->|"Error / Timeout / Cap Hit"| FB["Graceful Manual Form Fallback"]
    REV -->|"User confirms"| CE

    CE -->|"Instant deterministic breakdown"| UI["Results & Lever Waterfall UI"]
    UI -->|"3. Optional post-results lead save"| API_REP["POST /api/reports (Serverless)"]

    API_REP -->|"Rate limit + Honeypot + Zod"| DB["Postgres (Neon / Supabase)"]
    API_REP -->|"Async link email"| RES["Resend Transactional Email"]
    API_REP -->|"Returns /r/[id]"| U

    PUB["Shared Link Visitor (/r/[id])"] -->|"Server render"| PII["toPublicReport() PII Stripper"]
    DB --> PII --> PUB
    PUB -->|"Social crawler"| OG["Dynamic OG PNG (/r/[id]/opengraph-image)"]
```

---

## 2. Data Flow: Plain-English Input to Final Shareable Report

1. **Plain-English Extraction (Optional AI Step):**
   - The visitor enters a description (up to 2,000 characters) and submits it to `POST /api/intake`.
   - The server route enforces per-IP rate limiting (10 reqs / 10 min) and the hard daily spend cap (`DAILY_LLM_SPEND_CAP_USD`, clamped to `<= $5.00/day`).
   - Gemini 3.5 Flash-Lite (`temperature: 0.1`, `responseMimeType: "application/json"`, `maxOutputTokens: 1024`, `10s` timeout) extracts structured workload lines along with an `inferredFields` array listing every value it estimated.
   - `parseAndValidateIntakeResponse()` strips accidental markdown fences and validates every field and `modelId` against `MODEL_CATALOG` using Zod.
   - If the API key is missing, the cap is hit, or validation fails, the route returns `{ fallback: true, error }` and the UI smoothly directs the visitor to the manual form.
2. **Human Review Before Calculation:**
   - Extracted lines are displayed in an editable review panel with `"Inferred"` badges. No cost is calculated on AI-extracted lines until the user reviews and clicks **Confirm & Calculate Cost**.
3. **Deterministic Waterfall Calculation (Client + Server):**
   - `calculatePortfolioCost()` (`src/lib/cost-engine.ts`) runs purely in TypeScript using published rates from `src/lib/models.ts` (`PRICING_SOURCES.md` + `MODEL_TIERS.md`).
   - Levers execute in strict waterfall order on remaining spend: **1) Model Downgrade → 2) Prompt Caching → 3) Batch Pricing (respecting `stacksBatchWithCaching`) → 4) Smart Routing → 5) Meterline Committed Capacity (20%)**, proving zero double-counting.
   - Form state persists across reloads in `localStorage` (`tokenopt_workload_lines_v1`).
4. **Post-Results Lead Capture & Public Sharing:**
   - Only *after* seeing their breakdown can the visitor enter their email (plus optional company name, role, spend band) via `POST /api/reports`.
   - The server validates with Zod, rejects non-empty honeypot submissions, enforces a 5-per-10-min per-IP rate limit, stores the full lead + workload in Postgres (`reports` table), and dispatches a transactional email via Resend.
   - Visiting `/r/[id]` loads the record through `toPublicReport()`, which strips `email`, `companyName`, `role`, and `spendBand` before rendering the breakdown and generating a dynamic `1200×630` PNG social card at `/r/[id]/opengraph-image`.

---

## 3. Why We Chose This Stack

- **Next.js 15 (App Router) + TypeScript (strict):** One unified codebase for static landing UI, server-only API routes (`/api/intake`, `/api/reports`—keeping all API keys out of the client bundle), SSR public report pages (`/r/[id]`), and built-in `next/og` dynamic Open Graph image generation without external image services.
- **Tailwind CSS v4 + `lucide-react`:** Minimal CSS bundle, zero prebuilt dashboard template bloat, and strong Lighthouse mobile performance and accessibility.
- **Zod:** Single source of truth for validating untrusted LLM JSON output and lead-capture payloads at runtime with TypeScript type inference.
- **Vitest:** Fast, zero-config TypeScript unit testing for the deterministic cost engine, LLM schema parser, and PII sanitizer.
- **Postgres (`pg`) + Resend REST API:** Standard SQL storage compatible with Neon or Supabase free tiers (auto-initializing the `reports` table), and lightweight `fetch`-based email dispatch with zero heavy SDK overhead.
- **Gemini 3.5 Flash-Lite:** Low latency, native JSON output mode, and very low per-token cost (`~$0.004` conservative upper bound per extraction), keeping the `$5/day` safety cap trivially enforceable.

---

## 4. Bounding LLM Cost and Latency

| Control | Implementation | What Happens When Triggered |
| --- | --- | --- |
| **Hard daily spend cap** | `DAILY_LLM_SPEND_CAP_USD` (default `$2.00`, hard-clamped `<= $5.00` in `src/lib/rate-limit.ts`), recorded *before* dispatching external calls | Returns HTTP `503` with `{ fallback: true }` and switches the user to the manual form |
| **Per-IP rate limiting** | Sliding window: 10 reqs / 10 min on `/api/intake`; 5 reqs / 10 min on `/api/reports` | Returns HTTP `429` with `retryAfterSeconds` and manual fallback |
| **Input & output ceilings** | `INTAKE_MAX_INPUT_CHARS = 2000`, `maxOutputTokens = 1024` | Rejects oversized prompts at HTTP `400`; bounds worst-case token cost per call |
| **Strict timeout** | `AbortSignal.timeout(10_000)` on Gemini `fetch` | Returns HTTP `504` with `{ fallback: true }` after 10s so the UI never hangs |
| **Zero AI in cost math** | LLM is never called during form edits, recalculations, or `/r/[id]` views | Repeated edits cost `$0.00` and execute in `< 1 ms` |

---

## 5. What We Would Change to Handle 10,000 Reports/Day

At 10,000 reports/day (~7 reports/min average, ~50–100/min peak during a Hacker News or Product Hunt spike), the current MVP's single-instance assumptions would need five targeted upgrades:

1. **Distributed Rate Limiting & Spend Cap (Upstash Redis):** The current `Map` in `src/lib/rate-limit.ts` lives per serverless instance. At scale, move both the sliding-window IP counters and atomic daily spend counter (`INCRBYFLOAT` with midnight UTC TTL) into Redis so caps are globally consistent across all regions/lambdas.
2. **Connection Pooling & Read Replicas:** Route Postgres connections through PgBouncer / Neon's serverless HTTP pooler to prevent exhausting connection limits under concurrent serverless invocations.
3. **CDN Edge Caching for `/r/[id]` and OG Images:** Public reports are immutable once created. Adding `Cache-Control: public, s-maxage=86400, stale-while-revalidate=604800` on `/r/[id]` and `/r/[id]/opengraph-image` offloads 95%+ of viral social-share traffic to the CDN edge.
4. **Async Email Queue:** Decouple Resend email delivery from the `POST /api/reports` request path using a lightweight queue (e.g., Upstash QStash or Inngest) with retries so Resend latency or rate limits never delay returning the shareable URL.
5. **Versioned Pricing Snapshots in DB:** Store the `catalogVersion` (or per-model price snapshot) alongside `lines_json` in Postgres so historical `/r/[id]` links remain reproducible even when providers update prices later—and enable automated price-change alert re-runs.
