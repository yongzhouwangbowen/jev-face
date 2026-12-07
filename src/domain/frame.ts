import { ACTUATORS, type ActuatorDefinition, type ActuatorId } from "./actuators";

export type FaceFrame = Record<ActuatorId, number>;

export interface ActuatorEvaluation {
  score: number;
  confidence: number;
  value: number;
  probabilities: Record<string, number>;
}

export const createNeutralFrame = (): FaceFrame =>
  Object.fromEntries(ACTUATORS.map((actuator) => [actuator.id, 0])) as FaceFrame;

export const decodeActuatorScore = (
  actuator: ActuatorDefinition,
  score: number,
  confidence = 1,
  minimumConfidence = 0,
): number => {
  if (confidence < minimumConfidence) return 0;
  const normalized = Math.min(1, Math.max(0, score / 4));
  if (actuator.kind === "bipolar") {
    return (normalized * 2 - 1) * actuator.renderScale;
  }
  return normalized ** actuator.responseExponent * actuator.renderScale;
};

export const clampActuatorValue = (actuator: ActuatorDefinition, value: number): number => {
  if (actuator.kind === "bipolar") {
    return Math.min(actuator.renderScale, Math.max(-actuator.renderScale, value));
  }
  return Math.min(actuator.renderScale, Math.max(0, value));
};

const ANTAGONISTIC_PAIRS = [
  ["eyeLookUpLeft", "eyeLookDownLeft"],
  ["eyeLookUpRight", "eyeLookDownRight"],
  ["eyeLookInLeft", "eyeLookOutLeft"],
  ["eyeLookInRight", "eyeLookOutRight"],
  ["jawLeft", "jawRight"],
  ["mouthLeft", "mouthRight"],
] as const satisfies readonly (readonly [ActuatorId, ActuatorId])[];

export const resolvePhysicalOpposites = (frame: FaceFrame): FaceFrame => {
  const resolved = { ...frame };
  for (const [firstId, secondId] of ANTAGONISTIC_PAIRS) {
    const common = Math.min(resolved[firstId], resolved[secondId]);
    resolved[firstId] -= common;
    resolved[secondId] -= common;
  }
  return resolved;
};
