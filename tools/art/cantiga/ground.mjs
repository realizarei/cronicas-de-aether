import { dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { DIRT, INK, WOOD } from '../world/palette.mjs';
import { LAKE, PAD, PETAL, SHORE } from './palette.mjs';

const BANK = 9;

/** Água que guarda o céu: clara em cima, roxa embaixo, riscada por ondas deitadas. */
function paintLake(canvas) {
  const { width: W, height: H } = canvas;
  // Rastro do sol, descendo pelo meio do lago.
  const sun = W * 0.52;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const wave = fractalNoise(x / 58, y / 5.5);
      const swell = fractalNoise(x / 130 + 4, y / 46);
      const path = Math.abs(x - sun + Math.sin(y / 37) * 22) / (70 + y * 0.2);
      const shine = Math.max(0, 1 - path) * (1.9 - (y / H) * 1.1);
      const tone = 1.7 + (y / H) * 4.4 + (swell - 0.5) * 2.2 + (wave - 0.5) * 2.4 - shine;
      canvas.set(x, y, rampColor(LAKE, tone, x, y));
      if (wave > 0.72 && fractalNoise(x / 11, y / 1.4) > 0.6)
        canvas.set(x, y, LAKE[Math.max(0, Math.floor(tone) - 2)]);
    }
}

/** Reflexo escuro e trêmulo do que está acima da água. */
function paintReflection(canvas, { x: cx, y: cy, rx, ry }) {
  for (let y = cy; y < cy + ry + 34; y++)
    for (let x = cx - rx; x <= cx + rx; x++) {
      const shift = Math.sin(y / 2.6) * 2.5;
      const r = Math.hypot((x + shift - cx) / (rx * 0.98), (y - 22 - cy) / ry);
      if (r < 1 - dither(x, y) * 0.12)
        canvas.set(x, y, rampColor(LAKE, 5.4 + fractalNoise(x / 20, y / 3) * 1.8, x, y));
    }
}

function paintIsland(canvas, { x: cx, y: cy, rx, ry }) {
  for (let y = cy - ry - 4; y <= cy + ry + BANK + 5; y++)
    for (let x = cx - rx - 5; x <= cx + rx + 5; x++) {
      const angle = Math.atan2((y - cy) / ry, (x - cx) / rx);
      const wobble =
        (fractalNoise(Math.cos(angle) * 3 + cx, Math.sin(angle) * 3 + cy) - 0.5) * 0.08;
      const r = Math.hypot((x - cx) / rx, (y - cy) / ry) + wobble;
      if (r > 1) {
        const under = Math.hypot((x - cx) / rx, (y - BANK - cy) / ry) + wobble;
        if (y > cy && under <= 1)
          canvas.set(
            x,
            y,
            y % 3 === 0 ? DIRT[4] : fractalNoise(x / 3, 1) > 0.5 ? DIRT[3] : SHORE[5],
          );
        else if ((y > cy && under < 1.028) || r < 1.018) canvas.set(x, y, INK);
        else if (y > cy && under < 1.06 && fractalNoise(x / 9, y / 2) > 0.44)
          canvas.set(x, y, LAKE[0]);
        continue;
      }
      const tuft = fractalNoise(x / 2, y / 1.8);
      const path = r + (fractalNoise(x / 24, y / 17) - 0.5) * 0.7;
      // Terra batida no meio, capim dourado nas beiradas.
      if (path < 0.62)
        canvas.set(
          x,
          y,
          rampColor(DIRT, 0.4 + path * 2 + (fractalNoise(x / 13, y / 8) - 0.5) * 1.8, x, y),
        );
      else {
        const tone =
          1.2 +
          (fractalNoise(x / 19, y / 12) - 0.5) * 3 +
          (path < 0.67 ? 1.4 : 0) +
          (r > 0.94 ? 1 : 0);
        canvas.set(x, y, rampColor(SHORE, tuft > 0.72 ? tone - 1.1 : tone, x, y));
      }
      if (path > 0.75 && fractalNoise(x / 1.3 + cx, y / 1.3) > 0.9)
        canvas.set(x, y, PETAL[x % 2 ? 1 : 0]);
    }
}

/** Folha de vitória-régia vista de cima, com a borda virada e um corte. */
export function paintPad(canvas, cx, cy, rx, ry, turn, shadow = true) {
  for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 6; y++)
    for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
      const [u, v] = [(x - cx) / rx, (y - cy) / ry];
      const r = Math.hypot(u, v);
      const angle = Math.atan2(v, u);
      const gap = Math.abs(Math.atan2(Math.sin(angle - turn), Math.cos(angle - turn)));
      if (r > 1 || (gap < 0.2 && r > 0.25)) {
        const below = Math.hypot(u, (y - 3 - cy) / ry);
        if (shadow && r > 1 && y > cy && below < 1.02)
          canvas.set(x, y, below < 0.98 ? PAD[4] : INK);
        continue;
      }
      if (r > 0.93) canvas.set(x, y, v < 0 ? PAD[0] : PAD[1]);
      else if (r > 0.86) canvas.set(x, y, PAD[4]);
      else {
        const vein = Math.abs(Math.sin((angle - turn) * 4.5)) < 0.13 / Math.max(0.2, r);
        canvas.set(
          x,
          y,
          vein
            ? PAD[1]
            : rampColor(
                PAD,
                1.7 + v * 0.8 + u * 0.5 + (fractalNoise(x / 6, y / 4) - 0.5) * 1.5,
                x,
                y,
              ),
        );
      }
    }
}

function paintPath(canvas, { width, points }) {
  let carry = 0;
  const gap = width * 0.86;
  let count = 0;
  for (let i = 1; i < points.length; i++) {
    const [[ax, ay], [bx, by]] = [points[i - 1], points[i]];
    const long = Math.hypot(bx - ax, by - ay);
    for (let d = carry; d < long; d += gap) {
      const k = d / long;
      const side = count % 2 ? 2 : -2;
      paintPad(
        canvas,
        Math.round(ax + (bx - ax) * k + side),
        Math.round(ay + (by - ay) * k),
        width * 0.62,
        width * 0.4,
        count * 2.3 + 0.7,
      );
      carry = d + gap - long;
      count++;
    }
  }
}

/** Tablado redondo embaixo da flor grande. */
function paintDeck(canvas, { x: cx, y: cy }) {
  for (let y = cy - 34; y <= cy + 38; y++)
    for (let x = cx - 58; x <= cx + 58; x++) {
      const r = Math.hypot((x - cx) / 56, (y - cy) / 33);
      if (r > 1) {
        if (y > cy && Math.hypot((x - cx) / 56, (y - 4 - cy) / 33) <= 1) canvas.set(x, y, WOOD[4]);
        continue;
      }
      const ring = Math.floor(r * 5);
      const seam =
        r * 5 - ring < 0.14 ||
        Math.abs(Math.sin(Math.atan2((y - cy) / 33, (x - cx) / 56) * 6 + ring)) <
          0.05 / Math.max(r, 0.2);
      canvas.set(
        x,
        y,
        seam ? WOOD[3] : rampColor(WOOD, 0.2 + fractalNoise(x / 9 + ring * 5, y / 5) * 1.6, x, y),
      );
    }
}

export function drawLake({ plan, islands, paths }) {
  const canvas = new Canvas(plan.width, plan.height);
  paintLake(canvas);
  for (const island of islands) paintReflection(canvas, island);
  for (const path of paths) paintPath(canvas, path);
  for (const island of islands) paintIsland(canvas, island);
  paintDeck(canvas, plan.lotus);
  return canvas;
}
