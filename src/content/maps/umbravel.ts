import type { Point } from '../../core/movement/ellipse';
import type { Rect } from '../../core/movement/rect';

/** A estrada das máscaras, o acampamento e o portão do castelo. */
export const UMBRA_ROAD = {
  name: 'Umbravel',
  width: 1240,
  height: 380,
  floor: { left: 24, right: 1210, top: 172, bottom: 350 } as Rect,
  spawn: { x: 60, y: 264 } as Point,
  camp: { x: 760, y: 262 } as Point,
  castle: { x: 1110, y: 178 } as Point,
  /** Onde a Vésper conta cada coisa. */
  talks: [150, 280] as readonly number[],
  masksAt: 390,
  cakeAt: 620,
  /** Onde nascem as máscaras, em cima dos cogumelos. */
  masks: [
    { x: 460, y: 214 },
    { x: 530, y: 300 },
    { x: 560, y: 212 },
    { x: 486, y: 334 },
    { x: 598, y: 270 },
  ] as readonly Point[],
  trees: [
    { x: 40, y: 178 },
    { x: 132, y: 170 },
    { x: 226, y: 182 },
    { x: 318, y: 168 },
    { x: 404, y: 180 },
    { x: 640, y: 172 },
    { x: 850, y: 178 },
    { x: 944, y: 170 },
    { x: 96, y: 372 },
    { x: 900, y: 374 },
  ] as readonly Point[],
};

/** O salão do baile que não termina. */
export const BALLROOM = {
  name: 'O Baile de Umbravel',
  width: 640,
  height: 520,
  floor: { left: 44, right: 596, top: 142, bottom: 486 } as Rect,
  spawn: { x: 320, y: 462 } as Point,
  boss: { x: 320, y: 218 } as Point,
  lamps: [
    { x: 128, y: 80 },
    { x: 320, y: 62 },
    { x: 512, y: 80 },
  ] as readonly Point[],
};

/** O castelo caindo: um corredor só, da esquerda para a direita. */
export const UMBRA_FALL = {
  name: 'O castelo cai',
  width: 2460,
  height: 300,
  floor: { left: 20, right: 2320, top: 146, bottom: 250 } as Rect,
  spawn: { x: 110, y: 200 } as Point,
  /** Buracos do chão, de um lado ao outro. */
  gaps: [
    [420, 464],
    [760, 806],
    [1080, 1126],
    [1390, 1436],
    [1512, 1558],
    [1880, 1928],
  ] as readonly (readonly [number, number])[],
  /** Portas que a Vésper derruba correndo na frente. */
  doors: [600, 1240, 1720] as readonly number[],
  /** A ponte, e a beirada firme do outro lado. */
  bridge: [2100, 2240] as readonly [number, number],
};
