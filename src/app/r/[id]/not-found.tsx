import Link from "next/link";

export default function ReportNotFound() {
  return (
    <main className="mx-auto max-w-xl px-6 py-24 text-center space-y-4">
      <h1 className="text-3xl font-extrabold text-slate-900">
        Report Not Found
      </h1>
      <p className="text-sm text-slate-600">
        This shared TokenOpt report link does not exist or has expired.
      </p>
      <Link
        href="/"
        className="inline-flex items-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
      >
        Run a New Cost Audit
      </Link>
    </main>
  );
}
