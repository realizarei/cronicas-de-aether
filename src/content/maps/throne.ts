import type { Ellipse, Point } from '../../core/movement/ellipse';
import { plantDeepWoods } from './deepWoods.ts';
import type { Path, Prop } from './types';

/** Clareira onde o Rei Gosma espera, usada pelo jogo e por tools/art/king.mjs. */
export const THRONE = {
  name: 'Trono de Gosma',
  width: 640,
  height: 540,
  spawn: { x: 320, y: 78 } as Point,
  /** Subir além daqui volta para a floresta. */
  exitY: 34,
  /** Passar daqui começa a luta. */
  startY: 176,
  arena: { x: 320, y: 306, rx: 204, ry: 146 } as Ellipse,
  /** Cogumelo gigante que nasce quando o Rei cai e leva a Raizalta. */
  lift: { x: 320, y: 386 } as Point,
  liftLanding: { x: 320, y: 336 } as Point,
  entrance: { x: 320, y: 80, rx: 40, ry: 110 } as Ellipse,
};

export const THRONE_PATHS: readonly Path[] = [
  {
    width: 28,
    points: [
      [320, -20],
      [314, 70],
      [322, 160],
      [320, 230],
    ],
  },
];

/** Pedras em pé dentro da clareira. O Rei racha quando rola contra uma. */
export const MENHIRS: readonly Point[] = [
  { x: 206, y: 268 },
  { x: 434, y: 268 },
  { x: 226, y: 384 },
  { x: 414, y: 384 },
];

export const THRONE_PROPS: readonly Prop[] = [
  ...MENHIRS.map((spot) => ({ kind: 'menhir', ...spot })),
  { kind: 'mushroom', x: 126, y: 246 },
  { kind: 'mushroom-small', x: 148, y: 258 },
  { kind: 'mushroom', x: 516, y: 250 },
  { kind: 'mushroom', x: 150, y: 398 },
  { kind: 'mushroom-small', x: 498, y: 394 },
  { kind: 'mushroom', x: 484, y: 408 },
  { kind: 'rock', x: 236, y: 172 },
  { kind: 'fern', x: 408, y: 172 },
  { kind: 'bones', x: 432, y: 196 },
  { kind: 'roots', x: 506, y: 330 },
];

export const THRONE_TREES = plantDeepWoods({
  width: THRONE.width,
  height: THRONE.height,
  seed: 29,
  isOpen: ({ x, y }) =>
    [THRONE.arena, THRONE.entrance].some(
      (area) => Math.hypot((x - area.x) / (area.rx + 14), (y - 6 - area.y) / (area.ry + 14)) < 1,
    ),
});

/** Por dentro do Rei. `x` é a distância até a clareira, já que os dois ficam na mesma cena. */
export const BELLY = {
  x: 1200,
  width: 560,
  height: 400,
  floor: { x: 280, y: 214, rx: 186, ry: 112 } as Ellipse,
  heart: { x: 280, y: 206 } as Point,
};
