# Go-To-Market Plan (`GTM.md`)

## Exact Target User
**VP of Engineering, Head of AI, or Technical Co-Founder/CTO at a Seed to Series B B2B SaaS company (10–80 employees)** spending **$3,000–$40,000/month** on OpenAI or Anthropic APIs across 2–6 production features (support bots, extraction pipelines, RAG search, nightly summarisation). They have product-market fit, no dedicated FinOps engineer, and shipped v1 on a single frontier model to move fast.

## The Trigger Moment
On the 1st of the month, their finance lead or CFO forwards the OpenAI/Anthropic invoice—up 35% month-over-month—and asks, *"Why did our AI bill hit $14k, and can we cut it in half before board prep?"* The engineering lead opens a browser and searches: **"OpenAI API cost calculator"**, **"cheaper alternative to Claude Opus for classification"**, **"prompt caching vs batch API savings"**, or **"how to reduce LLM API bill without hurting quality."**

## Where They Spend Time Online
- **Communities:** Hacker News (`Show HN`), `r/LocalLLaMA`, `r/MachineLearning`, `r/SaaS`, Latent Space Discord, MLOps Community Slack, and YC Bookface / founder Slacks.
- **Newsletters:** *TLDR AI*, *Latent Space*, *The Pragmatic Engineer*, *Ahead of AI* (Sebastian Raschka), and *Ben's Bites*.
- **X (Twitter):** AI infrastructure & eval lists (Simon Willison, Hamel Husain, Swyx, OpenRouter/LiteLLM threads, provider pricing-drop threads).

## First 100 Users in 30 Days ($0 Paid Budget)
1. **Days 1–7 — Launch on `Show HN` + `r/SaaS` + `r/LocalLLaMA` (Target: 35–45 users):** Publish a transparent technical post titled *"Show HN: TokenOpt – Deterministic LLM cost audit that won't double-count caching, batching, and downgrades."* Link directly to the open-source `cost-engine.ts` and `PRICING_SOURCES.md` so skeptical engineers trust the math.
2. **Days 8–14 — Price-Drop Newsjacking & Benchmarks on X/LinkedIn (Target: 20–25 users):** Post 3 teardown threads auditing real, anonymized production patterns (e.g., *"Why running 200k nightly ticket tags on Opus costs $1,100/mo vs $42/mo with downgrade + batching"*), ending with a live `/r/[id]` shareable report link whose dynamic OG card displays the savings figure.
3. **Days 15–21 — Direct Founder & Eng-Lead Outreach (Target: 20–25 users):** Send 60 personalized Loom/DM messages to technical founders in MLOps Slack, Latent Space Discord, and recent YC/Product Hunt AI launches—offering a pre-filled TokenOpt report based on their public product workflow.
4. **Days 22–30 — Product Hunt Launch + Newsletter Pitches (Target: 20+ users):** Launch on Product Hunt with the live calculator and shareable report loop; pitch the deterministic pricing table (`PRICING_SOURCES.md`) to *TLDR AI* and *Latent Space* curators as a free developer utility.

## One Distribution Channel Only Meterline Could Use
**Meterline's existing routing-gateway telemetry & customer base ("Monthly Waste Benchmark Reports"):** Because Meterline already routes live API traffic and sells committed capacity, Meterline can publish anonymized quarterly *State of LLM Spend* benchmarks (e.g., *"68% of classification calls still hit frontier models"*) and embed a one-click **"Benchmark your bill against Meterline's gateway data"** CTA directly inside Meterline's billing dashboard, sales follow-ups, and outbound prospect emails—turning every cold sales email into a free self-serve audit.

## What Good Week-1 Numbers Look Like
- **300–500 unique visitors** from `Show HN` + X threads.
- **120+ completed cost calculations** (≥30% visitor-to-audit completion, aided by Plain-English intake).
- **30–40 saved reports / email captures** (~25–30% of completed audits).
- **5–8 qualified high-savings leads (`>$1,000/mo` potential savings)** requesting a Meterline capacity walkthrough, with **≥10% of saved reports shared** via `/r/[id]`.
