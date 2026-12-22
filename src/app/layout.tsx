import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000"
  ),
  title: "TokenOpt — Free LLM API Cost Optimizer by Meterline",
  description:
    "Audit your OpenAI, Anthropic, Gemini, Mistral, DeepSeek, and Groq open-weight spend in 60 seconds. Find defensible model downgrades, prompt caching, batching, and routing savings.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-50 text-slate-900 min-h-screen">
        {children}
      </body>
    </html>
  );
}
