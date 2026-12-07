import { z } from "zod";
import type { ActuatorEvaluation, FaceFrame } from "./frame";

export const evaluationRequestSchema = z.object({
  revision: z.number().int().nonnegative(),
  text: z.string().max(4000),
  profile: z.enum(["react", "mirror"]).default("react"),
});

export type EvaluationRequest = z.infer<typeof evaluationRequestSchema>;

export interface EvaluationResponse {
  revision: number;
  model: string;
  latencyMs: number;
  frame: FaceFrame;
  evaluations: Record<string, ActuatorEvaluation>;
  usage: {
    inputTokens: number;
    outputTokens: number;
  };
  mocked: boolean;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
  };
}
