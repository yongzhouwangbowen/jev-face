"use client";

import { ACTUATORS, ACTUATOR_GROUPS } from "@/domain/actuators";
import type { EvaluationResponse } from "@/domain/contracts";
import type { FaceFrame } from "@/domain/frame";
import type { RequestTrace } from "@/hooks/useJevController";

interface DebugPanelProps {
  latest: EvaluationResponse | null;
  frame: FaceFrame;
  traces: RequestTrace[];
  missingTargets: string[];
  calibration: boolean;
  onCalibrationChange(value: boolean): void;
  onManualChange(id: string, value: number): void;
}

export function DebugPanel({
  latest,
  frame,
  traces,
  missingTargets,
  calibration,
  onCalibrationChange,
  onManualChange,
}: DebugPanelProps) {
  return (
    <aside className="debug-panel">
      <div className="debug-heading">
        <div>
          <p className="eyebrow">INSTRUMENTATION</p>
          <h2>Actuator inspector</h2>
        </div>
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={calibration}
            onChange={(event) => onCalibrationChange(event.target.checked)}
          />
          手动校准
        </label>
      </div>

      <div className="metric-grid">
        <div><span>MODEL</span><strong>{latest?.model ?? "—"}</strong></div>
        <div><span>LATENCY</span><strong>{latest ? `${latest.latencyMs} ms` : "—"}</strong></div>
        <div><span>INPUT</span><strong>{latest?.usage.inputTokens ?? "—"}</strong></div>
        <div><span>OUTPUT</span><strong>{latest?.usage.outputTokens ?? "—"}</strong></div>
      </div>

      {missingTargets.length > 0 && (
        <div className="warning-box">模型缺少 {missingTargets.length} 个通道：{missingTargets.join(", ")}</div>
      )}

      <div className="actuator-scroll">
        {ACTUATOR_GROUPS.map((group) => (
          <section className="actuator-group" key={group}>
            <h3>{group}</h3>
            {ACTUATORS.filter((actuator) => actuator.group === group).map((actuator) => {
              const value = frame[actuator.id];
              const evaluation = latest?.evaluations[actuator.id];
              const minimum = actuator.kind === "bipolar" ? -actuator.renderScale : 0;
              return (
                <label className="actuator-row" key={actuator.id}>
                  <span>{actuator.label}</span>
                  <input
                    type="range"
                    min={minimum}
                    max={actuator.renderScale}
                    step="0.01"
                    value={value}
                    disabled={!calibration}
                    onChange={(event) => onManualChange(actuator.id, Number(event.target.value))}
                  />
                  <output title={evaluation ? `score ${evaluation.score.toFixed(2)}, confidence ${evaluation.confidence.toFixed(2)}` : undefined}>
                    {value.toFixed(2)}
                  </output>
                </label>
              );
            })}
          </section>
        ))}
      </div>

      <section className="trace-list">
        <h3>Latest requests</h3>
        {traces.length === 0 && <p>尚无请求。</p>}
        {traces.slice(0, 8).map((trace) => (
          <div key={`${trace.revision}-${trace.completedAt}`}>
            <span>r{trace.revision}</span>
            <span className={`trace-${trace.status}`}>{trace.status}</span>
            <span>{trace.latencyMs ? `${trace.latencyMs} ms` : "—"}</span>
          </div>
        ))}
      </section>
    </aside>
  );
}
