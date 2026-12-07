const integerFromEnv = (value: string | undefined, fallback: number): number => {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const unitFromEnv = (value: string | undefined, fallback: number): number => {
  const parsed = Number.parseFloat(value ?? "");
  return Number.isFinite(parsed) ? Math.min(1, Math.max(0, parsed)) : fallback;
};

export const serverEnv = {
  apiKey: process.env.TYPESAFE_API_KEY,
  model: process.env.TYPESAFE_MODEL || "jev-1.13.0",
  timeoutMs: integerFromEnv(process.env.JEV_REQUEST_TIMEOUT_MS, 2500),
  maxTextLength: integerFromEnv(process.env.JEV_MAX_TEXT_LENGTH, 4000),
  minConfidence: unitFromEnv(process.env.JEV_MIN_CONFIDENCE, 0.1),
  mock: process.env.JEV_MOCK === "true",
};
