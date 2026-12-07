# JevFace architecture

JevFace treats Jev as a direct facial actuator, not as an emotion classifier.

```text
text revision
  -> one System One request with 55 independent Score questions
  -> raw per-action scores and probability distributions
  -> ARKit-compatible actuator frame
  -> raw or spring-body temporal transport
  -> TalkingHead realtime morph targets
```

## No emotion intermediary

There is no `joy`, `sadness`, or `anger` routing layer. Every actuator asks Jev how strongly its
own physical action should participate in the face's response. Left and right actions are separate;
opposing actions may coexist. That inconsistency is preserved as experimental output.

The shared control policy establishes a neutral default: unsupported channels stay off. Support may
come from explicit wording or ordinary pragmatic inference about relationships, memory, loss, longing,
social tension, understatement, irony, and incomplete speech. Explicitly named or commanded facial
actions take priority, and motion words are interpreted as one recognizable held endpoint rather than
a mixture of every phase. Jev still judges physical actuators directly; there is no intermediate
emotion label or library of gesture presets.

Jev's full Score probability distribution and confidence remain visible in diagnostics. Channels
below `JEV_MIN_CONFIDENCE` default to neutral instead of acting on an answer Jev marks as ambiguous.
Accepted muscle-like scores use a squared response curve so a low score remains a trace rather than
turning into a visibly strong morph. Eye direction is positional and therefore linear; eye widening
uses a gentler exponent of `1.25`. This gate is per channel: it never resolves conflicts between two
independently confident actions.

Raw evaluations preserve every independent Jev answer. Before rendering, only pairs that represent
opposite directions on the same physical degree of freedom (such as one eye looking both up and down)
are converted to their signed net value. Expressive contradictions such as simultaneous smile and
frown channels remain untouched.

## Rendering safety

The renderer clamps each channel to the range supported by its mesh and nets physically impossible
direction pairs. It does not reconcile expressive conflicts. The API response retains raw scores,
confidence, and level probabilities so the visible face can always be traced back to Jev's answers.

TalkingHead's built-in mood, pose, gaze, and mouth animation queue is cleared after loading. The
skeleton is fixed to its straight pose, while all registered face and head channels use real-time
values. This prevents an undocumented preset or idle animation from coordinating Jev's output.
TalkingHead's default brow-to-blink limiter is also disabled so eyebrow values cannot silently close
the eyes behind Jev's independent eyelid channels.

## Request semantics

- `strict`: every accepted input event starts an evaluation. Responses carry a revision and stale
  responses are recorded but never rendered.
- `latest`: waits 75 ms and aborts superseded work for a lower-cost interactive mode.
- IME composition is treated as one semantic edit and submitted at `compositionend`.

## Asset boundary

The app's stable internal interface is the ARKit-compatible actuator registry. TalkingHead and the
CC0 MPFB model are the first renderer implementation. A future ICT-FaceKit GLB can replace the model
without changing prompts, API contracts, scheduling, or diagnostics.
