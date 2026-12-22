import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { DesertEnemyId } from '../desertEnemies';
import type { Prop } from './types';

/** Travessia do deserto até Âmbarra. Usada pelo jogo e por tools/art/ambarra.mjs. */
export const DUNES = {
  name: 'Mar de Areia',
  width: 900,
  height: 1560,
  spawn: { x: 450, y: 118 } as Point,
  /** Semente que leva de volta a Raizalta. */
  seed: { x: 396, y: 104 } as Point,
  /** Na chegada e no portão o vento não empurra. */
  calm: { above: 176, below: 1284 },
  /** Chegada de quem sai da cidade. */
  gateSpawn: { x: 450, y: 1398 } as Point,
  /** Passar daqui entra em Âmbarra. */
  gateY: 1452,
  gate: { x: 450, y: 1448 } as Point,
};

/** Rocha firme. Fora dela é areia movediça: andando não se cai, mas o vento empurra. */
export const ROCKS: readonly Ellipse[] = [
  { x: 450, y: 110, rx: 150, ry: 76 },
  { x: 400, y: 244, rx: 122, ry: 84 },
  { x: 548, y: 360, rx: 150, ry: 82 },
  { x: 430, y: 482, rx: 128, ry: 80 },
  { x: 284, y: 600, rx: 150, ry: 86 },
  { x: 430, y: 722, rx: 126, ry: 80 },
  { x: 596, y: 832, rx: 156, ry: 88 },
  { x: 474, y: 962, rx: 126, ry: 82 },
  { x: 330, y: 1076, rx: 150, ry: 84 },
  { x: 468, y: 1196, rx: 136, ry: 82 },
  { x: 450, y: 1336, rx: 196, ry: 104 },
  { x: 450, y: 1440, rx: 52, ry: 70 },
];

/** Pilares que cortam o vento. Do lado de trás deles o ar fica parado. */
export const SHELTERS: readonly Point[] = [
  { x: 398, y: 246 },
  { x: 556, y: 358 },
  { x: 430, y: 484 },
  { x: 276, y: 598 },
  { x: 436, y: 722 },
  { x: 604, y: 832 },
  { x: 472, y: 962 },
  { x: 322, y: 1074 },
  { x: 472, y: 1194 },
];

export const DUNE_ENEMIES: readonly (Point & { enemy: DesertEnemyId })[] = [
  { enemy: 'escorpiao', x: 616, y: 384 },
  { enemy: 'escorpiao', x: 214, y: 616 },
  { enemy: 'rodamoinho', x: 340, y: 570 },
  { enemy: 'escorpiao', x: 676, y: 846 },
  { enemy: 'rodamoinho', x: 536, y: 806 },
  { enemy: 'rodamoinho', x: 262, y: 1100 },
  { enemy: 'escorpiao', x: 398, y: 1090 },
  { enemy: 'escorpiao', x: 536, y: 1212 },
];

export const DUNE_PROPS: readonly Prop[] = [
  { kind: 'ribs', x: 742, y: 262 },
  { kind: 'giant-hand', x: 150, y: 420 },
  { kind: 'ribs', x: 110, y: 850 },
  { kind: 'skull', x: 760, y: 1070 },
  { kind: 'column', x: 338, y: 74 },
  { kind: 'column-broken', x: 566, y: 86 },
  { kind: 'column-broken', x: 176, y: 580 },
  { kind: 'cactus', x: 320, y: 224 },
  { kind: 'cactus', x: 664, y: 350 },
  { kind: 'cactus', x: 520, y: 690 },
  { kind: 'cactus', x: 706, y: 810 },
  { kind: 'cactus', x: 218, y: 1066 },
  { kind: 'column', x: 304, y: 1316 },
  { kind: 'column', x: 596, y: 1316 },
  { kind: 'column-broken', x: 286, y: 1360 },
  { kind: 'palm', x: 616, y: 1362 },
  { kind: 'palm', x: 344, y: 1290 },
];
