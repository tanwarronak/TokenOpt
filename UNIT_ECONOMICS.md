# Unit Economics (`UNIT_ECONOMICS.md`)

## What a Converted Customer Is Worth to Meterline
Meterline sells committed-use LLM API capacity at a 20% discount off list price and runs a routing gateway.

- **Target customer baseline LLM spend:** `$10,000/month` (`$120,000/year`) after self-serve optimisations.
- **Meterline revenue (committed-use + gateway):** Meterline bills the customer `$8,000/month` (`$96,000/year` gross revenue) while procuring wholesale committed capacity at ~35% off list (`$6,500/month` COGS), yielding a **18.75% gross margin (`$1,500/month` or `$18,000/year` gross profit per customer)**—or equivalently, **$18,000/year net ARR** on a pure routing/margin fee basis. For clarity below, we measure **ARR as Meterline's net revenue/gross margin (`$18,000/yr` per customer)** so the `$1M ARR` math is conservative and honest.
- **Retention assumption:** 24-month average customer lifetime (~4% monthly churn, offset by growing token volume) → **LTV = `$36,000` gross profit per converted customer**.

## Customer Acquisition Cost (CAC) by GTM Channel
Assuming a founder/engineer time cost of `$75/hr` plus `$50/mo` hosting/email/LLM intake infra:

| Channel | Effort / Direct Cost | Estimated Reports / Mo | Qualified Leads (`>$1k/mo` savings) | Paying Customers / Mo | Blended CAC |
| --- | --- | --- | --- | --- | --- |
| **Organic SEO / `Show HN` / Content** | ~16 hrs/mo (`$1,200`) + `$50` infra | 200 | 30 | 1.5 | **~$833** |
| **Shareable `/r/[id]` Viral Loop** | `$0` incremental (`0.15` k-factor) | 40 | 8 | 0.5 | **~$100** |
| **Direct Founder/Slack Outreach** | ~12 hrs/mo (`$900`) | 40 | 12 | 0.8 | **~$1,125** |
| **Meterline Outbound / Gateway Benchmarks** | ~8 hrs/mo (`$600` SDR/AE assist) | 60 | 20 | 1.4 | **~$429** |
| **Blended Total** | **`$2,750/mo`** | **340** | **70** | **4.2** | **~$655** |

Even adding `$1,500/customer` in sales-call & onboarding engineering time brings fully loaded **CAC to ~$2,155**, yielding a healthy **LTV:CAC of ~16.7:1** and a **payback period of 1.4 months**.

## Required Conversion Rates to Break Even / Be Profitable
At `$2,750/mo` acquisition + infra spend and `$36,000` LTV (or `$18,000` Year-1 gross profit):
- **Break-even:** Just **1 paying customer every 6 months** covers Year-1 tool + marketing cost.
- **Healthy funnel targets (3x+ ROI within 90 days):**
  - **Audit → Saved Report (email capture):** `20%`
  - **Saved Report → Call Booked (filtered to `>$1k/mo` savings):** `15%`
  - **Call Booked → Paying Meterline Customer:** `20%`
  - **End-to-end Audit → Paying Customer:** `0.20 × 0.15 × 0.20 = 0.6%` (1 paying customer per ~167 completed audits).
  - At `$0.004` max LLM cost per intake, 167 audits cost **`$0.67`** in Gemini API spend to generate an **`$18,000/yr`** customer.

## What Must Be True to Drive $1M ARR in 18 Months
At `$18,000` net ARR per customer, `$1,000,000 ARR` requires **~56 active paying customers** (accounting for ~15% annual churn, **~65 total closed deals** over 18 months, or **~3.6 new customers/month** on average).

Working backward through our funnel (`0.6%` audit → paid):
1. **Volume:** `65 customers / 0.006 = ~10,833 completed audits` over 18 months (~600/month average, ramping from 150/mo in Month 1 to 1,200/mo by Month 18 via SEO for *"LLM cost calculator"* + viral `/r/[id]` shares).
2. **ICP Fit:** At least **25% of saved reports** must come from teams spending `>$5k/month` (where Meterline's 20% discount saves `>$1,000/mo`—large enough to justify a contract).
3. **Sales Execution:** Meterline must follow up with `>$1k/mo` leads within 24 hours and convert **≥20% of booked calls** via a low-friction 14-day shadow-routing pilot that proves quality parity before requiring a commitment.
4. **Catalog Freshness:** Pricing (`PRICING_SOURCES.md`) and tiers (`MODEL_TIERS.md`) must be updated within 48 hours of every major OpenAI/Anthropic/Gemini price drop so TokenOpt remains the trusted industry reference.
