# TokenOpt — Free LLM API Cost Optimizer by Meterline

TokenOpt is a free, zero-login web app that helps engineering leads and technical founders audit their monthly LLM API spend across six providers (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq hosted open-weight models). Visitors can describe their workloads in plain English or enter monthly volumes directly to get an instant, deterministic breakdown across model downgrades, prompt caching, 24-hour batch pricing, smart routing, and Meterline committed capacity—plus a PII-stripped shareable report URL with a dynamic Open Graph savings card.

- **Live Deployed URL:** [https://tokenopt.campusloop.shop](https://tokenopt.campusloop.shop)
- **Demo Video:** [Watch 1-Min Walkthrough (Google Drive)](https://drive.google.com/file/d/1wjbWd9J0oHGTpim4LFwDYU5kdXyypqjL/view?usp=sharing)

---

## Screenshots

### 1. Hero & Plain-English AI Intake
![Hero and Plain-English AI Intake](./docs/screenshots/01-hero-ai-intake.png)

### 2. Multi-Line Workload Editor (`localStorage` Persisted)
![Multi-Line Workload Editor](./docs/screenshots/02-workload-editor.png)

### 3. Instant Cost Breakdown & Sequential Lever Waterfall
![Instant Cost Breakdown and Waterfall Chart](./docs/screenshots/03-cost-breakdown-waterfall.png)

### 4. Per-Workload Recommendations & Top 3 Qualifying Models
![Per-Workload Recommendations and Top 3 Models](./docs/screenshots/04-per-line-recommendations.png)

---

## Quick Start

### 1. Install & Run Locally

```bash
git clone <your-repo-url>
cd TokenOpt
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The deterministic calculator works out of the box with zero API keys (and falls back cleanly to the manual form when `GEMINI_API_KEY` is unset, and to a local `.data/dev-reports.json` file when `DATABASE_URL` is unset).

### 2. Environment Variables

Copy `.env.example` to `.env.local` (never commit `.env` or `.env.local`):

| Variable | Required? | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Optional (for AI intake) | Server-only Google Gemini API key for `POST /api/intake` |
| `DAILY_LLM_SPEND_CAP_USD` | Optional (default `2.00`) | Hard daily LLM spend ceiling in USD (clamped `<= 5.00`) |
| `DATABASE_URL` | Required in prod | Postgres connection string (Neon or Supabase) for saving leads & reports |
| `RESEND_API_KEY` | Required in prod | Resend API key for transactional report link emails |
| `RESEND_FROM_EMAIL` | Optional | Verified sender address (default `TokenOpt <onboarding@resend.dev>`) |
| `NEXT_PUBLIC_APP_URL` | Required in prod | Public origin (e.g. `https://tokenopt.vercel.app`) for share URLs & OG metadata |

### 3. Run Verification Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

### 4. Deploy (Vercel)

1. Push this repo to GitHub and import it in Vercel.
2. Add the environment variables above in **Project Settings → Environment Variables**.
3. Deploy—the `reports` table is created automatically in Postgres on first write (`CREATE TABLE IF NOT EXISTS`).

---

## Decisions (5 Key Trade-Offs)

1. **Deterministic waterfall in TypeScript instead of LLM-generated recommendations:**
   We kept the LLM strictly inside `POST /api/intake` to extract structured fields, and wrote all pricing math in pure TypeScript (`src/lib/cost-engine.ts`). Trade-off: less conversational prose per recommendation, in exchange for 100% reproducible, unit-tested math that never hallucinates prices or double-counts levers.
2. **Sequential lever waterfall (`Downgrade → Caching → Batch → Routing → Meterline 20%`) over independent per-lever totals:**
   Showing each lever independently makes headline numbers look bigger, but misleads engineers by double-counting caching on a model we just recommended replacing. Applying each lever strictly to remaining spend (and respecting each provider's `stacksBatchWithCaching` rule) produces smaller, honest numbers that engineers actually trust.
3. **Mandatory human review with `"Inferred"` badges before calculating AI-extracted workloads:**
   Instead of jumping straight from a plain-English paragraph to a dollar figure, we pause on an editable review panel highlighting every AI-guessed token count or share. Trade-off: one extra click, in exchange for preventing wildly wrong cost estimates caused by silent LLM assumptions.
4. **Publicly priced Groq open-weight SKUs (`GPT-OSS 120B`, `GPT-OSS 20B`, `Qwen 3.8 27B`) over enterprise-only Llama tiers:**
   Every price in `MODEL_CATALOG` must trace to an official public pricing URL (`PRICING_SOURCES.md`). Because Meta Llama hosted tiers on Groq moved to custom/enterprise pricing, we selected Groq's publicly listed open-weight models rather than guessing unverifiable rates.
5. **In-memory rate limiting + Postgres auto-schema for MVP speed over Redis + Prisma migrations:**
   For a 6-day MVP, `pg` with parameterized SQL and an in-memory sliding-window limiter + daily spend cap avoids extra infrastructure setup while still enforcing per-IP limits and the `$5/day` cap. Trade-off: rate limits are per-serverless-instance until moved to Upstash Redis at scale (detailed in `ARCHITECTURE.md`).

---

## Documentation Index

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System diagram, data flow, cost/latency guardrails, and 10k/day scaling plan
- [TESTS.md](./TESTS.md) — Inventory of all 14 automated unit tests and how to run them
- [PRICING_SOURCES.md](./PRICING_SOURCES.md) — Official pricing URLs and check dates for all 18 models
- [MODEL_TIERS.md](./MODEL_TIERS.md) — Task quality tiers backed by public benchmarks
- [PROMPTS.md](./PROMPTS.md) — Full Gemini extraction prompt, Zod schema, and iteration notes
- [BUILD_LOG.md](./BUILD_LOG.md) — Daily engineering log across all 6 days
- [GTM.md](./GTM.md) | [UNIT_ECONOMICS.md](./UNIT_ECONOMICS.md) | [LANDING_COPY.md](./LANDING_COPY.md) | [METRICS.md](./METRICS.md)
