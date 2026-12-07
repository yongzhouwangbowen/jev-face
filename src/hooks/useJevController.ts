"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ApiErrorBody, EvaluationResponse } from "@/domain/contracts";
import { createNeutralFrame, type FaceFrame } from "@/domain/frame";

export type RequestMode = "strict" | "latest";
export type PromptProfile = "react" | "mirror";

export interface RequestTrace {
  revision: number;
  status: "applied" | "stale" | "aborted" | "error";
  latencyMs?: number;
  completedAt: number;
}

export interface JevController {
  frame: FaceFrame;
  latest: EvaluationResponse | null;
  traces: RequestTrace[];
  status: "idle" | "waiting" | "error";
  inFlight: number;
  error: string | null;
  revision: number;
  submit(text: string, mode: RequestMode, profile: PromptProfile): void;
  reset(): void;
}

export const useJevController = (): JevController => {
  const [frame, setFrame] = useState<FaceFrame>(() => createNeutralFrame());
  const [latest, setLatest] = useState<EvaluationResponse | null>(null);
  const [traces, setTraces] = useState<RequestTrace[]>([]);
  const [status, setStatus] = useState<JevController["status"]>("idle");
  const [inFlight, setInFlight] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const revisionRef = useRef(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controllersRef = useRef(new Map<number, AbortController>());

  const appendTrace = useCallback((trace: RequestTrace) => {
    setTraces((previous) => [trace, ...previous].slice(0, 24));
  }, []);

  const perform = useCallback(async (text: string, requestRevision: number, profile: PromptProfile) => {
    const controller = new AbortController();
    controllersRef.current.set(requestRevision, controller);
    setInFlight((count) => count + 1);
    setStatus("waiting");
    setError(null);

    try {
      const response = await fetch("/api/face/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revision: requestRevision, text, profile }),
        cache: "no-store",
        signal: controller.signal,
      });

      if (!response.ok) {
        const body = (await response.json()) as ApiErrorBody;
        throw new Error(body.error?.message || `Evaluation failed with HTTP ${response.status}.`);
      }

      const result = (await response.json()) as EvaluationResponse;
      const isLatest = result.revision === revisionRef.current;
      appendTrace({
        revision: result.revision,
        status: isLatest ? "applied" : "stale",
        latencyMs: result.latencyMs,
        completedAt: Date.now(),
      });

      if (isLatest) {
        setFrame(result.frame);
        setLatest(result);
        setStatus("idle");
      }
    } catch (caught) {
      if (controller.signal.aborted) {
        appendTrace({ revision: requestRevision, status: "aborted", completedAt: Date.now() });
        return;
      }
      appendTrace({ revision: requestRevision, status: "error", completedAt: Date.now() });
      if (requestRevision === revisionRef.current) {
        setError(caught instanceof Error ? caught.message : "Evaluation failed.");
        setStatus("error");
      }
    } finally {
      controllersRef.current.delete(requestRevision);
      setInFlight((count) => Math.max(0, count - 1));
    }
  }, [appendTrace]);

  const reset = useCallback(() => {
    revisionRef.current += 1;
    setRevision(revisionRef.current);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    controllersRef.current.forEach((controller) => controller.abort());
    controllersRef.current.clear();
    setFrame(createNeutralFrame());
    setLatest(null);
    setError(null);
    setStatus("idle");
  }, []);

  const submit = useCallback((text: string, mode: RequestMode, profile: PromptProfile) => {
    revisionRef.current += 1;
    const nextRevision = revisionRef.current;
    setRevision(nextRevision);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!text.trim()) {
      controllersRef.current.forEach((controller) => controller.abort());
      controllersRef.current.clear();
      setFrame(createNeutralFrame());
      setLatest(null);
      setStatus("idle");
      setError(null);
      return;
    }

    if (mode === "strict") {
      void perform(text, nextRevision, profile);
      return;
    }

    controllersRef.current.forEach((controller) => controller.abort());
    controllersRef.current.clear();
    debounceRef.current = setTimeout(() => {
      void perform(text, nextRevision, profile);
    }, 75);
  }, [perform]);

  useEffect(() => () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    controllersRef.current.forEach((controller) => controller.abort());
  }, []);

  return { frame, latest, traces, status, inFlight, error, revision, submit, reset };
};
