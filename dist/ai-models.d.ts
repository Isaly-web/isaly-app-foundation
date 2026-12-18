/** Models the providers have shut down (Gemini: all on 2026-12-01). An app's model setting that
 * still names one is skipped, so the feature falls back to its next setting instead of failing
 * every request. */
export declare const AI_RETIRED_MODELS: ReadonlySet<string>;
/** Gemini accepts and may answer with a "models/" prefix; prices and lists use the bare id. */
export declare function bareModelId(model: string): string;
export declare function isRetiredModel(model: string): boolean;
export declare function isModelName(value: string): boolean;
