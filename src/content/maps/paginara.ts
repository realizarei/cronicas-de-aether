import type { Point } from '../../core/movement/ellipse';
import type { Rect } from '../../core/movement/rect';

/** As três coisas que a pena escreve para abrir caminho na biblioteca. */
export type PuzzleId = 'bridge' | 'door' | 'rain';

/** A biblioteca de Páginara, da esquerda para a direita. O chão é pintado por tools/art/paginara.mjs. */
export const LIBRARY = {
  name: 'Biblioteca de Páginara',
  width: 1440,
  height: 320,
  floor: { left: 20, right: 1420, top: 108, bottom: 298 } as Rect,
  spawn: { x: 60, y: 224 } as Point,
  /** Quem volta de Rascunho aparece na ponta de lá. */
  back: { x: 1388, y: 210 } as Point,
  /** Passando daqui, está em Rascunho. */
  exit: 1406,
  virgula: { x: 236, y: 178 } as Point,
  naya: { x: 108, y: 172 } as Point,
  /** Cada obstáculo corta o salão inteiro; a pista fica do lado de cá. */
  barriers: [
    { id: 'bridge', from: 440, to: 512, clue: { x: 424, y: 214 } },
    { id: 'door', from: 776, to: 802, clue: { x: 762, y: 206 } },
    { id: 'rain', from: 1096, to: 1148, clue: { x: 1082, y: 218 } },
  ] as readonly { id: PuzzleId; from: number; to: number; clue: Point }[],
  /** Onde os recortados de papel ficam, em cada trecho. */
  foes: [
    { kind: 'soldier', x: 390, y: 170 },
    { kind: 'soldier', x: 396, y: 262 },
    { kind: 'thrower', x: 640, y: 160 },
    { kind: 'soldier', x: 610, y: 260 },
    { kind: 'soldier', x: 710, y: 236 },
    { kind: 'thrower', x: 940, y: 150 },
    { kind: 'soldier', x: 920, y: 254 },
    { kind: 'thrower', x: 1024, y: 250 },
    { kind: 'soldier', x: 1260, y: 176 },
    { kind: 'soldier', x: 1300, y: 266 },
  ] as readonly (Point & { kind: 'soldier' | 'thrower' })[],
};

/** A vila dos personagens abandonados. O livro queimado fica na clareira de cima. */
export const RASCUNHO = {
  name: 'Rascunho',
  width: 960,
  height: 640,
  floor: { left: 24, right: 936, top: 76, bottom: 628 } as Rect,
  spawn: { x: 480, y: 590 } as Point,
  exit: 622,
  book: { x: 480, y: 138 } as Point,
  virgula: { x: 552, y: 158 } as Point,
  naya: { x: 424, y: 564 } as Point,
  knight: { x: 276, y: 420 } as Point,
  princess: { x: 690, y: 396 } as Point,
  extra: { x: 392, y: 500 } as Point,
  /** Casas de papel: o pé de cada uma, que também é a parede. */
  houses: [
    { x: 150, y: 310 },
    { x: 800, y: 286 },
    { x: 156, y: 540 },
    { x: 796, y: 534 },
  ] as readonly Point[],
  house: { width: 100, depth: 40 },
};

/** A sala em que a Borracha apaga o chão, dividido em quadrados. */
export const ERASER_ARENA = {
  name: 'A última estante',
  width: 640,
  height: 360,
  floor: { left: 32, right: 608, top: 72, bottom: 328 } as Rect,
  spawn: { x: 320, y: 290 } as Point,
  boss: { x: 320, y: 148 } as Point,
  cell: 32,
};
