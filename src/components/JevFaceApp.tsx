"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { ACTUATOR_BY_ID } from "@/domain/actuators";
import { AVATARS, DEFAULT_AVATAR_ID, getAvatar, type AvatarId } from "@/domain/avatars";
import { clampActuatorValue, createNeutralFrame, type FaceFrame } from "@/domain/frame";
import { useJevController, type PromptProfile, type RequestMode } from "@/hooks/useJevController";
import { AvatarStage, type MotionMode } from "./AvatarStage";
import { DebugPanel } from "./DebugPanel";

export function JevFaceApp() {
  const controller = useJevController();
  const [text, setText] = useState("");
  const [requestMode, setRequestMode] = useState<RequestMode>("strict");
  const [motionMode, setMotionMode] = useState<MotionMode>("embodied");
  const [profile, setProfile] = useState<PromptProfile>("react");
  const [avatarId, setAvatarId] = useState<AvatarId>(DEFAULT_AVATAR_ID);
  const [debugOpen, setDebugOpen] = useState(false);
  const [calibration, setCalibration] = useState(false);
  const [manualFrame, setManualFrame] = useState<FaceFrame>(() => createNeutralFrame());
  const [missingTargets, setMissingTargets] = useState<string[]>([]);
  const composingRef = useRef(false);
  const compositionSubmissionRef = useRef<string | null>(null);

  const visibleFrame = calibration ? manualFrame : controller.frame;
  const avatar = getAvatar(avatarId);
  const statusLabel = useMemo(() => {
    if (controller.error) return controller.error;
    if (controller.inFlight > 0) return `${controller.inFlight} 个直觉判断进行中`;
    if (controller.latest) return `${controller.latest.model} · ${controller.latest.latencyMs} ms`;
    return "等待输入";
  }, [controller.error, controller.inFlight, controller.latest]);

  const submit = useCallback((
    value: string,
    nextRequestMode: RequestMode = requestMode,
    nextProfile: PromptProfile = profile,
  ) => {
    if (!calibration) controller.submit(value, nextRequestMode, nextProfile);
  }, [calibration, controller, profile, requestMode]);

  const handleChange = (value: string) => {
    setText(value);
    if (composingRef.current) return;
    if (compositionSubmissionRef.current !== null) {
      const alreadySubmitted = compositionSubmissionRef.current === value;
      compositionSubmissionRef.current = null;
      if (alreadySubmitted) return;
    }
    submit(value);
  };

  const setManualValue = (id: string, value: number) => {
    const actuator = ACTUATOR_BY_ID.get(id);
    if (!actuator) return;
    setManualFrame((previous) => ({
      ...previous,
      [id]: clampActuatorValue(actuator, value),
    }));
  };

  return (
    <main className={`app-shell ${debugOpen ? "debug-open" : ""}`}>
      <section className="experience-panel">
        <header className="topbar">
          <div className="brand">
            <span className="brand-mark" />
            <div>
              <strong>JevFace</strong>
              <small>model intuition → facial actuation</small>
            </div>
          </div>
          <button className="ghost-button" type="button" onClick={() => setDebugOpen((value) => !value)}>
            {debugOpen ? "关闭仪表" : "打开仪表"}
          </button>
        </header>

        <div className="face-area">
          <AvatarStage
            avatar={avatar}
            frame={visibleFrame}
            motionMode={motionMode}
            onCapabilities={setMissingTargets}
          />
        </div>

        <section className="composer-card">
          <div className="mode-bar">
            <label>
              人物
              <select value={avatarId} onChange={(event) => setAvatarId(event.target.value as AvatarId)}>
                {AVATARS.map((candidate) => (
                  <option key={candidate.id} value={candidate.id}>
                    {candidate.name}{candidate.id === "brunette" ? "（非商用）" : ""}
                  </option>
                ))}
              </select>
            </label>
            <label>
              请求
              <select
                value={requestMode}
                onChange={(event) => {
                  const value = event.target.value as RequestMode;
                  setRequestMode(value);
                  submit(text, value, profile);
                }}
              >
                <option value="strict">逐字符</option>
                <option value="latest">最新优先</option>
              </select>
            </label>
            <label>
              身体
              <select value={motionMode} onChange={(event) => setMotionMode(event.target.value as MotionMode)}>
                <option value="embodied">惯性</option>
                <option value="raw">原始</option>
              </select>
            </label>
            <label>
              视角
              <select
                value={profile}
                onChange={(event) => {
                  const value = event.target.value as PromptProfile;
                  setProfile(value);
                  submit(text, requestMode, value);
                }}
              >
                <option value="react">回应文本</option>
                <option value="mirror">体现文本</option>
              </select>
            </label>
            <span className={`status-pill status-${controller.status}`}><i />{statusLabel}</span>
          </div>

          <textarea
            value={text}
            maxLength={4000}
            disabled={calibration}
            placeholder={calibration ? "手动校准模式已启用" : "写下一句话，观察 Jev 如何直接牵动这张脸……"}
            aria-label="输入让人脸回应的文本"
            onCompositionStart={() => {
              composingRef.current = true;
              compositionSubmissionRef.current = null;
            }}
            onCompositionEnd={(event) => {
              const value = event.currentTarget.value;
              composingRef.current = false;
              compositionSubmissionRef.current = value;
              submit(value);
            }}
            onChange={(event) => handleChange(event.target.value)}
          />
          <footer className="composer-footer">
            <span>revision {controller.revision}</span>
            <span>{avatar.licenseLabel}</span>
            <span>{text.length} / 4000</span>
            <button
              type="button"
              onClick={() => {
                setText("");
                controller.reset();
              }}
            >
              清空
            </button>
          </footer>
        </section>
      </section>

      {debugOpen && (
        <DebugPanel
          latest={controller.latest}
          frame={visibleFrame}
          traces={controller.traces}
          missingTargets={missingTargets}
          calibration={calibration}
          onCalibrationChange={(value) => {
            setCalibration(value);
            if (value) setManualFrame({ ...controller.frame });
            else submit(text);
          }}
          onManualChange={setManualValue}
        />
      )}
    </main>
  );
}
