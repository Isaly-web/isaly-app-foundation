// Model names, shared by every Isaly app's AI gateway: which values are model names and which
// models the providers have retired.

/** Models the providers have shut down (Gemini: all on 2026-12-01). An app's model setting that
 * still names one is skipped, so the feature falls back to its next setting instead of failing
 * every request. */
export const AI_RETIRED_MODELS: ReadonlySet<string> = new Set([
  "gemini-2.5-flash",
  "gemini-2.5-pro",
  "gemini-3-pro-preview",
]);

/** Gemini accepts and may answer with a "models/" prefix; prices and lists use the bare id. */
export function bareModelId(model: string): string {
  return model.startsWith("models/") ? model.slice("models/".length) : model;
}

export function isRetiredModel(model: string): boolean {
  return AI_RETIRED_MODELS.has(bareModelId(model));
}

// Lower-case letters, digits, dots and dashes ("gemini-3.5-flash", "claude-sonnet-5"), optionally
// "models/"-prefixed. API keys contain upper-case letters or underscores, so a key pasted into a
// model setting by mistake fails this and is never sent to a provider or written to a log.
const MODEL_NAME = /^(?:models\/)?[a-z][a-z0-9.-]{0,63}$/;

export function isModelName(value: string): boolean {
  return MODEL_NAME.test(value);
}
