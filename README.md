# doubao-live2d — turn your own IP into a Live2D-style web character for $0

**English** | [简体中文](README.zh-CN.md)

[![Release](https://img.shields.io/github/v/release/yvaine2007/doubao-live2d)](https://github.com/yvaine2007/doubao-live2d/releases)

Turn a single character illustration into a Live2D-style web character that **blinks,
talks, follows your cursor, and swishes its tail** — shipped as a single ~0.3 MB
`index.html`: zero dependencies, works offline, share it in a chat and it just runs.

**100% free workflow**: no Nano Banana 3, no API keys, no Live2D Cubism install.
You draw the layers with a free web AI (Doubao / 豆包 recommended — any tool that
accepts a reference image + prompt works), and the scripts in this repo do the dirty
work: background removal, layer registration, rig calibration, audit, and packaging.

> This is **not** an official Live2D / Cubism model. It is a Live2D-style web
> character rendered with a self-contained WebGL runtime.

> 🎬 **Tutorial video:** [Bilibili (16:9)](https://www.bilibili.com/video/BV1vsCkzMEdV/) · [Douyin (16:9)](https://v.douyin.com/qLLsvUBjNgs/)
> The repo intentionally ships the toolchain only — character artwork is never committed,
> so a fresh clone contains no example character images.

## Features

- Mouse-follow rig (head / eyes / body), auto-blink, breathing idle
- Talking mouth shapes and 7 switchable expressions
- Independent spring physics for tail / hair / whiskers
- Bilingual UI (中文 / English), responsive on phone and desktop
- **One-command demo video export**: every interaction from the page (follow, click
  reaction, expressions, talk mode, language switch, layer breakdown, wireframe,
  green screen) is recorded into a single MP4 — optionally with a `--bgm` music bed

## Environment check & install

Required: **Node.js 22+** (npm ships with it). Optional: **ffmpeg** (demo video / BGM only),
**playwright chromium** (QA screenshots / demo video).

```bash
node scripts/check-env.mjs   # prints [OK]/[MISS]/[OPT] per tool; exit 1 if a required tool is missing
```

One-shot installer (npm deps + chromium; prints ffmpeg install hints if absent):

```powershell
# Windows
powershell -ExecutionPolicy Bypass -File scripts\install-deps.ps1
```

```bash
# macOS / Linux
bash scripts/install-deps.sh
```

Manual equivalent: `cd scripts && npm install && npx playwright install chromium`.
ffmpeg: Windows `winget install Gyan.FFmpeg` · macOS `brew install ffmpeg` · Debian/Ubuntu `sudo apt install ffmpeg`.

> The only step that cannot be scripted is drawing the 12 layers in the Doubao web app
> (free tier) — that part is manual by design. Everything else runs locally.

## Quick start

```bash
cd scripts && npm install          # installs sharp

# then, inside a "character project" directory ($S = this repo's scripts folder):
$S = "<this-repo>/scripts"
node "$S/live2d_pipeline.mjs" plan --out plan.json --profile profile.json --master master.png
node "$S/ingest.mjs" facecrop
# ...hand-generate the 12 layers in Doubao, save as downloads/<id>.png...
node "$S/ingest.mjs" ingest <id> downloads/<id>.png    # once per layer
node "$S/live2d_pipeline.mjs" clean     --plan plan.json
node "$S/live2d_pipeline.mjs" lock      --plan plan.json
node "$S/live2d_pipeline.mjs" calibrate --plan plan.json --profile profile.json
node "$S/live2d_pipeline.mjs" audit     --dir .
node "$S/live2d_pipeline.mjs" build     --dir .        # -> dist/index.html
node "$S/qa_capture.mjs" --html dist/index.html --out qa --video        # optional: full-interaction demo MP4
node "$S/qa_capture.mjs" --html dist/index.html --out qa --video-only --bgm music.wav   # optional: with music bed
```

Full workflow, the 12 layer prompts, and the `profile.json` template:
[SKILL.md](SKILL.md) and [references/layer-prompts.md](references/layer-prompts.md).
Real-world pitfalls (rig.json ordering traps, tail z-order, the iris-overflow fix,
and more): [references/pitfalls.md](references/pitfalls.md).

## Repo layout

```
SKILL.md                     the full workflow (written for humans and AI agents)
scripts/live2d_pipeline.mjs  local pipeline: plan/clean/lock/calibrate/audit/sheet/build
scripts/ingest.mjs           helper: trim borders / facecrop reference / layer ingest
scripts/qa_capture.mjs       screenshot-matrix QA + demo video export (optional --bgm)
scripts/check-env.mjs        environment check (Node/npm/sharp/playwright/chromium/ffmpeg)
scripts/install-deps.ps1/.sh one-shot dependency installer (Windows / macOS+Linux)
assets/viewer/               single-file HTML runtime + template (includes iris-overflow fix)
references/                  prompts, QA, runtime and pitfalls docs
```

## Attribution & License

This repository is a **derivative work** of the `nano-banana-live2d` skill from
[EvoLinkAI / cheercheung](https://github.com/EvoLinkAI/Awesome-Nano-Banana-3-usecases-library)
(© 2024 EvoLink AI). Changes made here: the API route was replaced with the manual
Doubao web-generation workflow, the iris-overflow fix was built in, Japanese UI was
removed, and demo-video export with BGM mixing was added.

The upstream repo carries **two license markings** that disagree: its `LICENSE` file
is Apache-2.0 while its README shows a CC BY 4.0 badge. This repo satisfies the
attribution and modification-notice conditions of **both**:

- full copy of the upstream Apache-2.0 license ([LICENSE](LICENSE))
- [NOTICE](NOTICE) retains upstream copyright and attribution and lists every change
- every modified file carries a prominent "Modified from upstream" notice

This repo itself is published under Apache-2.0. It is not affiliated with Live2D
Inc. and is not a Cubism model.