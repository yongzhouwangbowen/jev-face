import { TypeSafeClient, type ScoreResponse } from "@typesafe-ai/sdk";
import { ACTUATORS } from "@/domain/actuators";
import type { EvaluationRequest, EvaluationResponse } from "@/domain/contracts";
import { createNeutralFrame, decodeActuatorScore, resolvePhysicalOpposites } from "@/domain/frame";
import { serverEnv } from "./env";
import { buildFaceQuestions, buildFaceState } from "./questions";

let client: TypeSafeClient | undefined;

const getClient = (): TypeSafeClient => {
  if (!serverEnv.apiKey) {
    throw new Error("TYPESAFE_API_KEY is not configured.");
  }
  client ??= new TypeSafeClient({
    apiKey: serverEnv.apiKey,
    defaultModel: serverEnv.model,
    timeout: serverEnv.timeoutMs,
    logLevel: "warn",
    retry: {
      maxRetries: 1,
      backoffInitialMs: 150,
      backoffMaxMs: 600,
      maxRetryAfterMs: 1000,
    },
  });
  return client;
};

export const evaluateFace = async (
  request: EvaluationRequest,
  signal?: AbortSignal,
): Promise<EvaluationResponse> => {
  const startedAt = performance.now();
  const questions = buildFaceQuestions();
  const response = await getClient().systemOne(
    {
      state: buildFaceState(request.text, request.profile),
      model: serverEnv.model,
      questions,
    },
    {
      signal,
      timeout: serverEnv.timeoutMs,
    },
  );

  const frame = createNeutralFrame();
  const evaluations: EvaluationResponse["evaluations"] = {};

  for (const actuator of ACTUATORS) {
    const answer = response.answers[actuator.id] as ScoreResponse;
    const value = decodeActuatorScore(
      actuator,
      answer.score,
      answer.confidence,
      serverEnv.minConfidence,
    );
    frame[actuator.id] = value;
    evaluations[actuator.id] = {
      score: answer.score,
      confidence: answer.confidence,
      value,
      probabilities: Object.fromEntries(
        Object.entries(answer.probabilities).map(([level, probability]) => [level, Number(probability)]),
      ),
    };
  }

  return {
    revision: request.revision,
    model: response.model,
    latencyMs: Math.round(performance.now() - startedAt),
    frame: resolvePhysicalOpposites(frame),
    evaluations,
    usage: {
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
    },
    mocked: false,
  };
};
