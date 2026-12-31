// List prices per AI model, shared by every Isaly app (Isaly App Foundation, "AI usage and
// quotas": telemetry per call with "an estimated cost from a per-model price table whose prices
// are marked as confirmed or not").
//
// US dollars per million tokens, paid tier, standard requests. Reasoning ("thinking") tokens are
// billed as output. Used only to estimate cost for the operator; never shown to users and never
// used to allow or refuse a call.
//
// One table for all apps, so the same model has the same price in every app's telemetry. A model
// that is not listed has no estimate (null), never a guess. `confirmed: true` means Isaly has
// checked the price against the provider's own price list (date in the comment); `confirmed:
// false` marks a price that has not been checked yet. When an app starts using a new model, add
// it here first and release a new version.

import { bareModelId } from "./ai-models.js";

export type AiModelPrice = {
  inputUsdPerMTok: number;
  outputUsdPerMTok: number;
  /** A higher price for the whole request when its prompt is longer than inputTokensAbove. */
  longContext?: { inputTokensAbove: number; inputUsdPerMTok: number; outputUsdPerMTok: number };
  confirmed: boolean;
};

export const AI_MODEL_PRICES: Readonly<Record<string, AiModelPrice>> = {
  // Google Gemini. Confirmed by the owner on 2026-12-04 against Google's price list.
  "gemini-3.1-flash-lite": { inputUsdPerMTok: 0.25, outputUsdPerMTok: 1.5, confirmed: true },
  "gemini-3-flash-preview": { inputUsdPerMTok: 0.5, outputUsdPerMTok: 3, confirmed: true },
  "gemini-3.1-pro-preview": {
    inputUsdPerMTok: 2,
    outputUsdPerMTok: 12,
    longContext: { inputTokensAbove: 200_000, inputUsdPerMTok: 4, outputUsdPerMTok: 18 },
    confirmed: true,
  },
  // Not confirmed: from third-party price trackers (2026-12-13). Check ai.google.dev/pricing.
  "gemini-3.5-flash": { inputUsdPerMTok: 1.5, outputUsdPerMTok: 9, confirmed: false },
  // Anthropic Claude. Not confirmed: from Anthropic's model list (2026-12-13). Check
  // claude.com/pricing.
  "claude-sonnet-5": { inputUsdPerMTok: 2, outputUsdPerMTok: 10, confirmed: false },
  // Not confirmed: from Anthropic's model list (2026-12-10). The dated name is the same model.
  "claude-sonnet-4-6": { inputUsdPerMTok: 3, outputUsdPerMTok: 15, confirmed: false },
  "claude-haiku-4-5": { inputUsdPerMTok: 1, outputUsdPerMTok: 5, confirmed: false },
  "claude-haiku-4-5-20251001": { inputUsdPerMTok: 1, outputUsdPerMTok: 5, confirmed: false },
};

export function aiModelPrice(model: string | null | undefined): AiModelPrice | null {
  if (!model) return null;
  const id = bareModelId(model);
  return Object.prototype.hasOwnProperty.call(AI_MODEL_PRICES, id)
    ? (AI_MODEL_PRICES[id] ?? null)
    : null;
}

/** Token counts as the provider reported them. Missing or null counts as nothing. */
export type AiTokenCounts = {
  inputTokens?: number | null;
  outputTokens?: number | null;
  thinkingTokens?: number | null;
};

const tokens = (v: number | null | undefined): number =>
  typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0;

/** Estimated cost in US dollars, rounded to millionths. null when the model has no price or the
 * provider reported no tokens. */
export function estimateAiCostUsd(
  model: string | null | undefined,
  counts: AiTokenCounts,
): number | null {
  const price = aiModelPrice(model);
  if (!price) return null;
  const input = tokens(counts.inputTokens);
  const output = tokens(counts.outputTokens) + tokens(counts.thinkingTokens);
  if (input === 0 && output === 0) return null;
  const rate =
    price.longContext && input > price.longContext.inputTokensAbove ? price.longContext : price;
  const usd = (input * rate.inputUsdPerMTok + output * rate.outputUsdPerMTok) / 1_000_000;
  return Math.round(usd * 1_000_000) / 1_000_000;
}
