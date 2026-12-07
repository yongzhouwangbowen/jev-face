import { describe, expect, it } from "vitest";
import { ACTUATORS } from "@/domain/actuators";
import { clampActuatorValue, createNeutralFrame, resolvePhysicalOpposites } from "@/domain/frame";

describe("face frames", () => {
  it("creates a complete zeroed frame", () => {
    const frame = createNeutralFrame();
    expect(Object.keys(frame)).toHaveLength(ACTUATORS.length);
    expect(Object.values(frame).every((value) => value === 0)).toBe(true);
  });

  it("clamps unipolar and bipolar values", () => {
    const jawOpen = ACTUATORS.find((item) => item.id === "jawOpen")!;
    const headYaw = ACTUATORS.find((item) => item.id === "headRotateY")!;
    expect(clampActuatorValue(jawOpen, -1)).toBe(0);
    expect(clampActuatorValue(jawOpen, 5)).toBe(jawOpen.renderScale);
    expect(clampActuatorValue(headYaw, -5)).toBe(-headYaw.renderScale);
    expect(clampActuatorValue(headYaw, 5)).toBe(headYaw.renderScale);
  });

  it("nets only physically antagonistic directional channels", () => {
    const frame = createNeutralFrame();
    frame.eyeLookUpLeft = 0.7;
    frame.eyeLookDownLeft = 0.3;
    frame.mouthSmileLeft = 0.4;
    frame.mouthFrownLeft = 0.2;
    const resolved = resolvePhysicalOpposites(frame);
    expect(resolved.eyeLookUpLeft).toBeCloseTo(0.4);
    expect(resolved.eyeLookDownLeft).toBe(0);
    expect(resolved.mouthSmileLeft).toBe(0.4);
    expect(resolved.mouthFrownLeft).toBe(0.2);
  });
});
