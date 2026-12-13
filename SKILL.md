---
name: doubao-live2d
description: >-
  Turns one character illustration into a Live2D-style interactive web character for
  free: split the character into pixel-registered transparent part layers with any
  web-based AI image generator (Doubao / 豆包 recommended, Gemini Nano Banana 3
  optional — no API key, no paid API), then local scripts calibrate, audit and ship
  everything as one self-contained HTML file (zero-dependency WebGL, mouse follow,
  blinking, lip movement, part physics, 7 expressions, Chinese / English UI, plus
  one-command demo-video export). Use when the user asks to make a Live2D model, animate their own IP or
  character illustration, turn a picture into Live2D, or build a VTuber-style web
  avatar without paying. Not for official Cubism .moc3 projects.
homepage: https://github.com/yvaine2007/doubao-live2d
license: Apache-2.0
metadata:
  author: yvaine
  version: "1.0.0"
  model: manual web generation (Doubao free tier; Gemini Nano Banana 3 optional)
---

# Doubao Live2D — 0 元把自家 IP 做成 Live2D 网页角色

Input: one character illustration. Output: `dist/index.html`, a ~0.3 MB single file that opens
straight in a browser: a character that follows the mouse, blinks, talks and sways its tail/hair.

- **Free by design.** No EvoLink/Gemini API key, no paid per-image billing. All drawing happens
  by hand in the web version of **豆包 (Doubao)** — or any other AI image tool you like — and the
  local scripts only measure and assemble.
- **Not Live2D Cubism.** No `.moc3`, no Cubism SDK. Call the result "Live2D-style web character".
- **Division of labour.** The AI *draws*: every part, the hidden areas behind other parts, the
  closed-eye and open-mouth states. Scripts *measure and assemble*: silhouette clipping,
  registration checks, landmark calibration and packaging, so positions are deterministic.
- Derived work of the `nano-banana-live2d` skill by cheercheung / EvoLinkAI
  (https://github.com/EvoLinkAI/Awesome-Nano-Banana-3-usecases-library). Upstream carries both an
  Apache-2.0 LICENSE file and a CC BY 4.0 badge; this repo satisfies both attribution regimes —
  upstream license copy in ./LICENSE, full change list and credits in ./NOTICE, and "Modified from
  upstream" notices on every changed file. Lessons learned: [references/pitfalls.md](references/pitfalls.md).

## Setup

Check the environment first (required: Node 22+; optional: ffmpeg for demo video):

```bash
node <skill-root>/scripts/check-env.mjs         # prints [OK]/[MISS]/[OPT]; exit 1 = required tool missing
```

One-shot installer, or manual equivalent:

```powershell
powershell -ExecutionPolicy Bypass -File <skill-root>\scripts\install-deps.ps1    # Windows
```
```bash
bash <skill-root>/scripts/install-deps.sh                                      # macOS / Linux
# manual equivalent:
cd <skill-root>/scripts && npm install          # sharp (+ playwright for QA)
npx playwright install chromium                 # optional, only for screenshot QA / demo video
```

ffmpeg (optional, demo video / BGM only): Windows `winget install Gyan.FFmpeg`,
macOS `brew install ffmpeg`, Debian/Ubuntu `sudo apt install ffmpeg`.
The 12 layers themselves are drawn by hand in the Doubao web app — that step cannot be scripted.

ffmpeg is needed only if you want the demo video. Below, `P=<skill-root>/scripts/live2d_pipeline.mjs`
and `I=<skill-root>/scripts/ingest.mjs`. Use one working folder per character and run commands
inside it.

## Cost and time (measured on the cat project)

| Item | Cost |
| --- | --- |
| Doubao free tier, ~12–16 generations per character | ¥0 |
| API keys, Cubism SDK, hosting | not needed |

One character end-to-end: about 1–2 hours of hands-on time, most of it watching generations.

## Workflow

### 0. Pick a tier
- **standard** (default): closed eyes, brows and an open mouth, so the character can talk
- **lite**: looks around and blinks only; the page hides Talk mode
- Parts that should sway on their own (twin tails, long locks, hats, headphones, animal tails):
  add them to `extras` in the profile (step 2)

### 1. Get `master.png` (will be resized to 1752x2336)
Upload the character illustration to Doubao (AI 生图, upload reference image) and use the master
prompt in [references/layer-prompts.md](references/layer-prompts.md): front-facing full body, flat
white #FFFFFF background, no border. Save as `master.png` in the working folder.
- If the master has a dark border: `node $I trim in.png master.png`
- Look at it before going on: front-facing, eyes open and uncovered, no hands near the face.
  Do not split a flawed master; regenerate it instead.

### 2. Write `profile.json`
Fields are documented in [references/layer-prompts.md](references/layer-prompts.md#profilejson).
- `name` / `intro`: Chinese and English, for the page card and title
- `faceBox`: `{cx, cy, w}` normalized to the master, framing the whole head (hair top, headwear,
  chin). Usually `w` 0.45–0.7. **Required**: the 7 face layers are generated on this zoomed crop
  and pasted back; a small head on the full canvas will not line up.
- `extras`: one entry per self-swaying part (`role`: `hair_tail` / `accessory_head` /
  `accessory_body`; `z`: `behind_back_hair` / `behind_body` / `above_body` / `above_front_hair`).
  **Check the z value against the original picture** — a tail drawn behind the body must be
  `behind_body`, or it will cover the hands (see pitfalls).
- `layerNotes`: per-layer override sentences for non-human characters (whiskers instead of
  front hair, fully transparent brows for animals, etc.)

### 3. Plan + face crop
```bash
node $P plan --out plan.json --profile profile.json --master master.png
node $I facecrop        # -> layers/face-crop-ref.png
```
Open `layers/face-crop-ref.png`: the crop must contain ear tips and chin. If not, fix `faceBox`
and rerun both commands.

### 4. Generate the 12 layers by hand in Doubao
For each layer in the plan (standard tier: cutout, back_hair, body, <extras>, head_base,
eye_white, iris, eyes_closed, brows, mouth_closed, mouth_open, front_hair):

1. Doubao → AI 生图 → upload the reference image (`master.png` for full-canvas layers,
   `layers/face-crop-ref.png` for the 7 face layers)
2. paste the layer prompt from [references/layer-prompts.md](references/layer-prompts.md)
3. choose 3:4 if offered; download and save as `downloads/<id>.png`
4. regenerate only the layers you dislike

Placeholder layers (a cat has no back hair / brows): create a plain white image locally instead —
`clean` turns it fully transparent. Doubao's inability to output transparency is fine: `clean`
removes flat white backgrounds for every layer.

### 5. Ingest, post-process, audit, contact sheets
```bash
node $I ingest <id> downloads/<id>.png      # once per layer; face layers paste back at crop coords
node $P clean     --plan plan.json
node $P lock      --plan plan.json
node $P calibrate --plan plan.json --profile profile.json
node $P audit     --dir .
node $P sheet     --plan plan.json
```
- **After ANY change to profile.json (z order, extras, layerNotes), rerun `calibrate` before
  `build`** — build reads the rig.json that calibrate writes, profile changes alone do nothing.
- Do not continue past a **FATAL**; fix the layer (usually one regeneration) and rerun from
  `clean`. Judge every **WARN** by eye; drift values 2–8 are normal, up to ~15 still looks fine.
- Always look at `sheets/layers-breakdown.jpg` and `sheets/recomposite-vs-master.jpg`
  (a normal re-composite difference is 1–2.5 out of 255).

### 6. Build, browser QA, demo-video export
```bash
node $P build --dir .                        # -> dist/index.html
node <skill>/scripts/qa_capture.mjs --html dist/index.html --out qa              # screenshots + qa.json
node <skill>/scripts/qa_capture.mjs --html dist/index.html --out qa --video      # + demo video (MP4)
node <skill>/scripts/qa_capture.mjs --html dist/index.html --out qa --video --video-only --bgm <music.wav>
```
`--bgm` mixes a music bed into the demo video (volume 0.7, 1.5 s fade-in, 2 s fade-out, video
stream copied): output `qa/demo-1080p-bgm.mp4`. Needs ffmpeg; without ffmpeg the script keeps the
raw webm and skips the BGM.
The demo video (`qa/demo-1080p.mp4`, ~35 s, 1080p) scripts **every interaction** of the web page in
one take: pointer-follow with the head/eyes tracking the mouse, click reaction, all 7 expressions,
talk mode (lip movement), language switch 中文→EN, layer-breakdown view, wireframe view, green-screen
background, and idle sway. `demo-steps.json` lists what happens at which second. If ffmpeg is not on
PATH the script keeps the raw `qa/demo-1080p.webm` instead (still playable anywhere).
Known QA quirk: `qa_capture.mjs` screenshots can come out blank on some headless setups (a timing
artifact, not a runtime bug); verify visually with your own probe script or a real browser.

### 7. Hand-off
- `dist/index.html`: one file, no network requests, opens by double-click or from any static
  host; sendable over WeChat as a file
- A short note: tier, audit result, remaining WARNs, known limits

## Rules
- Every layer is generated with the master (or the face crop) as reference. Never hand-edit files
  in `layers/raw/`; fix by regenerating or by changing a deterministic script.
- An extra's `removeHint` is added to part layers only, never to the cutout or the edit layers.
- Runtime changes are documented in [references/runtime.md](references/runtime.md). New UI text
  needs all three languages.
- Never call the result "official Live2D" or "a Cubism model"; say "Live2D-style web character".

## Known limits
- Web image generators do not follow exact framing ratios; the runtime frames a bust-up shot on
  phones anyway.
- When the master has half-closed eyes, the top of the iris can come out flat (audit A4 WARN).
- The head turns about ±20 degrees in 2.5D; no profile views, body turns or arm motion.
- All real-world failures encountered so far, with fixes: [references/pitfalls.md](references/pitfalls.md).