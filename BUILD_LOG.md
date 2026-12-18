# Build Log

## Day 1 — 2026-12-18
**Hours worked:** 2
**Shipped today:** Scaffolded TokenOpt (Next.js 15 App Router, TypeScript strict mode, Tailwind CSS v4, Vitest, Zod), added `.github/workflows/ci.yml` (lint, type-check, test), researched official API pricing & benchmark tiers across 6 providers (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Groq), and created `src/lib/models.ts`, `src/lib/models.test.ts`, `PRICING_SOURCES.md`, and `MODEL_TIERS.md`.
**Learned:** Provider caching and batching rules differ sharply—Anthropic stacks 50% batch discounts with prompt caching while OpenAI/Gemini/Groq treat them separately, and DeepSeek prices off-peak windows 50% lower than peak UTC hours. Modeling `stacksBatchWithCaching` explicitly in `ModelSpec` will prevent double-counting in Day 2's cost engine.
**Stuck on:** Meta Llama models on Groq now use custom/enterprise tiers instead of public per-token rates, so I chose Groq's publicly priced open-weight models (`GPT-OSS 120B`, `GPT-OSS 20B`, `Qwen 3.8 27B`) to keep every price verifiable against an official pricing page.
**Tomorrow:** Build the pure TypeScript deterministic cost engine (`src/lib/cost-engine.ts`) with 6+ unit tests proving zero double-counting, build the multi-line workload input form with `localStorage` persistence, and send outreach messages to book 3 real customer conversations.
