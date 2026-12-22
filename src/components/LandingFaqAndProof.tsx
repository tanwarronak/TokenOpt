const MOCKED_QUOTES = [
  {
    quote:
      "We were sending 200k nightly ticket classifications to Claude Opus because nobody revisited our launch config. TokenOpt showed us $2,400/month in downgrade + batch savings in two minutes.",
    author: "Priya N.",
    role: "VP of Engineering, Seed-stage B2B SaaS",
  },
  {
    quote:
      "Finally an LLM calculator that doesn't stack caching on top of a model it told me to replace. I dropped our /r/ link straight into our engineering Slack.",
    author: "Marcus T.",
    role: "Staff Engineer, Series A DevTools",
  },
  {
    quote:
      "Booked a Meterline call right after seeing our $41k/yr savings report. Having verifiable pricing links made it easy to get CFO sign-off.",
    author: "Elena R.",
    role: "Co-Founder & CTO, AI Support Platform",
  },
];

const FAQ_ITEMS = [
  {
    q: "Is my data stored?",
    a: "Nothing is stored on our servers while you explore or edit your workload—form state stays in your browser's localStorage. Plain-English intake text is extracted once and not saved. We only persist your workload and email when you explicitly click Save after viewing your results, and email & company name are always stripped from public /r/[id] links.",
  },
  {
    q: "How accurate is this?",
    a: "Every per-token, prompt-caching, and 24-hour batch price traces directly to official provider pricing pages (PRICING_SOURCES.md), and every model tier placement cites public benchmarks (MODEL_TIERS.md). All math runs deterministically in a sequential waterfall so levers never double-count.",
  },
  {
    q: "Why doesn't TokenOpt use an LLM to calculate my savings?",
    a: "LLMs are great at turning rough English into structured fields, and unreliable at exact arithmetic. We use Gemini strictly for optional extraction—marking every inferred value for your review first—and keep 100% of the pricing math in unit-tested TypeScript.",
  },
  {
    q: "What if my team is already using cheap models and caching?",
    a: "We tell you honestly. If potential savings are under $50/month, TokenOpt won't invent savings or push a sales call—instead, you can opt into price-drop alerts for your current stack.",
  },
  {
    q: "What is Meterline, and why is this tool free?",
    a: "Meterline sells committed-use LLM API capacity at a 20% discount off list price and runs a routing gateway. TokenOpt is free because teams discovering $1,000+/month in savings are the exact teams Meterline helps most.",
  },
];

export function LandingFaqAndProof() {
  return (
    <div className="space-y-10 pt-4">
      {/* Social Proof (explicitly labeled as mocked) */}
      <section aria-labelledby="social-proof-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="social-proof-heading"
            className="text-lg font-bold text-slate-900"
          >
            Built for Engineering Teams Watching Their AI Bill
          </h2>
          <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
            Mocked Testimonials (Pre-Launch)
          </span>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {MOCKED_QUOTES.map((item) => (
            <figure
              key={item.author}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col justify-between gap-3"
            >
              <blockquote className="text-xs leading-relaxed text-slate-700">
                &ldquo;{item.quote}&rdquo;
              </blockquote>
              <figcaption className="text-xs">
                <span className="font-bold text-slate-900">{item.author}</span>
                <span className="block text-slate-500">{item.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Accessible Native-HTML FAQ */}
      <section aria-labelledby="faq-heading" className="space-y-3">
        <h2 id="faq-heading" className="text-lg font-bold text-slate-900">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white shadow-sm">
          {FAQ_ITEMS.map((item) => (
            <details key={item.q} className="group p-4">
              <summary className="cursor-pointer list-none font-semibold text-sm text-slate-900 flex items-center justify-between gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded">
                <span>{item.q}</span>
                <span
                  aria-hidden="true"
                  className="text-slate-400 transition-transform group-open:rotate-45 text-base font-bold"
                >
                  +
                </span>
              </summary>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 pt-6 pb-4 text-center text-xs text-slate-500">
        TokenOpt by Meterline • Deterministic LLM API Cost Optimizer • Prices
        verified against official provider documentation.
      </footer>
    </div>
  );
}
