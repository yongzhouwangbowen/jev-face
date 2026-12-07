import { ACTUATORS } from "@/domain/actuators";
import type { EvaluationRequest, EvaluationResponse } from "@/domain/contracts";
import { createNeutralFrame, decodeActuatorScore } from "@/domain/frame";

const hashUnit = (input: string): number => {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) / 4294967295;
};

export const createMockEvaluation = (request: EvaluationRequest): EvaluationResponse => {
  const frame = createNeutralFrame();
  const evaluations: EvaluationResponse["evaluations"] = {};
  const strength = Math.min(1, request.text.trim().length / 18);

  for (const actuator of ACTUATORS) {
    const score = actuator.kind === "bipolar"
      ? hashUnit(`${request.text}:${actuator.id}`) * 4
      : hashUnit(`${actuator.id}:${request.text}`) * 3.2 * strength;
    const value = decodeActuatorScore(actuator, score);
    frame[actuator.id] = value;
    evaluations[actuator.id] = {
      score,
      confidence: 0.5,
      value,
      probabilities: {},
    };
  }

  return {
    revision: request.revision,
    model: "mock-direct-actuator",
    latencyMs: 0,
    frame,
    evaluations,
    usage: { inputTokens: 0, outputTokens: 0 },
    mocked: true,
  };
};
