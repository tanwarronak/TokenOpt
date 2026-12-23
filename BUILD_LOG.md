# Build Log

## Day 1 — 2026-12-18
**Hours worked:** 2
**Shipped today:** Scaffolded TokenOpt (Next.js 15 App Router, TypeScript strict mode, Tailwind CSS v4, Vitest, Zod), added `.github/workflows/ci.yml` (lint, type-check, test), researched official API pricing & benchmark tiers across 6 providers (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Groq), and created `src/lib/models.ts`, `src/lib/models.test.ts`, `PRICING_SOURCES.md`, and `MODEL_TIERS.md`.
**Learned:** Provider caching and batching rules differ sharply—Anthropic stacks 50% batch discounts with prompt caching while OpenAI/Gemini/Groq treat them separately, and DeepSeek prices off-peak windows 50% lower than peak UTC hours. Modeling `stacksBatchWithCaching` explicitly in `ModelSpec` will prevent double-counting in Day 2's cost engine.
**Stuck on:** Meta Llama models on Groq now use custom/enterprise tiers instead of public per-token rates, so I chose Groq's publicly priced open-weight models (`GPT-OSS 120B`, `GPT-OSS 20B`, `Qwen 3.8 27B`) to keep every price verifiable against an official pricing page.
**Tomorrow:** Build the pure TypeScript deterministic cost engine (`src/lib/cost-engine.ts`) with 6+ unit tests proving zero double-counting, build the multi-line workload input form with `localStorage` persistence, and send outreach messages to book 3 real customer conversations.

## Day 2 — 2026-12-19
**Hours worked:** 3
**Shipped today:** Built the deterministic TypeScript cost engine (`src/lib/cost-engine.ts`) with 6 unit tests (`src/lib/cost-engine.test.ts`) proving levers never double-count, plus the multi-line workload form (`src/components/WorkloadForm.tsx`) with `localStorage` persistence and instant cost breakdown (`src/components/CostBreakdown.tsx`) in Next.js App Router. Also built my target list for customer outreach.
**Learned:** How Next.js App Router works (first time using it), and how prompt caching (minimum cacheable token thresholds + read/write rates) and 24-hour batch pricing discounts interact in a sequential waterfall so savings aren't double-counted.
**Stuck on:** Getting replies and scheduling the 3 real customer conversations with people who pay for LLM APIs.
**Tomorrow:** Follow up on customer outreach to book the 3 interviews, and implement the plain-English AI intake feature (`/api/intake` with schema validation, fallback to the manual form, and `PROMPTS.md`).

## Day 3 — 2026-12-20
**Hours worked:** 1.5
**Shipped today:** Built the plain-English AI intake feature (`POST /api/intake` using Gemini 2.5 Flash, Zod schema validation in `src/lib/intake-schema.ts`, per-IP rate limiting + hard daily spend cap in `src/lib/rate-limit.ts`, and the review-before-calculate UI with "Inferred" badges and manual fallback in `src/components/PlainEnglishIntake.tsx`), added 4 unit tests (`src/lib/intake-schema.test.ts`), and documented prompts in `PROMPTS.md`. Also completed my first real customer conversation (a user building websites with OpenAI Codex).
**Learned:** How to configure and safely use Gemini API keys server-side without exposing secrets in the client bundle or git, and how real developers actually use LLM tools like OpenAI Codex in their workflow.
**Stuck on:** Waiting for replies to schedule the remaining 2 customer conversations.
**Tomorrow:** Follow up to book the remaining 2 customer interviews, and build lead capture, backend storage, transactional email, and shareable report URLs with dynamic Open Graph images.

## Day 4 — 2026-12-21
**Hours worked:** 1
**Shipped today:** Built post-results lead capture (`src/components/LeadCaptureCard.tsx`), Postgres report storage with local dev fallback (`src/lib/db.ts`), Resend transactional email (`src/lib/email.ts`), `POST /api/reports` with per-IP rate limiting and honeypot check (`src/app/api/reports/route.ts`), public PII-stripped report pages (`/r/[id]`), dynamic Open Graph images (`src/app/r/[id]/opengraph-image.tsx`), and 2 PII-stripping/schema unit tests (`src/lib/report-schema.test.ts`).
**Learned:** How Next.js App Router generates dynamic Open Graph social preview PNGs on demand using `next/og` (`ImageResponse`), and how to enforce PII stripping at the data-access layer (`toPublicReport`) so email and company name never leak on public URLs.
**Stuck on:** Nothing blocking today.
**Tomorrow:** Deploy live (Vercel + Postgres + Resend), verify Lighthouse mobile scores, finish the remaining 2 customer conversations, and write the required engineering & entrepreneurial docs (`ARCHITECTURE.md`, `TESTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `LANDING_COPY.md`, `METRICS.md`).

## Day 5 — 2026-12-22
**Hours worked:** 2.5
**Shipped today:** Wrote all required engineering and entrepreneurial docs (`ARCHITECTURE.md`, `TESTS.md`, `README.md` with 5 trade-offs, `GTM.md`, `UNIT_ECONOMICS.md`, `LANDING_COPY.md`, and `METRICS.md`), added the mocked social proof block and 5-question accessible FAQ (`src/components/LandingFaqAndProof.tsx`) to the landing page, and configured `metadataBase` in `src/app/layout.tsx` for Open Graph URLs. Verified all 14 tests, lint, type-check, and production build pass.
**Learned:** Working backwards from `$1M ARR` in `UNIT_ECONOMICS.md` made it obvious why DAU is the wrong metric for a quarterly cost-audit tool—qualified `>$1,000/mo` savings leads per week is what actually connects product usage to Meterline's revenue. Also learned how Next.js uses `metadataBase` to resolve relative OG image URLs cleanly in production.
**Stuck on:** Still following up to complete the remaining 2 real customer conversations and waiting to wire up production Postgres + Resend env vars on Vercel tomorrow.
**Tomorrow:** Deploy live on Vercel with Postgres and Resend, run Lighthouse mobile checks (`Performance >= 85`, `Accessibility >= 90`, `Best Practices >= 90`), capture 3+ screenshots and a short demo video for `README.md`, write `CUSTOMER_CONVERSATIONS.md` from my real interview notes, and finish `RETRO.md` + Day 6 build log.

## Day 6 — 2026-12-23
**Hours worked:** 3
**Shipped today:** Configured live `.env` keys (Gemini, Supabase Postgres, Resend), debugged and fixed the `gemini-2.5-flash` 404 deprecation by upgrading `POST /api/intake` to `gemini-3.5-flash-lite` (verified live extraction working), redesigned the entire app in high-contrast dark mode (`Plus Jakarta Sans` + `JetBrains Mono` `tabular-nums`, sticky navbar, 3 one-click intake presets, segmented quality pills, screenshot-ready Annual Savings hero card, and dark `/r/[id]` share page), and wrote `CUSTOMER_CONVERSATIONS.md` and `RETRO.md`.
**Learned:** How to configure Supabase's Transaction Pooler URI (`port 6543`) for `pg`, how to diagnose masked upstream API errors (`HTTP 404` model deprecation behind a `502` fallback) without printing secrets, and how dark-mode FinOps typography (`tabular-nums`) dramatically improves visual polish.
**Stuck on:** Only 1 of 3 customer outreach targets (Aditya Chauhan) completed a conversation in time; rather than fabricating the other two, I documented Conversation 1 honestly and noted the remaining outreach status transparently.
**Tomorrow:** Push final commits to GitHub (verify green CI), deploy live on Vercel, run Lighthouse mobile audit, and add live URL + screenshots + demo video to `README.md`.
