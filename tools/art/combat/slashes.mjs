import { dither } from '../noise.mjs';
import { Canvas } from '../png.mjs';

export const TURNS = 16;
const SIZE = 104;
const FRAMES = 5;
const TAU = Math.PI * 2;
/** O chão é visto de cima e um pouco de lado, então os círculos achatam. */
export const SQUASH = 0.78;

/** Golpe de cada classe corpo a corpo: alcance, abertura em graus, grossura e cores do miolo à borda. */
export const SLASHES = {
  guerreiro: { reach: 38, arc: 140, thick: 13, colors: ['#ffffff', '#dfe9ff', '#8fa8e8'] },
  assassino: {
    reach: 30,
    arc: 100,
    thick: 8,
    twin: true,
    colors: ['#ffffff', '#ffb3c6', '#d13b55'],
  },
  paladino: { reach: 36, arc: 120, thick: 17, colors: ['#ffffff', '#fff0a8', '#f2bd4c'] },
  berserker: { reach: 43, arc: 190, thick: 18, colors: ['#ffffff', '#ffc09a', '#d94c38'] },
  monge: { reach: 44, arc: 70, thick: 12, colors: ['#ffffff', '#ffe0a0', '#e88a32'] },
  ladino: { reach: 33, arc: 120, thick: 9, colors: ['#ffffff', '#c9f5d8', '#4fa888'] },
  'cavaleiro-magico': { reach: 36, arc: 130, thick: 12, colors: ['#ffffff', '#a6f4ee', '#6d6bc8'] },
};

const wrap = (angle) => angle - TAU * Math.round(angle / TAU);

/** Meia-lua que varre o arco: a frente corre na direção do golpe e a cauda afina até sumir. */
function crescent({ reach, arc, thick, colors, twin }, r, offset, frame, x, y) {
  const half = (arc / 360) * Math.PI;
  const progress = Math.min(1, (frame + 1) / 3);
  const sweep = (flip) => {
    const position = (offset * flip + half) / (half * 2);
    if (position < 0 || position > progress) return null;
    const age = frame < 3 ? 0 : (frame - 2) / 3;
    const tail = Math.max(0, 1 - (progress - position) * (0.9 + age));
    const width = thick * Math.sin(Math.min(1, position * 1.15 + 0.08) * Math.PI) ** 0.6 * tail;
    const depth = reach - r;
    if (depth < 0 || depth > width * (1 - age * 0.5)) return null;
    if (age && dither(x, y) < age * 1.1) return null;
    const k = depth / Math.max(1, width);
    return colors[k < 0.3 ? 0 : k < 0.65 ? 1 : 2];
  };
  return sweep(1) ?? (twin ? sweep(-1) : null);
}

/** Uma linha por direção (0 é a direita, girando no sentido do relógio) e uma coluna por quadro. */
export function drawSlash(style) {
  const canvas = new Canvas(SIZE * FRAMES, SIZE * TURNS);
  for (let turn = 0; turn < TURNS; turn++) {
    for (let frame = 0; frame < FRAMES; frame++) {
      for (let y = 0; y < SIZE; y++) {
        for (let x = 0; x < SIZE; x++) {
          const dx = x + 0.5 - SIZE / 2;
          const dy = (y + 0.5 - SIZE / 2) / SQUASH;
          const offset = wrap(Math.atan2(dy, dx) - (turn / TURNS) * TAU);
          const color = crescent(style, Math.hypot(dx, dy), offset, frame, x, y);
          if (color) canvas.set(frame * SIZE + x, turn * SIZE + y, color);
        }
      }
    }
  }
  return canvas;
}
