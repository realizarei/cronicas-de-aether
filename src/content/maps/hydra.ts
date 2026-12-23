import type { Ellipse, Point } from '../../core/movement/ellipse';

/** O buraco por onde as marés somem. Usado pelo jogo e por tools/art/sea.mjs. */
export const HYDRA_MAP = {
  name: 'Boca das Marés',
  width: 760,
  height: 660,
  spawn: { x: 380, y: 548 } as Point,
  floor: { x: 380, y: 392, rx: 304, ry: 196 } as Ellipse,
  /** Subir além daqui acorda a primeira cabeça. */
  startY: 470,
  holes: {
    stone: { x: 196, y: 214 } as Point,
    water: { x: 564, y: 214 } as Point,
    abyss: { x: 380, y: 190 } as Point,
  },
  /** Conchas gigantes, abertas dos dois lados. */
  clams: [
    { x: 214, y: 430 },
    { x: 546, y: 430 },
  ] as readonly Point[],
};
