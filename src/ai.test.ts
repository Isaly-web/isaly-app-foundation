import { describe, expect, it } from "vitest";
import {
  AI_MODEL_PRICES,
  AI_RETIRED_MODELS,
  aiModelPrice,
  bareModelId,
  estimateAiCostUsd,
  isModelName,
  isRetiredModel,
} from "./ai.js";

describe("AI model prices", () => {
  it("has a positive input and output price for every listed model", () => {
    for (const [model, price] of Object.entries(AI_MODEL_PRICES)) {
      expect(isModelName(model), model).toBe(true);
      expect(price.inputUsdPerMTok, model).toBeGreaterThan(0);
      expect(price.outputUsdPerMTok, model).toBeGreaterThan(0);
    }
  });

  it("never lists a retired model", () => {
    for (const model of Object.keys(AI_MODEL_PRICES)) {
      expect(AI_RETIRED_MODELS.has(model), model).toBe(false);
    }
  });

  it("finds a price with or without the models/ prefix, and nothing for an unlisted model", () => {
    expect(aiModelPrice("models/gemini-3.1-flash-lite")).toEqual(
      AI_MODEL_PRICES["gemini-3.1-flash-lite"],
    );
    expect(aiModelPrice("some-unknown-model")).toBeNull();
    expect(aiModelPrice("toString")).toBeNull();
    expect(aiModelPrice(null)).toBeNull();
  });
});

describe("estimateAiCostUsd", () => {
  it("prices Claude Haiku 4.5 the same with and without the date in its name", () => {
    const counts = { inputTokens: 1_000_000, outputTokens: 100_000 };
    expect(estimateAiCostUsd("claude-haiku-4-5", counts)).toBe(1.5);
    expect(estimateAiCostUsd("claude-haiku-4-5-20251001", counts)).toBe(1.5);
    expect(estimateAiCostUsd("claude-sonnet-4-6", counts)).toBe(4.5);
  });

  it("bills thinking tokens as output", () => {
    // gemini-3.1-flash-lite: $0.25 in, $1.50 out per million.
    expect(
      estimateAiCostUsd("gemini-3.1-flash-lite", {
        inputTokens: 1_000_000,
        outputTokens: 500_000,
        thinkingTokens: 500_000,
      }),
    ).toBe(1.75);
  });

  it("rounds to millionths of a dollar", () => {
    expect(estimateAiCostUsd("gemini-3.1-flash-lite", { inputTokens: 1 })).toBe(0);
    expect(
      estimateAiCostUsd("gemini-3.1-flash-lite", { inputTokens: 1000, outputTokens: 200 }),
    ).toBe(0.00055);
  });

  it("uses the long-context price when the prompt is longer than its threshold", () => {
    const short = estimateAiCostUsd("gemini-3.1-pro-preview", { inputTokens: 200_000 });
    const long = estimateAiCostUsd("gemini-3.1-pro-preview", { inputTokens: 200_001 });
    expect(short).toBe(0.4);
    expect(long).toBeCloseTo(0.800004, 6);
  });

  it("gives no estimate without a price or without any token counts", () => {
    expect(estimateAiCostUsd("some-unknown-model", { inputTokens: 100 })).toBeNull();
    expect(estimateAiCostUsd("gemini-3.1-flash-lite", {})).toBeNull();
    expect(
      estimateAiCostUsd("gemini-3.1-flash-lite", { inputTokens: null, outputTokens: null }),
    ).toBeNull();
  });
});

describe("model names", () => {
  it("accepts model ids and rejects pasted API keys", () => {
    expect(isModelName("gemini-3.5-flash")).toBe(true);
    expect(isModelName("models/gemini-3.5-flash")).toBe(true);
    expect(isModelName("claude-sonnet-5")).toBe(true);
    expect(isModelName("AIzaSyD-not-a-model")).toBe(false);
    expect(isModelName("sk_live_abc")).toBe(false);
    expect(isModelName("")).toBe(false);
  });

  it("recognises retired models with or without the prefix", () => {
    expect(isRetiredModel("gemini-2.5-flash")).toBe(true);
    expect(isRetiredModel("models/gemini-2.5-flash")).toBe(true);
    expect(isRetiredModel("gemini-3.5-flash")).toBe(false);
    expect(bareModelId("models/x")).toBe("x");
  });
});
