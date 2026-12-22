# Landing Page Copy (`LANDING_COPY.md`)

## Hero Headline (6 words — limit: ≤ 10 words)
**Stop Overpaying for Frontier LLM APIs.**

## Hero Subheadline (21 words — limit: ≤ 25 words)
Audit your LLM spend across 6 providers in 60 seconds. Get deterministic downgrade, caching, batch, and routing savings—no login required.

## Primary CTA Copy
- **AI Intake CTA:** `Extract Workload Fields` (followed by `Confirm & Calculate Cost`)
- **Post-Results Save CTA (standard):** `Save & Get Shareable Link`
- **Post-Results High-Savings CTA (≥ $1,000/mo):** `Save Report & Request Meterline Call`
- **Post-Results Lean-Stack CTA (< $50/mo):** `Notify Me on Price Drops`

---

## Social Proof Block *(Mocked — placeholder until post-launch testimonials are collected)*

> **[MOCKED SOCIAL PROOF — FOR LAUNCH LAYOUT ONLY]**
>
> *"We were sending 200k nightly ticket classifications to Claude Opus because nobody revisited our launch config. TokenOpt showed us $2,400/month in downgrade + batch savings in two minutes."*
> — **Priya N., VP of Engineering, Seed-stage B2B SaaS** *(Mocked)*
>
> *"Finally an LLM calculator that doesn't stack caching on top of a model it told me to replace. I dropped our `/r/` link straight into our engineering Slack."*
> — **Marcus T., Staff Engineer, Series A DevTools** *(Mocked)*
>
> *"Booked a Meterline call right after seeing our $41k/yr savings report. Having verifiable pricing links made it easy to get CFO sign-off."*
> — **Elena R., Co-Founder & CTO, AI Support Platform** *(Mocked)*

---

## FAQ (5 Real Questions)

### 1. Is my data stored?
Nothing is stored on our servers while you explore or edit your workload—your form state lives only in your browser's `localStorage`. If you use Plain-English Intake, your short text description is sent once to our server to extract structured fields and is not persisted. We only save your workload and email to our database when you explicitly click **Save** after viewing your results, and your email and company name are automatically stripped from any public `/r/[id]` share link.

### 2. How accurate is this?
Every per-token, prompt-caching, and 24-hour batch price traces directly to official provider pricing pages (documented with dates and URLs in `PRICING_SOURCES.md`), and every model tier placement cites public benchmarks in `MODEL_TIERS.md`. All math runs deterministically in a sequential waterfall so levers never double-count. Your actual bill may vary slightly based on real cache-hit ratios and prompt length variance, which is why we expose every assumption transparently.

### 3. Why doesn't TokenOpt use an LLM to calculate my savings?
LLMs are great at turning messy English (*"about 40k support chats a month with a long system prompt"*) into structured numbers, and terrible at exact arithmetic. We use Gemini strictly for optional extraction—showing you every inferred value to edit first—and keep 100% of the pricing math and recommendations in unit-tested TypeScript.

### 4. What if my team is already using cheap models and caching?
We'll tell you honestly. If your estimated savings are under `$50/month`, TokenOpt won't invent fake savings or push a sales call—instead, you can opt into price-drop alerts for your current stack.

### 5. What is Meterline, and why is this tool free?
Meterline sells committed-use LLM API capacity at a 20% discount off list price and runs a routing gateway that sends each request to the cheapest model that meets your quality bar. TokenOpt is free because engineering teams who discover `$1,000+/month` in savings are the exact teams Meterline can help most.
