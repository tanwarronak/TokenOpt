import Link from "next/link";

export default function ReportNotFound() {
  return (
    <main className="mx-auto max-w-xl px-6 py-24 text-center space-y-4">
      <h1 className="text-3xl font-extrabold text-white">Report Not Found</h1>
      <p className="text-sm text-slate-300">
        This shared TokenOpt report link does not exist or has expired.
      </p>
      <Link
        href="/"
        className="inline-flex items-center rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-300"
      >
        Run a New Cost Audit
      </Link>
    </main>
  );
}
