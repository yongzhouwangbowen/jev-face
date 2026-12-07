import { describe, expect, it } from "vitest";
import { ACTUATORS } from "@/domain/actuators";
import { decodeActuatorScore } from "@/domain/frame";

describe("actuator registry", () => {
  it("contains the 52 ARKit actions and three head axes", () => {
    expect(ACTUATORS).toHaveLength(55);
  });

  it("has unique ids and targets", () => {
    expect(new Set(ACTUATORS.map((item) => item.id)).size).toBe(ACTUATORS.length);
    expect(new Set(ACTUATORS.map((item) => item.target)).size).toBe(ACTUATORS.length);
  });

  it("decodes unipolar scores into the render range", () => {
    const jawOpen = ACTUATORS.find((item) => item.id === "jawOpen");
    expect(jawOpen).toBeDefined();
    expect(decodeActuatorScore(jawOpen!, 0)).toBe(0);
    expect(decodeActuatorScore(jawOpen!, 2)).toBe(jawOpen!.renderScale / 4);
    expect(decodeActuatorScore(jawOpen!, 4)).toBe(jawOpen!.renderScale);
  });

  it("uses actuator-specific response curves", () => {
    const eyeLookUp = ACTUATORS.find((item) => item.id === "eyeLookUpLeft")!;
    const eyeWide = ACTUATORS.find((item) => item.id === "eyeWideLeft")!;
    const mouthSmile = ACTUATORS.find((item) => item.id === "mouthSmileLeft")!;
    expect(decodeActuatorScore(eyeLookUp, 2)).toBeCloseTo(eyeLookUp.renderScale / 2);
    expect(decodeActuatorScore(eyeWide, 2)).toBeCloseTo(0.5 ** 1.25 * eyeWide.renderScale);
    expect(decodeActuatorScore(mouthSmile, 2)).toBeCloseTo(mouthSmile.renderScale / 4);
  });

  it("suppresses an actuator when Jev reports low confidence", () => {
    const eyeBlink = ACTUATORS.find((item) => item.id === "eyeBlinkLeft");
    expect(eyeBlink).toBeDefined();
    expect(decodeActuatorScore(eyeBlink!, 4, 0.09, 0.1)).toBe(0);
    expect(decodeActuatorScore(eyeBlink!, 4, 0.1, 0.1)).toBe(eyeBlink!.renderScale);
  });

  it("decodes bipolar scores around a neutral midpoint", () => {
    const headYaw = ACTUATORS.find((item) => item.id === "headRotateY");
    expect(headYaw).toBeDefined();
    expect(decodeActuatorScore(headYaw!, 2)).toBe(0);
    expect(decodeActuatorScore(headYaw!, 0)).toBe(-headYaw!.renderScale);
    expect(decodeActuatorScore(headYaw!, 4)).toBe(headYaw!.renderScale);
  });
});
