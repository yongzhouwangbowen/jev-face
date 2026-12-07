export type ActuatorGroup = "eyes" | "brows" | "jaw" | "mouth" | "cheeks" | "nose" | "head";
export type ActuatorKind = "unipolar" | "bipolar";

export interface ActuatorDefinition {
  id: string;
  target: string;
  label: string;
  group: ActuatorGroup;
  action: string;
  kind: ActuatorKind;
  renderScale: number;
  responseExponent: number;
}

const uni = (
  target: string,
  label: string,
  group: ActuatorGroup,
  action: string,
  renderScale = 0.92,
  responseExponent = 2,
): ActuatorDefinition => ({
  id: target,
  target,
  label,
  group,
  action,
  kind: "unipolar",
  renderScale,
  responseExponent,
});

const bi = (
  target: string,
  label: string,
  group: ActuatorGroup,
  action: string,
  renderScale: number,
): ActuatorDefinition => ({
  id: target,
  target,
  label,
  group,
  action,
  kind: "bipolar",
  renderScale,
  responseExponent: 1,
});

export const ACTUATORS = [
  uni("eyeBlinkLeft", "左眼闭合", "eyes", "close the left eyelid"),
  uni("eyeBlinkRight", "右眼闭合", "eyes", "close the right eyelid"),
  uni("eyeLookDownLeft", "左眼向下", "eyes", "turn the left eye downward", 0.92, 1),
  uni("eyeLookDownRight", "右眼向下", "eyes", "turn the right eye downward", 0.92, 1),
  uni("eyeLookInLeft", "左眼向内", "eyes", "turn the left eye inward toward the nose", 0.92, 1),
  uni("eyeLookInRight", "右眼向内", "eyes", "turn the right eye inward toward the nose", 0.92, 1),
  uni("eyeLookOutLeft", "左眼向外", "eyes", "turn the left eye outward away from the nose", 0.92, 1),
  uni("eyeLookOutRight", "右眼向外", "eyes", "turn the right eye outward away from the nose", 0.92, 1),
  uni("eyeLookUpLeft", "左眼向上", "eyes", "turn the left eye upward", 0.92, 1),
  uni("eyeLookUpRight", "右眼向上", "eyes", "turn the right eye upward", 0.92, 1),
  uni("eyeSquintLeft", "左眼眯起", "eyes", "tighten and squint the left eyelid"),
  uni("eyeSquintRight", "右眼眯起", "eyes", "tighten and squint the right eyelid"),
  uni("eyeWideLeft", "左眼睁大", "eyes", "widen the left eye", 0.92, 1.25),
  uni("eyeWideRight", "右眼睁大", "eyes", "widen the right eye", 0.92, 1.25),

  uni("browDownLeft", "左眉下压", "brows", "pull the left eyebrow downward"),
  uni("browDownRight", "右眉下压", "brows", "pull the right eyebrow downward"),
  uni("browInnerUp", "眉心抬起", "brows", "raise the inner ends of both eyebrows"),
  uni("browOuterUpLeft", "左眉外侧抬起", "brows", "raise the outer end of the left eyebrow"),
  uni("browOuterUpRight", "右眉外侧抬起", "brows", "raise the outer end of the right eyebrow"),

  uni("jawForward", "下颌前伸", "jaw", "push the jaw forward"),
  uni("jawLeft", "下颌左移", "jaw", "move the jaw toward the face's left side"),
  uni("jawRight", "下颌右移", "jaw", "move the jaw toward the face's right side"),
  uni("jawOpen", "下颌张开", "jaw", "open the jaw"),

  uni("mouthClose", "嘴唇闭合", "mouth", "press the upper and lower lips toward a closed mouth"),
  uni("mouthFunnel", "嘴唇漏斗状", "mouth", "shape the lips into a forward funnel"),
  uni("mouthPucker", "嘴唇噘起", "mouth", "pucker and protrude the lips"),
  uni("mouthLeft", "嘴部左移", "mouth", "pull the whole mouth toward the face's left side"),
  uni("mouthRight", "嘴部右移", "mouth", "pull the whole mouth toward the face's right side"),
  uni("mouthSmileLeft", "左嘴角上扬", "mouth", "pull the left mouth corner upward into a smile"),
  uni("mouthSmileRight", "右嘴角上扬", "mouth", "pull the right mouth corner upward into a smile"),
  uni("mouthFrownLeft", "左嘴角下撇", "mouth", "pull the left mouth corner downward into a frown"),
  uni("mouthFrownRight", "右嘴角下撇", "mouth", "pull the right mouth corner downward into a frown"),
  uni("mouthDimpleLeft", "左侧酒窝", "mouth", "pull the left mouth corner laterally into a dimple"),
  uni("mouthDimpleRight", "右侧酒窝", "mouth", "pull the right mouth corner laterally into a dimple"),
  uni("mouthStretchLeft", "左侧嘴唇拉伸", "mouth", "stretch the left side of the lips horizontally"),
  uni("mouthStretchRight", "右侧嘴唇拉伸", "mouth", "stretch the right side of the lips horizontally"),
  uni("mouthRollLower", "下唇内卷", "mouth", "roll the lower lip inward"),
  uni("mouthRollUpper", "上唇内卷", "mouth", "roll the upper lip inward"),
  uni("mouthShrugLower", "下唇上推", "mouth", "push the lower lip upward"),
  uni("mouthShrugUpper", "上唇抬起", "mouth", "raise the upper lip centrally"),
  uni("mouthPressLeft", "左侧嘴唇压紧", "mouth", "press and tighten the left side of the lips"),
  uni("mouthPressRight", "右侧嘴唇压紧", "mouth", "press and tighten the right side of the lips"),
  uni("mouthLowerDownLeft", "左下唇下拉", "mouth", "pull the left half of the lower lip downward"),
  uni("mouthLowerDownRight", "右下唇下拉", "mouth", "pull the right half of the lower lip downward"),
  uni("mouthUpperUpLeft", "左上唇抬起", "mouth", "raise the left half of the upper lip"),
  uni("mouthUpperUpRight", "右上唇抬起", "mouth", "raise the right half of the upper lip"),

  uni("cheekPuff", "脸颊鼓起", "cheeks", "puff the cheeks outward"),
  uni("cheekSquintLeft", "左脸颊抬起", "cheeks", "raise and tighten the left cheek"),
  uni("cheekSquintRight", "右脸颊抬起", "cheeks", "raise and tighten the right cheek"),
  uni("noseSneerLeft", "左鼻翼皱起", "nose", "wrinkle and raise the left side of the nose"),
  uni("noseSneerRight", "右鼻翼皱起", "nose", "wrinkle and raise the right side of the nose"),
  uni("tongueOut", "伸舌", "mouth", "extend the tongue visibly", 0.75),

  bi("headRotateX", "头部俯仰", "head", "move the chin from upward at the low end to downward at the high end", 0.24),
  bi("headRotateY", "头部转向", "head", "turn the face from its left at the low end to its right at the high end", 0.34),
  bi("headRotateZ", "头部侧倾", "head", "tilt the head toward its right shoulder at the low end and its left shoulder at the high end", 0.2),
] as const satisfies readonly ActuatorDefinition[];

export type ActuatorId = (typeof ACTUATORS)[number]["id"];

export const ACTUATOR_BY_ID = new Map<string, ActuatorDefinition>(
  ACTUATORS.map((actuator) => [actuator.id, actuator]),
);

export const ACTUATOR_GROUPS: readonly ActuatorGroup[] = [
  "eyes",
  "brows",
  "jaw",
  "mouth",
  "cheeks",
  "nose",
  "head",
];
