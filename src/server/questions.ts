import { score, type Questions } from "@typesafe-ai/sdk";
import { ACTUATORS, type ActuatorDefinition } from "@/domain/actuators";

const UNIPOLAR_LEVELS = [
  "Off. This action is not specifically supported in the target frame. This is the default for unrelated actions.",
  "Subtle. Specific evidence supports only a barely visible amount of this action.",
  "Visible. Specific evidence supports a clear but secondary amount of this action.",
  "Strong. This action is specifically supported as a prominent part of the target frame.",
  "Extreme. The text specifically requires this action near its plausible physical maximum.",
] as const;

const BIPOLAR_LEVELS = [
  "Strongly toward the low-end direction; the text specifically supports that direction.",
  "Slightly toward the low-end direction; the text specifically supports a small displacement.",
  "Centered and neutral. Use this default when neither direction is specifically supported.",
  "Slightly toward the high-end direction; the text specifically supports a small displacement.",
  "Strongly toward the high-end direction; the text specifically supports that direction.",
] as const;

const perspective = {
  react: "The face is a silent, emotionally attentive conversational partner. It responds with plausible empathic resonance to what the speaker means and feels; it need not mechanically copy the speaker.",
  mirror: "The face embodies the speaker's most plausible felt state, including feelings conveyed only through situation, implication, or subtext.",
} as const;

export const buildFaceState = (text: string, profile: keyof typeof perspective) => ({
  current_text: text,
  display_target: "Choose one immediately displayable held facial frame. For a motion or gesture, use its clearest recognizable held endpoint, not every phase of the movement.",
  perspective: perspective[profile],
  explicit_action_priority: "If current_text explicitly names, describes, or commands a facial action, perform that literal action as the primary intent, even in reaction mode.",
  pragmatic_inference: "Infer unstated affect from ordinary human context: time, relationships, memory, loss, longing, social tension, understatement, irony, and unfinished thoughts can all be evidence. Do not require an explicit emotion word. Do not output an emotion label; judge physical facial actions directly.",
  sparse_activation: "Neutral is the default only when neither literal content nor plausible emotional or social subtext supports the action. Do not add generic accompaniment unrelated to this particular situation.",
  expressive_commitment: "When the situation provides a coherent affective signal, commit to a visible but proportionate face instead of making every channel nearly neutral merely because several interpretations remain possible.",
  phase_exclusion: "Do not activate opposite directions or different temporal phases merely because they occur somewhere during a gesture. Activate only the direction present at the chosen held endpoint.",
  independence: "Each question controls one physical channel independently. Do not force symmetry or emotional harmony; evidence-supported asymmetry and contradiction are allowed.",
  interaction: "The text is being observed while the user types and may end mid-word or mid-thought.",
});

const questionFor = (actuator: ActuatorDefinition) =>
  score(
    {
      actuator: actuator.action,
      task: "Using current_text, its literal meaning, and its plausible emotional and social subtext under the control policy, choose this actuator's value in the single held target frame.",
    },
    actuator.kind === "bipolar" ? BIPOLAR_LEVELS : UNIPOLAR_LEVELS,
  );

export const buildFaceQuestions = (): Questions =>
  Object.fromEntries(ACTUATORS.map((actuator) => [actuator.id, questionFor(actuator)]));
