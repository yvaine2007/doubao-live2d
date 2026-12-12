// Helper for the manual (web-version) Live2D pipeline.
// Usage:
//   node ingest.mjs trim   <in.png> <out.png>            strip uniform black border
//   node ingest.mjs facecrop                          master.png + plan.json -> layers/face-crop-ref.png
//   node ingest.mjs ingest <id> <downloaded.png>       paste a web-generated layer into layers/raw/
//     - face layers (head_base, eye_white, iris, eyes_closed, brows, mouth_closed, mouth_open):
//       the downloaded file is the 3:4 head-crop generation; it is scaled back and pasted at crop coords.
//     - all other layers: the downloaded file is the full canvas; resized to 1752x2336.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

// resolve against the CURRENT working directory (the character project folder),
// so this helper can live inside the skill and be run from any project folder
const BASE = process.cwd();
const MASTER_W = 1752, MASTER_H = 2336;
const FACE_LAYERS = new Set(['head_base', 'eye_white', 'iris', 'eyes_closed', 'brows', 'mouth_closed', 'mouth_open']);

const [, , cmd, ...rest] = process.argv;

if (cmd === 'trim') {
  const [inp, out] = rest;
  const img = sharp(inp);
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  // find bounding box of non-black (any channel > 24) pixels
  let x0 = info.width, y0 = info.height, x1 = -1, y1 = -1;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    const i = (y * info.width + x) * info.channels;
    const v = Math.max(data[i], data[i + 1], data[i + 2]);
    if (v > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) throw new Error('nothing non-black found');
  await sharp(inp).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }).png().toFile(out);
  console.log(`trimmed: ${info.width}x${info.height} -> ${x1 - x0 + 1}x${y1 - y0 + 1} at (${x0},${y0})`);
}

if (cmd === 'facecrop') {
  const plan = JSON.parse(fs.readFileSync(path.join(BASE, 'plan.json'), 'utf8'));
  if (!plan.faceCrop) throw new Error('plan.json has no faceCrop');
  const r = plan.faceCrop;
  fs.mkdirSync(path.join(BASE, 'layers'), { recursive: true });
  await sharp(path.join(BASE, plan.master || 'master.png'))
    .resize(MASTER_W, MASTER_H, { fit: 'fill', kernel: 'lanczos3' })
    .extract({ left: r.x, top: r.y, width: r.w, height: r.h })
    .resize(MASTER_W, MASTER_H, { kernel: 'lanczos3' })
    .png().toFile(path.join(BASE, 'layers', 'face-crop-ref.png'));
  console.log(`face-crop-ref.png: crop ${r.w}x${r.h} at (${r.x},${r.y}) zoom x${r.zoom}`);
}

if (cmd === 'ingest') {
  const [id, file] = rest;
  const plan = JSON.parse(fs.readFileSync(path.join(BASE, 'plan.json'), 'utf8'));
  const rawDir = path.join(BASE, 'layers', 'raw');
  fs.mkdirSync(rawDir, { recursive: true });
  const out = path.join(rawDir, `${id}.png`);
  if (FACE_LAYERS.has(id)) {
    const r = plan.faceCrop;
    const piece = await sharp(file).ensureAlpha().resize(r.w, r.h, { fit: 'fill', kernel: 'lanczos3' }).png().toBuffer();
    await sharp({ create: { width: MASTER_W, height: MASTER_H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: piece, left: r.x, top: r.y }]).png().toFile(out);
    console.log(`${id}: pasted crop back at (${r.x},${r.y}) -> layers/raw/${id}.png`);
  } else {
    await sharp(file).ensureAlpha().resize(MASTER_W, MASTER_H, { fit: 'fill', kernel: 'lanczos3' }).png().toFile(out);
    console.log(`${id}: full-canvas resized -> layers/raw/${id}.png`);
  }
}