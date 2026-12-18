export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
        Free LLM Cost Audit • Powered by Meterline
      </div>
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
        Stop Overpaying for Frontier LLM APIs.
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-600">
        Describe your AI workload in plain English or fill in your monthly volume.
        TokenOpt calculates exact, defensible savings across model downgrades,
        prompt caching, batch pricing, and routing—no login required.
      </p>
    </main>
  );
}
