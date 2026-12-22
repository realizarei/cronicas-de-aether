import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { Path, Prop } from './types';

/** O Grande Teatro das Raízes, onde o Titereiro se apresenta. Usado pelo jogo e por tools/art/roots.mjs. */
export const THEATER = {
  name: 'Grande Teatro das Raízes',
  width: 640,
  height: 600,
  spawn: { x: 320, y: 530 } as Point,
  /** Descer além daqui volta às cavernas. */
  exitY: 572,
  /** Pisar no palco começa a luta. */
  startY: 366,
  stage: { x: 320, y: 292, rx: 218, ry: 100 } as Ellipse,
  /** Meio da cortina, atrás do palco. */
  curtain: { x: 320, y: 212 } as Point,
  /** Cogumelo que leva de volta a Raizalta depois da luta. */
  lift: { x: 320, y: 262 } as Point,
};

export const THEATER_AISLE: Path = {
  width: 60,
  points: [
    [320, 360],
    [320, 620],
  ],
};

export const THEATER_ROOMS: readonly Ellipse[] = [
  THEATER.stage,
  { x: 320, y: 462, rx: 236, ry: 92 },
];

/** A plateia: marionetes de madeira, de costas para quem chega. */
export const AUDIENCE: readonly Prop[] = [428, 462, 498].flatMap((y, row) =>
  [-1, 1].flatMap((side) =>
    [0, 1, 2, 3].map((seat) => ({
      kind:
        ['puppet-a', 'puppet-b', 'puppet-c'][(seat + row + (side > 0 ? 1 : 0)) % 3] ?? 'puppet-a',
      x: 320 + side * (64 + row * 4 + seat * 40),
      y: y + seat * -3,
    })),
  ),
);

export const THEATER_PROPS: readonly Prop[] = [
  { kind: 'fungus-tall', x: 92, y: 442 },
  { kind: 'fungus-tall', x: 548, y: 442 },
  { kind: 'fungus-wide', x: 118, y: 520 },
  { kind: 'fungus-wide', x: 522, y: 520 },
];
