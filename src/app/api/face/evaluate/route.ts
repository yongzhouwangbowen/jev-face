import { NextResponse } from "next/server";
import { evaluationRequestSchema, type ApiErrorBody } from "@/domain/contracts";
import { createMockEvaluation } from "@/server/mock";
import { evaluateFace } from "@/server/jev";
import { serverEnv } from "@/server/env";

export const runtime = "nodejs";

const errorResponse = (status: number, code: string, message: string) =>
  NextResponse.json<ApiErrorBody>({ error: { code, message } }, { status });

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "invalid_json", "Request body must be valid JSON.");
  }

  const parsed = evaluationRequestSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(422, "invalid_request", parsed.error.issues[0]?.message ?? "Invalid request.");
  }

  if (parsed.data.text.length > serverEnv.maxTextLength) {
    return errorResponse(413, "text_too_long", `Text is limited to ${serverEnv.maxTextLength} characters.`);
  }

  if (!parsed.data.text.trim()) {
    return errorResponse(422, "empty_text", "Text must contain at least one visible character.");
  }

  try {
    const result = serverEnv.mock
      ? createMockEvaluation(parsed.data)
      : await evaluateFace(parsed.data, request.signal);
    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (request.signal.aborted) {
      return errorResponse(499, "request_aborted", "The evaluation was superseded by newer input.");
    }
    const message = error instanceof Error ? error.message : "Unknown upstream error.";
    const missingKey = message.includes("TYPESAFE_API_KEY") || message.includes("No API key");
    return errorResponse(
      missingKey ? 503 : 502,
      missingKey ? "jev_not_configured" : "jev_upstream_error",
      missingKey ? "Set TYPESAFE_API_KEY in .env.local, or enable JEV_MOCK=true." : "Jev evaluation failed. Try again shortly.",
    );
  }
}
