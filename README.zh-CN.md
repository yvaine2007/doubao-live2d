# doubao-live2d — 0 元把自家 IP 做成 Live2D 网页角色

[English](README.md) | **简体中文**

[![Release](https://img.shields.io/github/v/release/yvaine2007/doubao-live2d)](https://github.com/yvaine2007/doubao-live2d/releases)

把一张角色立绘变成**会眨眼、会说话、会跟视线、尾巴会摇**的 Live2D 风格网页角色——
成品是一个 ~0.3MB 的 `index.html`，零依赖、离线可用、发微信就能玩。

**全程免费**：不用 Nano Banana 3、不用任何 API Key、不装 Live2D Cubism。
画图用免费的**豆包**（或任意支持参考图 + 提示词的 AI 工具），本仓库的脚本负责
抠底、配准、审计、打包这些脏活。

> 这不是官方 Live2D / Cubism 模型，是 Live2D 风格网页角色（WebGL 自渲染）。

> 🎬 **教程视频**：[B 站（16:9）](https://www.bilibili.com/video/BV1vsCkzMEdV/) · [抖音（16:9）](https://v.douyin.com/qLLsvUBjNgs/)
> 本仓库只发布工具链，**不包含任何角色原图**——克隆下来是干净的，示例角色需自行生图构建。

## 效果

- 鼠标跟随（头 / 眼 / 身体）、自动眨眼、呼吸待机
- 说话口型、7 种表情切换
- 尾巴 / 头发 / 胡须独立弹簧物理
- 中 / 英双语界面，手机电脑适配
- **一键导出演示视频**：网页里的每个动作和操作（跟随、点击互动、表情、说话、语言切换、图层拆解、线框、绿幕）都录进一条 MP4；可选 `--bgm` 自带配乐

## 环境检查与安装

必需：**Node.js 22+**（自带 npm）。可选：**ffmpeg**（仅演示视频 / BGM）、
**playwright chromium**（QA 截图 / 演示视频）。

```bash
node scripts/check-env.mjs        # 逐项打印 [OK]/[MISS]/[OPT]；缺必需项时退出码非 0
```

一键安装（npm 依赖 + chromium；缺 ffmpeg 会提示安装命令）：

```powershell
# Windows
powershell -ExecutionPolicy Bypass -File scripts\install-deps.ps1
```

```bash
# macOS / Linux
bash scripts/install-deps.sh
```

手动等价：`cd scripts && npm install && npx playwright install chromium`。
ffmpeg：Windows `winget install Gyan.FFmpeg` · macOS `brew install ffmpeg` · Debian/Ubuntu `sudo apt install ffmpeg`。

> 唯一无法脚本化的步骤是在豆包网页版（免费档）手画 12 层图——这步设计上就是手动；其余全部本地脚本完成。

## 快速开始

```bash
cd scripts && npm install          # 装 sharp

# 以下在一个"角色项目目录"里执行（$S = 本仓库 scripts 路径）：
$S = "<本仓库>/scripts"
node "$S\live2d_pipeline.mjs" plan --out plan.json --profile profile.json --master master.png
node "$S\ingest.mjs" facecrop
# ...在豆包里手动生成 12 层，存 downloads/<id>.png...
node "$S\ingest.mjs" ingest <id> downloads\<id>.png     # 每层一次
node "$S\live2d_pipeline.mjs" clean     --plan plan.json
node "$S\live2d_pipeline.mjs" lock      --plan plan.json
node "$S\live2d_pipeline.mjs" calibrate --plan plan.json --profile profile.json
node "$S\live2d_pipeline.mjs" audit     --dir .
node "$S\live2d_pipeline.mjs" build     --dir .         # -> dist/index.html
node "$S\qa_capture.mjs" --html dist/index.html --out qa --video   # 可选：一键导出全交互演示视频
node "$S\qa_capture.mjs" --html dist/index.html --out qa --video-only --bgm 音乐.wav   # 可选：自带配乐
```

完整流程、12 层提示词、profile.json 模板：见 [SKILL.md](SKILL.md) 与
[references/layer-prompts.md](references/layer-prompts.md)。
实战踩坑（rig.json 顺序陷阱、尾巴层级、眼珠溢出修复等）：[references/pitfalls.md](references/pitfalls.md)。

## 目录结构

```
SKILL.md                     完整工作流（面向人读，也面向 AI agent 读）
scripts/live2d_pipeline.mjs  本地流水线：plan/clean/lock/calibrate/audit/sheet/build
scripts/ingest.mjs           助手：trim 黑边 / facecrop 头部参考图 / 图层回填
scripts/qa_capture.mjs       截图矩阵 QA + 演示视频导出（可选 --bgm 配乐）
scripts/check-env.mjs        环境检查（Node/npm/sharp/playwright/chromium/ffmpeg）
scripts/install-deps.ps1/.sh 一键安装依赖脚本（Windows / macOS+Linux）
assets/viewer/               单文件 HTML 的 runtime + 模板（已含眼珠溢出修复）
references/                  提示词、QA、runtime、踩坑文档
```

## 致谢与许可（Attribution & License）

本仓库是 [EvoLinkAI / cheercheung](https://github.com/EvoLinkAI/Awesome-Nano-Banana-3-usecases-library)
项目 `nano-banana-live2d`（© 2024 EvoLink AI）的**衍生作品**：把 API 路线改为豆包手动生图、
内置眼珠溢出修复、界面去日语、新增视频导出与 BGM 混音等。

上游仓库存在**两种协议标注**：`LICENSE` 文件为 Apache-2.0，README 徽章为 CC BY 4.0。
本仓库同时满足两者的署名与修改声明条件：

- 随附上游 Apache-2.0 协议全文（[LICENSE](LICENSE)）
- [NOTICE](NOTICE) 文件保留上游版权与署名、列出全部改动
- 每个被修改的文件头部都有醒目的 "Modified from upstream" 声明

本仓库自身以 Apache-2.0 发布；结果与 Live2D Inc. 无关，不是 Cubism 模型。