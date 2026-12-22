# Product Metrics (`METRICS.md`)

TokenOpt is a **low-frequency, high-intent lead-generation tool**: an engineering lead uses it once a quarter (or right after a painful API invoice), shares the report internally, and either implements the self-serve changes or books a Meterline call. Daily Active Users (DAU) is the wrong metric—measuring DAU would optimize for busywork instead of revenue-generating audits.

## North Star Metric
**Qualified High-Savings Leads Captured per Week (`saved_reports` with `estimated_monthly_savings >= $1,000` and a verified work email).**

Why: This single metric proves both **user value** (the visitor trusted the deterministic math enough to enter their work email and share the report) and **business value** for Meterline (the workload is large enough that Meterline's 20% committed capacity discount justifies a sales conversation).

## 3 Input Metrics That Drive the North Star
1. **Audit Completion Rate (`completed_audit / landing_page_visit`):** Measures whether cold visitors from HN/X actually get past token-count friction (via Plain-English intake or editing the pre-loaded example) to see their own breakdown. Target: `>= 30%`.
2. **Post-Results Save Rate (`saved_report / completed_audit`):** Measures trust in the output. If engineers think the pricing or tier recommendations are bogus, they bounce without saving or sharing. Target: `>= 20%`.
3. **Public Share Virality (`unique_visitors_from_/r/[id] / saved_reports`):** Measures the growth loop. Each `/r/[id]` link pasted into Slack or X with a dynamic savings OG card should bring in additional engineers from the same or peer companies. Target: `>= 0.25` new visits per saved report.

## What We Would Instrument First
Before adding complex funnels, we would instrument **5 server- and client-side events** (in PostHog or Plausible + Postgres):
1. `intake_submitted` (with `status: success | fallback | cap_hit` and `latency_ms`)
2. `intake_confirmed` (whether the user accepted or edited inferred fields)
3. `workload_edited` (debounced, confirming the user customized beyond the default example)
4. `report_saved` (with `intent: save_report | book_call | price_alert`, `savings_bucket`, `provider_count`—no PII in analytics)
5. `public_report_viewed` (with `referrer` and `cta_clicked` to track `/r/[id]` → `/` conversion)

## What Number Would Make Us Change Direction
- **If `Post-Results Save Rate` stays `< 5%` after 300+ customized audits:** Visitors aren't trusting the recommendations or don't see enough value in saving/sharing. We would interview drop-offs and likely pivot from manual/plain-English entry to **direct OpenAI/Anthropic usage CSV import** so numbers come straight from their real invoice.
- **If `< 10%` of saved reports have `>= $1,000/mo` in savings:** We are attracting hobbyists instead of Meterline's Seed–Series B ICP. We would shift GTM distribution away from general developer forums toward CFO/VP-Eng finance communities and Meterline's outbound benchmark campaigns.
