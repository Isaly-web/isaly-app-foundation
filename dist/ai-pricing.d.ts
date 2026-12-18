export type AiModelPrice = {
    inputUsdPerMTok: number;
    outputUsdPerMTok: number;
    /** A higher price for the whole request when its prompt is longer than inputTokensAbove. */
    longContext?: {
        inputTokensAbove: number;
        inputUsdPerMTok: number;
        outputUsdPerMTok: number;
    };
    confirmed: boolean;
};
export declare const AI_MODEL_PRICES: Readonly<Record<string, AiModelPrice>>;
export declare function aiModelPrice(model: string | null | undefined): AiModelPrice | null;
/** Token counts as the provider reported them. Missing or null counts as nothing. */
export type AiTokenCounts = {
    inputTokens?: number | null;
    outputTokens?: number | null;
    thinkingTokens?: number | null;
};
/** Estimated cost in US dollars, rounded to millionths. null when the model has no price or the
 * provider reported no tokens. */
export declare function estimateAiCostUsd(model: string | null | undefined, counts: AiTokenCounts): number | null;
