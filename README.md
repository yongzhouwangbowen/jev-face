# JevFace

JevFace is a browser experiment in direct model-mediated emotional feedback. Each text revision is
evaluated by Jev against 52 independent ARKit-compatible facial actions plus three head axes. The
answers drive a parameterized 3D face directly; there is no emotion label or hand-authored emotion
preset between Jev and the mesh.

## Run

Requirements: Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local
```

Set `TYPESAFE_API_KEY` in `.env.local`, then:

```bash
npm run dev
```

Open `http://localhost:3000`.

For UI development without consuming Jev requests, set `JEV_MOCK=true`. Mock mode only tests the
rendering and request pipeline; its values are deterministic noise and are not emotional judgments.
`JEV_MIN_CONFIDENCE` controls the per-channel uncertainty gate and defaults to `0.1`; lowering it
produces more jagged motion, while raising it produces a sparser face.

## Modes

- **逐字符 / strict:** sends every non-IME text change and ignores stale responses at render time.
- **最新优先 / latest:** debounces for 75 ms and aborts superseded requests.
- **回应文本 / react:** the face behaves as a silent conversational partner responding to the text.
- **体现文本 / mirror:** the face embodies the expression carried by the text.
- **惯性 / embodied:** each actuator reaches Jev's target through a damped spring.
- **原始 / raw:** applies Jev's target immediately.

The instrument panel exposes all channel values, raw model metadata, request ordering, model
capability mismatches, and manual slider calibration.

## Validation

```bash
npm run typecheck
npm test
npm run build
```

See `docs/architecture.md`, `docs/prior-art.md`, and `THIRD_PARTY_NOTICES.md` for design, prior-art,
and asset details.
