# Layer prompts — Doubao (豆包) manual workflow

This skill draws every layer **by hand in the web version of Doubao** (or any AI image tool that
accepts a reference image + prompt). No API, no per-image billing.

## Doubao operation pattern (same for every layer)

1. Open Doubao (doubao.com or the app) → AI 生图 → **upload the reference image**
   (group A layers: `master.png`; group B face layers: `layers/face-crop-ref.png`)
2. Paste the layer prompt below. Doubao understands English fine; Chinese works too — if you
   translate, keep the two core constraints: **"change only X, everything else pixel-identical"**
   and **"background transparent or pure white"**.
3. Pick 3:4 ratio if offered (if not, fine — `ingest.mjs` rescales everything).
4. Download, rename to `downloads/<id>.png`, move on. Regenerate only what you dislike.

Placeholder layers (back_hair / brows for animals, or any layer that should be empty): do not ask
Doubao at all — make a plain white image locally (any paint tool). `clean` converts it to fully
transparent.

## Guard sentence (prefix every full/face layer prompt)

```text
Keep the EXACT same canvas, framing, character scale, pose and pixel positions as the reference image; do not crop, zoom, shift, mirror or restyle. Output a true transparent background (alpha 0 everywhere outside the requested part); no checkerboard, no white, no grey, no green screen.
```

If the tool cannot output transparency, drop that sentence and keep the rest; `clean` removes the
flat white background automatically.

## Master prompt (step 1)

```text
Redraw this character EXACTLY as the reference: same face, same colors, same style, same
proportions. Full body, front-facing, standing upright, arms slightly away from the body,
tail (if any) clearly visible to the side. Flat pure white #FFFFFF background, no border,
no shadow, no text. 3:4 portrait composition, character centered.
```

## The 12 layer prompts (standard tier)

### Group A — reference `master.png`

**cutout**
```text
Extract the ENTIRE character exactly as drawn (ears, face, whiskers, body, arms, legs, paws and
tail) and remove ONLY the white background. Do not change, add or remove anything on the
character. Keep soft natural alpha on the thin whisker tips.
```

**back_hair** — placeholder: local white image (or: "output a fully transparent image, no content")

**body**
```text
Extract ONLY the body: torso, arms, legs and paws. Remove the entire head (face and ears), the
tail, the whiskers and the white background. Where the tail was attached, reconstruct the body
and rear smoothly in the same fur texture and lineart.
```

**tail** (or any `extras` entry — use its `prompt` + `removeHint` from profile.json)
```text
Extract ONLY the tail, exactly as drawn, at its exact position and size. Anatomically complete
the part of the tail hidden behind the body and legs. Remove the head, face, ears, body, limbs
and the white background.
```

**front_hair** (cat variant: whiskers)
```text
Extract ONLY the whiskers: the long thin dark-brown whisker lines in front of both cheeks, with
soft natural alpha at the tips. Remove the face, eyes, ears, body, tail and the white background.
```

### Group B — reference `layers/face-crop-ref.png`

**head_base**
```text
Extract ONLY the bare head base: the head shape with both ears, as plain fur/skin. Remove both
eyes with lashes and highlights, the nose, the mouth, the whiskers and the white background.
Paint clean continuous fur where the eyes, nose, mouth and whiskers were, matching the exact fur
tone and shading of the reference; keep ear insides exactly like the reference. No sketch lines,
no outlines of the removed features.
```

**eye_white**
```text
Extract ONLY both eyes WITHOUT their black irises: the eye outline, the upper and lower eyelid
lines, at exactly their reference positions. Remove the black irises and pupils and paint clean
white in their place, so a separate iris can slide behind the lids. Remove fur, nose, mouth,
whiskers and background.
```

**iris**
```text
Extract ONLY the two irises with their pupils and highlights at exactly their reference positions
and sizes. Complete each iris as a full closed oval, painting the parts hidden under the upper and
lower eyelids, so no flat cut edge remains. Remove the white sclera, eyelids, fur and background.
```

**eyes_closed** — whole-image EDIT, pure white background kept
```text
Edit the reference image: gently close BOTH eyes (relaxed closed eyelids, each lash line curving
softly downward), in exactly the same lineart and colouring. Keep everything else exactly
identical: same canvas, framing, pose, fur, ears, nose, mouth, whiskers and background,
pixel for pixel.
```

**brows** — placeholder: local white image (or: "fully transparent image, no content")

**mouth_closed**
```text
Extract ONLY the closed mouth exactly as in the reference (the small pink nose and the mouth
line) at its exact position and size. Remove the fur, eyes, whiskers and everything else.
```

**mouth_open** — whole-image EDIT, pure white background kept
```text
Edit the reference image: change ONLY the mouth into an open talking mouth (as if saying "ah")
below the nose, about 1.3x the reference mouth width, with a dark-red mouth interior, a hint of
upper teeth and the tongue, in exactly the same lineart and colouring. Keep everything else
exactly identical: same canvas, framing, pose, fur, eyes, whiskers and background,
pixel for pixel.
```

## profile.json

```json
{
  "tier": "standard",
  "name": { "zh": "小橘", "en": "Mikan" },
  "intro": { "zh": "...", "en": "..." },
  "baseline": {
    "skin": "fur/skin colour + lineart description, keeps face layers from drifting in colour",
    "jaw": "jawline note, e.g. soft rounded jaw, no heavy jawline"
  },
  "faceBox": { "cx": 0.5, "cy": 0.26, "w": 0.7 },
  "extras": [
    {
      "id": "tail",
      "role": "accessory_body",
      "z": "behind_body",
      "removeHint": "the tail that curves out to the side of the body (keep the legs and body intact)",
      "prompt": "Extract ONLY the tail, ..."
    }
  ],
  "layerNotes": {
    "back_hair": "per-layer override sentence (animals: fully transparent)",
    "brows": "...",
    "front_hair": "cat: extract ONLY the whiskers ...",
    "body": "remove head + tail, reconstruct smoothly ..."
  }
}
```

Field notes:

- `faceBox` `{cx, cy, w}`: normalized head centre and width. The 7 face layers are generated on
  this zoomed crop (written to `layers/face-crop-ref.png` by `ingest.mjs facecrop`) and pasted
  back at the same coordinates — a small head on the full canvas will not line up.
- `extras[].role`: `hair_tail` (swings from its top) / `accessory_head` (attached to head,
  rotates) / `accessory_body` (attached to body).
- `extras[].z`: `behind_back_hair` / `behind_body` / `above_body` / `above_front_hair`.
  **Match the original picture's occlusion**, e.g. a tail behind the body → `behind_body`.
- `layerNotes`: free-form per-layer sentences appended to that layer's prompt; this is how you
  tell a cat "no hair, no brows, front_hair = whiskers".