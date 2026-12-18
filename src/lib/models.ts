export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityTier = "frontier" | "mid" | "small";

export type ModelSizeTier = "flagship" | "mid" | "smallest";

export interface ModelSpec {
  id: string;
  name: string;
  provider: ProviderId;
  providerLabel: string;
  sizeTier: ModelSizeTier;
  inputPer1M: number;
  outputPer1M: number;
  supportsCaching: boolean;
  cacheWritePer1M: number | null;
  cacheReadPer1M: number | null;
  minCacheTokens: number;
  supportsBatch: boolean;
  batchDiscount: number; // e.g., 0.5 for 50% off
  stacksBatchWithCaching: boolean;
  taskTiers: Record<TaskType, QualityTier>;
  tradeoffNote: string;
  pricingUrl: string;
  checkedDate: string;
}

export const PROVIDER_LABELS: Record<ProviderId, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google (Gemini)",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq (Hosted Open-Weight)",
};

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  chat: "Chat / Assistant",
  classification: "Classification / Extraction",
  summarisation: "Summarisation",
  code: "Code Generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / Multi-step",
};

export const QUALITY_TIER_RANK: Record<QualityTier, number> = {
  small: 1,
  mid: 2,
  frontier: 3,
};

/**
 * Current model catalog as of 2026-12-18 across 6 providers (flagship, mid, smallest each).
 * Every price traces directly to PRICING_SOURCES.md and every tier placement to MODEL_TIERS.md.
 */
export const MODEL_CATALOG: ModelSpec[] = [
  // ===================== OPENAI =====================
  {
    id: "openai-gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    provider: "openai",
    providerLabel: "OpenAI",
    sizeTier: "flagship",
    inputPer1M: 2.0,
    outputPer1M: 10.0,
    supportsCaching: true,
    cacheWritePer1M: 2.5, // 1.25x for 30-min cache lifetime
    cacheReadPer1M: 0.1, // 95% off standard input
    minCacheTokens: 1024,
    supportsBatch: true,
    batchDiscount: 0.5,
    stacksBatchWithCaching: false,
    taskTiers: {
      chat: "frontier",
      classification: "frontier",
      summarisation: "frontier",
      code: "frontier",
      rag: "frontier",
      agentic: "frontier",
    },
    tradeoffNote: "Top-tier reasoning and coding; higher output token cost.",
    pricingUrl: "https://openai.com/api/pricing/",
    checkedDate: "2026-12-18",
  },
  {
    id: "openai-gpt-6.1-terra",
    name: "GPT-6.1 Terra",
    provider: "openai",
    providerLabel: "OpenAI",
    sizeTier: "mid",
    inputPer1M: 1.0,
    outputPer1M: 5.0,
    supportsCaching: true,
    cacheWritePer1M: 1.25,
    cacheReadPer1M: 0.05,
    minCacheTokens: 1024,
    supportsBatch: true,
    batchDiscount: 0.5,
    stacksBatchWithCaching: false,
    taskTiers: {
      chat: "mid",
      classification: "frontier",
      summarisation: "frontier",
      code: "mid",
      rag: "mid",
      agentic: "mid",
    },
    tradeoffNote: "Half the price of Sol with strong general chat and RAG quality.",
    pricingUrl: "https://openai.com/api/pricing/",
    checkedDate: "2026-12-18",
  },
  {
    id: "openai-gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "openai",
    providerLabel: "OpenAI",
    sizeTier: "smallest",
    inputPer1M: 0.1,
    outputPer1M: 0.5,
    supportsCaching: true,
    cacheWritePer1M: 0.125,
    cacheReadPer1M: 0.01,
    minCacheTokens: 1024,
    supportsBatch: true,
    batchDiscount: 0.5,
    stacksBatchWithCaching: false,
    taskTiers: {
      chat: "small",
      classification: "mid",
      summarisation: "small",
      code: "small",
      rag: "small",
      agentic: "small",
    },
    tradeoffNote: "Ultra-cheap OpenAI workhorse; great for tagging and simple chat, weaker on multi-step reasoning.",
    pricingUrl: "https://openai.com/api/pricing/",
    checkedDate: "2026-12-18",
  },

  // ===================== ANTHROPIC =====================
  {
    id: "anthropic-claude-opus-5.5",
    name: "Claude Opus 5.5",
    provider: "anthropic",
    providerLabel: "Anthropic",
    sizeTier: "flagship",
    inputPer1M: 4.0,
    outputPer1M: 20.0,
    supportsCaching: true,
    cacheWritePer1M: 5.0, // 1.25x 5-min TTL
    cacheReadPer1M: 0.2, // 0.05x read
    minCacheTokens: 1024,
    supportsBatch: true,
    batchDiscount: 0.5,
    stacksBatchWithCaching: true,
    taskTiers: {
      chat: "frontier",
      classification: "frontier",
      summarisation: "frontier",
      code: "frontier",
      rag: "frontier",
      agentic: "frontier",
    },
    tradeoffNote: "Best-in-class coding and agentic reliability; expensive for high-volume simple jobs.",
    pricingUrl: "https://www.anthropic.com/pricing",
    checkedDate: "2026-12-18",
  },
  {
    id: "anthropic-claude-sonnet-5.5",
    name: "Claude Sonnet 5.5",
    provider: "anthropic",
    providerLabel: "Anthropic",
    sizeTier: "mid",
    inputPer1M: 2.0,
    outputPer1M: 10.0,
    supportsCaching: true,
    cacheWritePer1M: 2.5,
    cacheReadPer1M: 0.1,
    minCacheTokens: 1024,
    supportsBatch: true,
    batchDiscount: 0.5,
    stacksBatchWithCaching: true,
    taskTiers: {
      chat: "frontier",
      classification: "frontier",
      summarisation: "frontier",
      code: "frontier",
      rag: "frontier",
      agentic: "mid",
    },
    tradeoffNote: "Frontier coding/chat at half Opus cost; stacks 50% batch with prompt caching.",
    pricingUrl: "https://www.anthropic.com/pricing",
    checkedDate: "2026-12-18",
  },
  {
    id: "anthropic-claude-haiku-5.5",
    name: "Claude Haiku 5.5",
    provider: "anthropic",
    providerLabel: "Anthropic",
    sizeTier: "smallest",
    inputPer1M: 0.1,
    outputPer1M: 0.5,
    supportsCaching: true,
    cacheWritePer1M: 0.125,
    cacheReadPer1M: 0.01,
    minCacheTokens: 1024,
    supportsBatch: true,
    batchDiscount: 0.5,
    stacksBatchWithCaching: true,
    taskTiers: {
      chat: "mid",
      classification: "mid",
      summarisation: "mid",
      code: "small",
      rag: "mid",
      agentic: "small",
    },
    tradeoffNote: "Very fast and cheap under 100K context; less suited for complex agentic tool chains.",
    pricingUrl: "https://www.anthropic.com/pricing",
    checkedDate: "2026-12-18",
  },

  // ===================== GOOGLE (GEMINI) =====================
  {
    id: "google-gemini-pro",
    name: "Gemini Pro",
    provider: "google",
    providerLabel: "Google (Gemini)",
    sizeTier: "flagship",
    inputPer1M: 2.0,
    outputPer1M: 12.0,
    supportsCaching: true,
    cacheWritePer1M: 2.5,
    cacheReadPer1M: 0.1,
    minCacheTokens: 2048,
    supportsBatch: true,
    batchDiscount: 0.5,
    stacksBatchWithCaching: false,
    taskTiers: {
      chat: "frontier",
      classification: "frontier",
      summarisation: "frontier",
      code: "frontier",
      rag: "frontier",
      agentic: "frontier",
    },
    tradeoffNote: "Strong long-context reasoning and RAG; slightly higher output cost than GPT-6.2 Sol.",
    pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedDate: "2026-12-18",
  },
  {
    id: "google-gemini-flash",
    name: "Gemini Flash",
    provider: "google",
    providerLabel: "Google (Gemini)",
    sizeTier: "mid",
    inputPer1M: 0.75,
    outputPer1M: 3.75,
    supportsCaching: true,
    cacheWritePer1M: 0.9375,
    cacheReadPer1M: 0.0375,
    minCacheTokens: 2048,
    supportsBatch: true,
    batchDiscount: 0.5,
    stacksBatchWithCaching: false,
    taskTiers: {
      chat: "mid",
      classification: "frontier",
      summarisation: "mid",
      code: "mid",
      rag: "mid",
      agentic: "mid",
    },
    tradeoffNote: "Excellent price/performance for RAG and chat; lower latency than flagship models.",
    pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedDate: "2026-12-18",
  },
  {
    id: "google-gemini-flash-lite",
    name: "Gemini Flash-Lite",
    provider: "google",
    providerLabel: "Google (Gemini)",
    sizeTier: "smallest",
    inputPer1M: 0.25,
    outputPer1M: 1.5,
    supportsCaching: true,
    cacheWritePer1M: 0.3125,
    cacheReadPer1M: 0.0125,
    minCacheTokens: 2048,
    supportsBatch: true,
    batchDiscount: 0.5,
    stacksBatchWithCaching: false,
    taskTiers: {
      chat: "small",
      classification: "mid",
      summarisation: "small",
      code: "small",
      rag: "small",
      agentic: "small",
    },
    tradeoffNote: "High-throughput budget Gemini tier; slightly pricier output than Luna/Haiku.",
    pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedDate: "2026-12-18",
  },

  // ===================== MISTRAL =====================
  {
    id: "mistral-large-4",
    name: "Mistral Large 4",
    provider: "mistral",
    providerLabel: "Mistral",
    sizeTier: "flagship",
    inputPer1M: 0.7,
    outputPer1M: 2.1,
    supportsCaching: true,
    cacheWritePer1M: 0.7,
    cacheReadPer1M: 0.07,
    minCacheTokens: 1024,
    supportsBatch: true,
    batchDiscount: 0.5,
    stacksBatchWithCaching: false,
    taskTiers: {
      chat: "mid",
      classification: "frontier",
      summarisation: "frontier",
      code: "mid",
      rag: "mid",
      agentic: "mid",
    },
    tradeoffNote: "Aggressive flagship pricing and EU hosting; trails Opus/Sol on hardest agentic coding.",
    pricingUrl: "https://mistral.ai/pricing",
    checkedDate: "2026-12-18",
  },
  {
    id: "mistral-small-4",
    name: "Mistral Small 4",
    provider: "mistral",
    providerLabel: "Mistral",
    sizeTier: "mid",
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    supportsCaching: true,
    cacheWritePer1M: 0.15,
    cacheReadPer1M: 0.015,
    minCacheTokens: 1024,
    supportsBatch: true,
    batchDiscount: 0.5,
    stacksBatchWithCaching: false,
    taskTiers: {
      chat: "mid",
      classification: "mid",
      summarisation: "mid",
      code: "small",
      rag: "mid",
      agentic: "small",
    },
    tradeoffNote: "Low-cost mid-tier option for structured extraction and summarisation.",
    pricingUrl: "https://mistral.ai/pricing",
    checkedDate: "2026-12-18",
  },
  {
    id: "mistral-ministral-3-8b",
    name: "Ministral 3 8B",
    provider: "mistral",
    providerLabel: "Mistral",
    sizeTier: "smallest",
    inputPer1M: 0.15,
    outputPer1M: 0.15,
    supportsCaching: false,
    cacheWritePer1M: null,
    cacheReadPer1M: null,
    minCacheTokens: 0,
    supportsBatch: false,
    batchDiscount: 0,
    stacksBatchWithCaching: false,
    taskTiers: {
      chat: "small",
      classification: "small",
      summarisation: "small",
      code: "small",
      rag: "small",
      agentic: "small",
    },
    tradeoffNote: "Symmetric $0.15/1M output makes it great for verbose small-model outputs; no caching.",
    pricingUrl: "https://mistral.ai/pricing",
    checkedDate: "2026-12-18",
  },

  // ===================== DEEPSEEK =====================
  {
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    provider: "deepseek",
    providerLabel: "DeepSeek",
    sizeTier: "flagship",
    inputPer1M: 1.32, // Peak rate used as conservative baseline
    outputPer1M: 3.96,
    supportsCaching: true,
    cacheWritePer1M: 1.32,
    cacheReadPer1M: 0.044,
    minCacheTokens: 64,
    supportsBatch: true,
    batchDiscount: 0.5, // Off-peak scheduling offers 50% off
    stacksBatchWithCaching: true,
    taskTiers: {
      chat: "frontier",
      classification: "frontier",
      summarisation: "frontier",
      code: "frontier",
      rag: "frontier",
      agentic: "mid",
    },
    tradeoffNote: "Strong reasoning and code at a fraction of US frontier cost; note data-residency policies.",
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    checkedDate: "2026-12-18",
  },
  {
    id: "deepseek-v4.1-flash",
    name: "DeepSeek V4.1 Flash",
    provider: "deepseek",
    providerLabel: "DeepSeek",
    sizeTier: "mid",
    inputPer1M: 0.3, // Peak rate
    outputPer1M: 1.2,
    supportsCaching: true,
    cacheWritePer1M: 0.3,
    cacheReadPer1M: 0.006,
    minCacheTokens: 64,
    supportsBatch: true,
    batchDiscount: 0.5, // Off-peak 50% discount
    stacksBatchWithCaching: true,
    taskTiers: {
      chat: "mid",
      classification: "mid",
      summarisation: "mid",
      code: "mid",
      rag: "mid",
      agentic: "small",
    },
    tradeoffNote: "Near-free cache reads ($0.006/1M) and off-peak 50% savings; check enterprise compliance.",
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    checkedDate: "2026-12-18",
  },
  {
    id: "deepseek-v4.1-flash-offpeak",
    name: "DeepSeek V4.1 Flash (Off-Peak)",
    provider: "deepseek",
    providerLabel: "DeepSeek",
    sizeTier: "smallest",
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    supportsCaching: true,
    cacheWritePer1M: 0.15,
    cacheReadPer1M: 0.003,
    minCacheTokens: 64,
    supportsBatch: false, // Already reflects off-peak 50% rate
    batchDiscount: 0,
    stacksBatchWithCaching: false,
    taskTiers: {
      chat: "small",
      classification: "small",
      summarisation: "small",
      code: "small",
      rag: "small",
      agentic: "small",
    },
    tradeoffNote: "Lowest-cost cached tier for async off-peak jobs; restricted to off-peak UTC windows.",
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    checkedDate: "2026-12-18",
  },

  // ===================== GROQ (HOSTED OPEN-WEIGHT) =====================
  {
    id: "groq-qwen-3.8-27b",
    name: "Qwen 3.8 27B (Groq)",
    provider: "groq",
    providerLabel: "Groq (Hosted Open-Weight)",
    sizeTier: "flagship",
    inputPer1M: 0.8,
    outputPer1M: 4.0,
    supportsCaching: false,
    cacheWritePer1M: null,
    cacheReadPer1M: null,
    minCacheTokens: 0,
    supportsBatch: true,
    batchDiscount: 0.5,
    stacksBatchWithCaching: false,
    taskTiers: {
      chat: "mid",
      classification: "frontier",
      summarisation: "mid",
      code: "mid",
      rag: "mid",
      agentic: "small",
    },
    tradeoffNote: "Ultra-fast LPU token speed for real-time UX; no prompt caching on this model.",
    pricingUrl: "https://groq.com/pricing",
    checkedDate: "2026-12-18",
  },
  {
    id: "groq-gpt-oss-120b",
    name: "GPT-OSS 120B (Groq)",
    provider: "groq",
    providerLabel: "Groq (Hosted Open-Weight)",
    sizeTier: "mid",
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    supportsCaching: true,
    cacheWritePer1M: 0.15,
    cacheReadPer1M: 0.075,
    minCacheTokens: 1024,
    supportsBatch: true,
    batchDiscount: 0.5,
    stacksBatchWithCaching: false,
    taskTiers: {
      chat: "mid",
      classification: "mid",
      summarisation: "mid",
      code: "mid",
      rag: "mid",
      agentic: "small",
    },
    tradeoffNote: "Fast hosted open-weight 120B model with 50% batching and caching; modest cache discount (50%).",
    pricingUrl: "https://groq.com/pricing",
    checkedDate: "2026-12-18",
  },
  {
    id: "groq-gpt-oss-20b",
    name: "GPT-OSS 20B (Groq)",
    provider: "groq",
    providerLabel: "Groq (Hosted Open-Weight)",
    sizeTier: "smallest",
    inputPer1M: 0.075,
    outputPer1M: 0.3,
    supportsCaching: true,
    cacheWritePer1M: 0.075,
    cacheReadPer1M: 0.0375,
    minCacheTokens: 1024,
    supportsBatch: true,
    batchDiscount: 0.5,
    stacksBatchWithCaching: false,
    taskTiers: {
      chat: "small",
      classification: "small",
      summarisation: "small",
      code: "small",
      rag: "small",
      agentic: "small",
    },
    tradeoffNote: "Cheapest low-latency open-weight option in catalog; best for classification and routing targets.",
    pricingUrl: "https://groq.com/pricing",
    checkedDate: "2026-12-18",
  },
];

export function getModelById(id: string): ModelSpec | undefined {
  return MODEL_CATALOG.find((m) => m.id === id);
}

export function getModelsByProvider(provider: ProviderId): ModelSpec[] {
  return MODEL_CATALOG.filter((m) => m.provider === provider);
}
