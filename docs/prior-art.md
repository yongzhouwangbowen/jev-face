# Prior art and renderer decision

JevFace reuses an existing facial rig and browser runtime instead of spending the MVP on mesh,
rigging, export, and renderer infrastructure.

## Selected foundation

### TalkingHead + MPFB avatar

- Project: [met4citizen/TalkingHead](https://github.com/met4citizen/TalkingHead), MIT.
- Runtime: browser-native Three.js/WebGL with a direct real-time morph-target interface.
- Asset: the upstream `mpfb.glb` sample is declared CC0 and contains every required ARKit facial
  target, including independently addressable left and right actions.
- Fit: JevFace can write all 52 face values plus three synthetic head axes every animation frame.

This is the MVP renderer. The Jev question protocol does not depend on TalkingHead, so it can be
replaced later without changing the direct-actuation experiment.

## Useful alternatives

| Project | Strength | Why it is not the MVP base |
| --- | --- | --- |
| [ICT-FaceKit](https://github.com/ICT-VGL/ICT-FaceKit) | MIT research face model, identity PCA, and 53 expression shapes | Excellent future custom face source, but requires an offline assembly, rigging, and GLB export pipeline |
| [three-vrm](https://github.com/pixiv/three-vrm) | Mature MIT browser runtime and custom expressions | VRM avatars do not guarantee the complete 52-channel ARKit vocabulary |
| [Kalidokit](https://github.com/yeemachine/kalidokit) | Good references for landmark mapping and temporal smoothing | Deprecated, and designed to solve motion capture rather than direct model judgment |
| [Live2D Cubism](https://www.live2d.com/en/sdk/about/) | High-quality expressive 2D characters | Core/runtime and sample-model licensing are more involved, and its parameter set is model-specific |
| [FLAME](https://flame.is.tue.mpg.de/) | High-quality parametric research head | Requires registration, licensed model files, and an offline Python fitting/render pipeline |
| [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) | FACS/ARKit-oriented character assets | Unity/FBX-oriented and needs a conversion and validation pipeline for this browser runtime |

## Upgrade path

If the experiment proves useful, the next face-model step is an ICT-FaceKit-derived head exported
with the same ARKit target names. That would add identity control and a head-only, lighter asset while
preserving the server questions, response schema, request ordering, diagnostics, and motion layer.
