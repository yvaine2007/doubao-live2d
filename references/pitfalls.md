# Pitfalls — real failures from production runs, with fixes

Everything here was hit for real on the 小橘 (orange cat) project. Read before your first build.

## 1. Profile changes need `calibrate` rerun before `build` (the rig.json trap)

`build` does NOT read profile.json at draw order. It reads `rig.json`, which `calibrate` writes
(including the part z-order). If you change `extras[].z`, roles, or anything in profile.json and
only rerun `build`, the change silently does nothing.

**Fix:** after ANY profile change, run `calibrate --plan plan.json --profile profile.json`
again, then `build`.

## 2. Tail / accessory z-order must match the original picture

A tail that the master draws *behind* the body must be `z: "behind_body"`. With `above_body` the
animated tail covers the hands — it looks like the character has no hands. Check
`sheets/layers-breakdown.jpg` and the recomposite sheet after calibrate.

## 3. Iris spilling out of the eye socket (runtime bug, already fixed here)

Symptom: with strong gaze (mouse near screen edge) the black iris slides over the eyelid into
the fur. Root cause: the viewer runtime computed the eye_white mask UVs from the iris's **rest**
position, so the clipping boundary never moved with the gaze.

The `assets/viewer/runtime.js` shipped with THIS skill already contains the fix (gaze offset is
applied before the mask UVs are computed). If you ever port an older runtime back in, the patch is:

```javascript
// in deform(), case 'eye_white': case 'iris':
x += gx; y += gy;                                  // move FIRST
if (eyeWhitePart) {                               // then compute mask UVs from the shifted pos
  const c = eyeWhitePart.crop;
  MU[2 * k] = (x - c.x) / c.w; MU[2 * k + 1] = (y - c.y) / c.h;
}
```

## 4. Web generators cannot output real transparency — that is fine

Doubao (and most tools) return flat backgrounds. The pipeline does not need transparency from the
model: `clean` removes the flat white/grey background of every layer. For layers that should be
EMPTY (animal back_hair / brows), generate or create a plain white image locally; `clean` turns it
into a fully transparent placeholder.

## 5. Size / ratio mismatch is auto-handled

Web tools ignore exact canvas sizes. `ingest.mjs ingest <id> <file>` resizes full-canvas layers to
1752x2336 and rescales face-crop generations back to the crop coordinates. Never resize by hand.

## 6. Dark borders from image tools

Some tools add a black frame around generations. `node scripts/ingest.mjs trim in.png out.png`
strips any uniform dark border before use as master.

## 7. faceBox too tight cuts ear tips / chin

If `layers/face-crop-ref.png` misses ear tips or the chin, the face layers will not line up after
paste-back. Widen `faceBox.w` (e.g. 0.55 → 0.7) or shift `cy`, then rerun `plan` + `ingest.mjs
facecrop`.

## 8. Audit WARN drift values

Calibrate landmark drift: 2–8 is normal, up to ~15 still looks fine on screen (the cat project
shipped with 12–13 on two layers). Only **FATAL** blocks; a FATAL usually means one bad layer —
move it to `layers/rejected/`, regenerate just that one, rerun from `clean`.

## 9. qa_capture screenshots can come out blank

On some headless/Playwright setups `qa_capture.mjs` writes white screenshots (a timing artifact,
not a runtime bug). Verify with your own probe: wait ~4 s after load, then `readPixels` a strip or
take a real screenshot; or open `dist/index.html` in a normal browser.

## 10. Chinese paths

All bundled scripts use `fileURLToPath(import.meta.url)` and work in Chinese-named directories.
If you write your own helpers, never use `import.meta.url.pathname` (percent-encoded on Windows).

## 11. Playwright browser version pinning

If `npx playwright install chromium` pulls a revision the installed browsers do not match, pin the
playwright version in your project to the one matching the installed browser (check the error
message for the expected revision number).

## 12. Half-closed master eyes → flat iris top

If the master has half-closed eyes, the iris layer inherits a flat top edge (audit A4 WARN). It
only shows when the character looks fully down. Acceptable; or regenerate the master with fully
open eyes.