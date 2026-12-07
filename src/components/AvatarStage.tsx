"use client";

import { useEffect, useRef, useState } from "react";
import { ACTUATORS } from "@/domain/actuators";
import type { AvatarDefinition } from "@/domain/avatars";
import { createNeutralFrame, type FaceFrame } from "@/domain/frame";
import { stepSpring, type SpringChannel } from "@/lib/spring";

export type MotionMode = "raw" | "embodied";

interface AvatarStageProps {
  avatar: AvatarDefinition;
  frame: FaceFrame;
  motionMode: MotionMode;
  onCapabilities?(missing: string[]): void;
}

const EXTRA_TARGETS = ["mouthOpen", "mouthSmile", "eyesClosed", "eyesLookUp", "eyesLookDown"];

export function AvatarStage({ avatar, frame, motionMode, onCapabilities }: AvatarStageProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(frame);
  const modeRef = useRef(motionMode);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  frameRef.current = frame;
  modeRef.current = motionMode;

  useEffect(() => {
    let disposed = false;
    let animationFrame = 0;
    let head: import("@met4citizen/talkinghead").TalkingHead | undefined;

    const start = async () => {
      if (!hostRef.current) return;
      setLoading(true);
      setLoadError(null);
      try {
        const { TalkingHead } = await import("@met4citizen/talkinghead");
        if (disposed || !hostRef.current) return;

        head = new TalkingHead(hostRef.current, {
          cameraView: "head",
          cameraRotateEnable: false,
          cameraPanEnable: false,
          cameraZoomEnable: false,
          modelFPS: 60,
          modelPixelRatio: Math.min(window.devicePixelRatio, 2),
          lipsyncModules: [],
          avatarMute: true,
          avatarIdleEyeContact: 0,
          avatarIdleHeadMove: 0,
          lightAmbientIntensity: 1.45,
          lightDirectIntensity: 15,
          lightDirectPhi: 0.25,
          lightDirectTheta: 2.2,
        });

        await head.showAvatar({
          url: avatar.url,
          body: avatar.body,
          avatarMood: "neutral",
        });
        if (disposed) {
          head.dispose();
          return;
        }

        head.setPoseFromTemplate(head.poseTemplates.straight, 0);
        head.animQueue.length = 0;
        head.setView("head", {
          cameraDistance: avatar.camera.distance,
          cameraY: avatar.camera.y,
        });

        for (const target of ["eyeBlinkLeft", "eyeBlinkRight"]) {
          if (head.mtAvatar[target]) {
            head.mtAvatar[target].limit = null;
          }
        }

        const available = new Set(head.getMorphTargetNames());
        const missing = ACTUATORS.filter((actuator) => !available.has(actuator.target)).map((actuator) => actuator.target);
        onCapabilities?.(missing);

        const neutral = createNeutralFrame();
        const channels = Object.fromEntries(
          ACTUATORS.map((actuator) => [actuator.id, { value: neutral[actuator.id], velocity: 0 }]),
        ) as Record<string, SpringChannel>;

        for (const target of EXTRA_TARGETS) {
          if (head.mtAvatar[target]) {
            Object.assign(head.mtAvatar[target], { realtime: 0, needsUpdate: true });
          }
        }

        let previousTime = performance.now();
        const animate = (time: number) => {
          if (!head || disposed) return;
          const deltaSeconds = Math.min(0.04, Math.max(0.001, (time - previousTime) / 1000));
          previousTime = time;

          for (const actuator of ACTUATORS) {
            const target = frameRef.current[actuator.id];
            const next = modeRef.current === "raw"
              ? { value: target, velocity: 0 }
              : stepSpring(channels[actuator.id], target, deltaSeconds);
            channels[actuator.id] = next;
            const morph = head.mtAvatar[actuator.target];
            if (morph) Object.assign(morph, { realtime: next.value, needsUpdate: true });
          }
          animationFrame = requestAnimationFrame(animate);
        };

        setLoading(false);
        animationFrame = requestAnimationFrame(animate);
      } catch (error) {
        if (disposed) return;
        setLoadError(error instanceof Error ? error.message : "Unable to load the 3D face.");
        setLoading(false);
      }
    };

    void start();
    return () => {
      disposed = true;
      cancelAnimationFrame(animationFrame);
      head?.dispose();
    };
  }, [avatar, onCapabilities]);

  return (
    <div className="avatar-shell">
      <div ref={hostRef} className="avatar-host" aria-label="Jev controlled parameterized face" />
      {loading && <div className="avatar-overlay">正在加载参数化人脸…</div>}
      {loadError && <div className="avatar-overlay avatar-error">{loadError}</div>}
      <div className="face-caption">
        <span>{avatar.name.toUpperCase()} / {avatar.sourceLabel.toUpperCase()}</span>
        <span>55 CHANNELS</span>
      </div>
    </div>
  );
}
