import type { Point } from '../../core/movement/ellipse';

/** Do barco ao fundo do mar. Usado pelo jogo e por tools/art/sea.mjs. */
export const VOYAGE = {
  name: 'Mar Aberto',
  width: 480,
  height: 1770,
  /** Daqui para baixo é água. */
  surface: 270,
  boat: { x: 240, y: 172 } as Point,
  /** Altura do convés acima da linha d'água. */
  deck: 26,
  /** Onde o herói cai na água, e a fundura em que quase alcança a mão. */
  splash: { x: 240, y: 350 } as Point,
  reachY: 1430,
  sides: { left: 92, right: 388 },
};
