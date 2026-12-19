import {
  MODEL_CATALOG,
  ModelSpec,
  QUALITY_TIER_RANK,
  QualityTier,
  TaskType,
  getModelById,
} from "./models";

export type QualityRequirement =
  | "must_stay_frontier"
  | "good_enough"
  | "cheapest_that_works";

export const QUALITY_REQUIREMENT_LABELS: Record<QualityRequirement, string> = {
  must_stay_frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest_that_works: "Cheapest that works",
};

export const QUALITY_REQUIREMENT_MIN_TIER: Record<
  QualityRequirement,
  QualityTier
> = {
  must_stay_frontier: "frontier",
  good_enough: "mid",
  cheapest_that_works: "small",
};

/**
 * Assumed share of requests that are simple enough to route to a small model
 * without degrading user-perceived quality.
 *
 * Why these splits:
 * - Classification & summarisation have high boilerplate/easy-case ratios (35%).
 * - Chat & RAG have ~25% simple queries (greetings, FAQ lookups, acknowledgments).
 * - Code & agentic workflows have fewer trivial turns (15%).
 * When `must_stay_frontier` is selected, we halve this share to stay conservative.
 */
export const ROUTING_BASE_EASY_SHARE: Record<TaskType, number> = {
  classification: 0.35,
  summarisation: 0.35,
  chat: 0.25,
  rag: 0.25,
  code: 0.15,
  agentic: 0.15,
};

export const METERLINE_COMMITTED_DISCOUNT = 0.2; // Flat 20% off list price

export const LEVER_ORDER_EXPLANATION = [
  "1. Model Downgrade: Switch to the cheapest model that meets your task's quality requirement. All subsequent levers are calculated on this target model—never on the replaced model—so we never count caching or batching on a model you are leaving.",
  "2. Prompt Caching: Apply the target model's real cache write/read rates to the repeated prefix (if it meets the model's minimum cacheable token threshold).",
  "3. Batch Pricing: Apply the target model's 24-hour batch discount to the batchable share of traffic. For providers that do not stack batching with caching, batch discounts only apply to non-cached tokens (or the incremental difference) to prevent double-counting.",
  "4. Smart Routing: Route the assumed share of easy requests from the remaining spend on the target model to the cheapest small-tier model for that task.",
  "5. Meterline Committed Capacity: Apply Meterline's flat 20% committed-use discount on top of the already-optimised spend.",
];

export interface WorkloadLineInput {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  /** Share of input tokens that is a repeated prefix (0 to 1). */
  repeatedPrefixShare: number;
  /** Share of requests that can wait up to 24 hours for batch processing (0 to 1). */
  batchableShare: number;
}

export interface ModelOptionComparison {
  model: ModelSpec;
  monthlyCost: number;
  qualityTier: QualityTier;
  isCurrent: boolean;
  isRecommended: boolean;
  savingsVsCurrent: number;
}

export interface LeverBreakdown {
  downgrade: number;
  caching: number;
  batch: number;
  routing: number;
  committedCapacity: number;
  /** Sum of self-serve engineering levers (downgrade + caching + batch + routing). */
  selfServeTotal: number;
  /** Total savings including Meterline's 20% committed capacity discount. */
  totalWithMeterline: number;
}

export interface LineCostResult {
  lineId: string;
  label: string;
  currentModel: ModelSpec;
  targetModel: ModelSpec;
  routingSmallModel: ModelSpec | null;
  routingEasyShareApplied: number;
  currentMonthlyCost: number;
  /** Optimised monthly cost after the 4 engineering levers (before Meterline). */
  optimisedSelfServeCost: number;
  /** Final monthly cost including Meterline's 20% committed capacity discount. */
  optimisedWithMeterlineCost: number;
  levers: LeverBreakdown;
  recommendationReason: string;
  topOptions: ModelOptionComparison[];
  cachingNote: string;
  batchNote: string;
}

export interface PortfolioCostResult {
  lines: LineCostResult[];
  currentMonthlyCost: number;
  optimisedSelfServeCost: number;
  optimisedWithMeterlineCost: number;
  selfServeMonthlySavings: number;
  totalMonthlySavings: number;
  selfServeAnnualSavings: number;
  totalAnnualSavings: number;
  levers: LeverBreakdown;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function nonNegative(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, value);
}

/**
 * Computes standard (uncached, non-batch) monthly cost for a given model and volume.
 */
export function calculateModelMonthlyCost(
  model: ModelSpec,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number
): number {
  const reqs = nonNegative(requestsPerMonth);
  const inTok = nonNegative(avgInputTokens);
  const outTok = nonNegative(avgOutputTokens);

  const inputCost = ((reqs * inTok) / 1_000_000) * model.inputPer1M;
  const outputCost = ((reqs * outTok) / 1_000_000) * model.outputPer1M;
  return inputCost + outputCost;
}

function getQualifyingModels(
  taskType: TaskType,
  qualityRequirement: QualityRequirement
): ModelSpec[] {
  const minRank = QUALITY_TIER_RANK[QUALITY_REQUIREMENT_MIN_TIER[qualityRequirement]];
  return MODEL_CATALOG.filter(
    (m) => QUALITY_TIER_RANK[m.taskTiers[taskType]] >= minRank
  );
}

function computeSteadyStateCacheHitRate(requestsPerMonth: number): number {
  if (requestsPerMonth < 2) return 0;
  if (requestsPerMonth < 20) {
    return (requestsPerMonth - 1) / requestsPerMonth;
  }
  return 0.95; // 95% cache reads, 5% cache write refreshes in steady state
}

function buildRecommendationReason(
  currentModel: ModelSpec,
  targetModel: ModelSpec,
  taskType: TaskType,
  downgradeSavings: number,
  cachingSavings: number,
  batchSavings: number,
  routingSavings: number
): string {
  const parts: string[] = [];

  if (targetModel.id !== currentModel.id && downgradeSavings > 0.01) {
    parts.push(
      `Switch from ${currentModel.name} to ${targetModel.name} (${targetModel.taskTiers[taskType]} tier for ${taskType})`
    );
  } else {
    parts.push(`Keep ${currentModel.name} as the primary model`);
  }

  const secondary: string[] = [];
  if (cachingSavings > 0.01) secondary.push("enable prompt caching");
  if (batchSavings > 0.01) secondary.push("use 24h batch pricing");
  if (routingSavings > 0.01) secondary.push("route easy requests to a small model");

  if (secondary.length > 0) {
    parts.push(`and ${secondary.join(", ")}`);
  }

  return `${parts.join(" ")}.`;
}

/**
 * Deterministic waterfall cost calculation for a single workload line.
 * Each lever operates strictly on the remaining spend after prior levers so
 * savings are never double-counted and never exceed currentMonthlyCost.
 */
export function calculateLineCost(input: WorkloadLineInput): LineCostResult {
  const currentModel = getModelById(input.modelId);
  if (!currentModel) {
    throw new Error(`Unknown modelId: ${input.modelId}`);
  }

  const requestsPerMonth = nonNegative(input.requestsPerMonth);
  const avgInputTokens = nonNegative(input.avgInputTokens);
  const avgOutputTokens = nonNegative(input.avgOutputTokens);
  const repeatedPrefixShare = clamp01(input.repeatedPrefixShare);
  const batchableShare = clamp01(input.batchableShare);

  const currentMonthlyCost = calculateModelMonthlyCost(
    currentModel,
    requestsPerMonth,
    avgInputTokens,
    avgOutputTokens
  );

  // Rank qualifying models by base monthly cost ascending
  const qualifying = getQualifyingModels(input.taskType, input.qualityRequirement);
  const rankedCandidates = [...qualifying].sort((a, b) => {
    const costA = calculateModelMonthlyCost(
      a,
      requestsPerMonth,
      avgInputTokens,
      avgOutputTokens
    );
    const costB = calculateModelMonthlyCost(
      b,
      requestsPerMonth,
      avgInputTokens,
      avgOutputTokens
    );
    if (Math.abs(costA - costB) > 1e-9) return costA - costB;
    const tierDiff =
      QUALITY_TIER_RANK[b.taskTiers[input.taskType]] -
      QUALITY_TIER_RANK[a.taskTiers[input.taskType]];
    if (tierDiff !== 0) return tierDiff;
    return a.id.localeCompare(b.id);
  });

  // Step 1: Model Downgrade
  const cheapestQualifying = rankedCandidates[0] ?? currentModel;
  const cheapestQualifyingCost = calculateModelMonthlyCost(
    cheapestQualifying,
    requestsPerMonth,
    avgInputTokens,
    avgOutputTokens
  );

  const shouldDowngrade =
    cheapestQualifying.id !== currentModel.id &&
    cheapestQualifyingCost < currentMonthlyCost;

  const targetModel = shouldDowngrade ? cheapestQualifying : currentModel;
  const costAfterDowngrade = shouldDowngrade
    ? cheapestQualifyingCost
    : currentMonthlyCost;
  const downgradeSavings = Math.max(0, currentMonthlyCost - costAfterDowngrade);

  // Build top 3 model options for comparison UI
  const topOptions: ModelOptionComparison[] = rankedCandidates
    .slice(0, 3)
    .map((m) => {
      const mCost = calculateModelMonthlyCost(
        m,
        requestsPerMonth,
        avgInputTokens,
        avgOutputTokens
      );
      return {
        model: m,
        monthlyCost: mCost,
        qualityTier: m.taskTiers[input.taskType],
        isCurrent: m.id === currentModel.id,
        isRecommended: m.id === targetModel.id,
        savingsVsCurrent: currentMonthlyCost - mCost,
      };
    });

  // Decompose targetModel's base cost into prefix input, uncached input, and output
  const prefixTokensPerReq = avgInputTokens * repeatedPrefixShare;
  const uncachedTokensPerReq = avgInputTokens - prefixTokensPerReq;

  const basePrefixCost =
    ((requestsPerMonth * prefixTokensPerReq) / 1_000_000) *
    targetModel.inputPer1M;
  const baseUncachedInputCost =
    ((requestsPerMonth * uncachedTokensPerReq) / 1_000_000) *
    targetModel.inputPer1M;
  const baseOutputCost =
    ((requestsPerMonth * avgOutputTokens) / 1_000_000) *
    targetModel.outputPer1M;

  // Step 2: Prompt Caching (applied strictly to targetModel)
  let cachingSavings = 0;
  let effectivePrefixCost = basePrefixCost;
  let cachingNote = "Not applicable (0% repeated prefix).";

  if (repeatedPrefixShare > 0 && requestsPerMonth > 0) {
    if (!targetModel.supportsCaching || targetModel.cacheReadPer1M === null) {
      cachingNote = `${targetModel.name} does not support prompt caching.`;
    } else if (prefixTokensPerReq < targetModel.minCacheTokens) {
      cachingNote = `Repeated prefix (${Math.round(prefixTokensPerReq)} tokens) is below ${targetModel.name}'s ${targetModel.minCacheTokens}-token minimum.`;
    } else if (requestsPerMonth < 2) {
      cachingNote = "Prompt caching requires at least 2 requests per month.";
    } else {
      const hitRate = computeSteadyStateCacheHitRate(requestsPerMonth);
      const writeRatePer1M =
        targetModel.cacheWritePer1M ?? targetModel.inputPer1M;
      const blendedCachePer1M =
        hitRate * targetModel.cacheReadPer1M + (1 - hitRate) * writeRatePer1M;
      const cachedPrefixCost =
        ((requestsPerMonth * prefixTokensPerReq) / 1_000_000) *
        blendedCachePer1M;

      if (cachedPrefixCost < basePrefixCost) {
        cachingSavings = basePrefixCost - cachedPrefixCost;
        effectivePrefixCost = cachedPrefixCost;
        cachingNote = `${Math.round(hitRate * 100)}% cache hit rate on ${Math.round(prefixTokensPerReq)} prefix tokens with ${targetModel.name}.`;
      } else {
        cachingNote = "Cache write overhead exceeds read savings at this volume.";
      }
    }
  }

  const costAfterCaching = costAfterDowngrade - cachingSavings;

  // Step 3: Batch Pricing (applied strictly to targetModel, respecting stacksBatchWithCaching)
  let batchSavings = 0;
  let batchNote = "Not applicable (0% batchable traffic).";

  if (batchableShare > 0 && requestsPerMonth > 0) {
    if (!targetModel.supportsBatch || targetModel.batchDiscount <= 0) {
      batchNote = `${targetModel.name} does not offer a batch API discount.`;
    } else if (targetModel.stacksBatchWithCaching) {
      // Provider (e.g. Anthropic) stacks batch discount on top of cached + uncached + output
      batchSavings =
        costAfterCaching * batchableShare * targetModel.batchDiscount;
      batchNote = `${Math.round(targetModel.batchDiscount * 100)}% batch discount stacks with caching on ${targetModel.name}.`;
    } else {
      // Provider does NOT stack batching with caching:
      // 1) Uncached input + output on the batchable share get the full batch discount.
      const nonCachedBatchSavings =
        (baseUncachedInputCost + baseOutputCost) *
        batchableShare *
        targetModel.batchDiscount;

      // 2) For the prefix on the batchable share: only take incremental savings if batch
      //    rate beats the already-applied cached rate (prevents double-counting).
      const batchPrefixCostOnShare =
        basePrefixCost * batchableShare * (1 - targetModel.batchDiscount);
      const currentPrefixCostOnShare = effectivePrefixCost * batchableShare;
      const incrementalPrefixSavings = Math.max(
        0,
        currentPrefixCostOnShare - batchPrefixCostOnShare
      );

      batchSavings = nonCachedBatchSavings + incrementalPrefixSavings;
      batchNote =
        cachingSavings > 0
          ? `${Math.round(targetModel.batchDiscount * 100)}% batch discount applied to non-cached tokens only (does not stack with caching on ${targetModel.providerLabel}).`
          : `${Math.round(targetModel.batchDiscount * 100)}% batch discount applied to ${Math.round(batchableShare * 100)}% of traffic.`;
    }
  }

  const costAfterBatch = costAfterCaching - batchSavings;

  // Step 4: Smart Routing (route easy share from remaining costAfterBatch to cheapest small model)
  let routingSavings = 0;
  let routingSmallModel: ModelSpec | null = null;
  let routingEasyShareApplied = 0;

  const targetIsAlreadySmall =
    targetModel.taskTiers[input.taskType] === "small";

  if (
    !targetIsAlreadySmall &&
    input.qualityRequirement !== "cheapest_that_works" &&
    requestsPerMonth > 0 &&
    costAfterBatch > 0
  ) {
    const baseEasyShare = ROUTING_BASE_EASY_SHARE[input.taskType];
    const easyShare =
      input.qualityRequirement === "must_stay_frontier"
        ? baseEasyShare * 0.5
        : baseEasyShare;

    const smallCandidates = MODEL_CATALOG.filter(
      (m) => m.taskTiers[input.taskType] === "small"
    ).sort((a, b) => {
      const ca = calculateModelMonthlyCost(
        a,
        requestsPerMonth,
        avgInputTokens,
        avgOutputTokens
      );
      const cb = calculateModelMonthlyCost(
        b,
        requestsPerMonth,
        avgInputTokens,
        avgOutputTokens
      );
      return ca - cb;
    });

    const cheapestSmall = smallCandidates[0];
    if (cheapestSmall && cheapestSmall.id !== targetModel.id) {
      const smallFullCost = calculateModelMonthlyCost(
        cheapestSmall,
        requestsPerMonth,
        avgInputTokens,
        avgOutputTokens
      );
      if (smallFullCost < costAfterBatch) {
        routingSmallModel = cheapestSmall;
        routingEasyShareApplied = easyShare;
        routingSavings = easyShare * (costAfterBatch - smallFullCost);
      }
    }
  }

  const optimisedSelfServeCost = Math.max(0, costAfterBatch - routingSavings);

  // Step 5: Meterline Committed Capacity (flat 20% off remaining optimised spend)
  const committedCapacitySavings =
    optimisedSelfServeCost * METERLINE_COMMITTED_DISCOUNT;
  const optimisedWithMeterlineCost = Math.max(
    0,
    optimisedSelfServeCost - committedCapacitySavings
  );

  const selfServeTotal =
    downgradeSavings + cachingSavings + batchSavings + routingSavings;
  const totalWithMeterline = selfServeTotal + committedCapacitySavings;

  return {
    lineId: input.id,
    label: input.label,
    currentModel,
    targetModel,
    routingSmallModel,
    routingEasyShareApplied,
    currentMonthlyCost,
    optimisedSelfServeCost,
    optimisedWithMeterlineCost,
    levers: {
      downgrade: downgradeSavings,
      caching: cachingSavings,
      batch: batchSavings,
      routing: routingSavings,
      committedCapacity: committedCapacitySavings,
      selfServeTotal,
      totalWithMeterline,
    },
    recommendationReason: buildRecommendationReason(
      currentModel,
      targetModel,
      input.taskType,
      downgradeSavings,
      cachingSavings,
      batchSavings,
      routingSavings
    ),
    topOptions,
    cachingNote,
    batchNote,
  };
}

/**
 * Aggregates deterministic cost and lever breakdowns across all workload lines.
 */
export function calculatePortfolioCost(
  lines: WorkloadLineInput[]
): PortfolioCostResult {
  const lineResults = lines.map(calculateLineCost);

  const initial: LeverBreakdown = {
    downgrade: 0,
    caching: 0,
    batch: 0,
    routing: 0,
    committedCapacity: 0,
    selfServeTotal: 0,
    totalWithMeterline: 0,
  };

  let currentMonthlyCost = 0;
  let optimisedSelfServeCost = 0;
  let optimisedWithMeterlineCost = 0;

  for (const res of lineResults) {
    currentMonthlyCost += res.currentMonthlyCost;
    optimisedSelfServeCost += res.optimisedSelfServeCost;
    optimisedWithMeterlineCost += res.optimisedWithMeterlineCost;
    initial.downgrade += res.levers.downgrade;
    initial.caching += res.levers.caching;
    initial.batch += res.levers.batch;
    initial.routing += res.levers.routing;
    initial.committedCapacity += res.levers.committedCapacity;
    initial.selfServeTotal += res.levers.selfServeTotal;
    initial.totalWithMeterline += res.levers.totalWithMeterline;
  }

  return {
    lines: lineResults,
    currentMonthlyCost,
    optimisedSelfServeCost,
    optimisedWithMeterlineCost,
    selfServeMonthlySavings: initial.selfServeTotal,
    totalMonthlySavings: initial.totalWithMeterline,
    selfServeAnnualSavings: initial.selfServeTotal * 12,
    totalAnnualSavings: initial.totalWithMeterline * 12,
    levers: initial,
  };
}

