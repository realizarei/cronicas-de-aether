import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { EnemyId } from '../enemies';
import { plantDeepWoods } from './deepWoods.ts';
import type { Path, Prop } from './types';

/** Primeiro pedaço da Floresta Sussurrante, usado pelo jogo e por tools/art/forest.mjs. */
export const WHISPERS = {
  name: 'Floresta Sussurrante',
  width: 960,
  height: 1150,
  spawn: { x: 480, y: 84 },
  /** Subir além daqui leva de volta à vila. */
  exitY: 40,
  pond: { x: 772, y: 486, rx: 54, ry: 30 } as Ellipse,
  /** A gosma do rei fecha o caminho ao sul. */
  barrier: { x: 500, y: 1040 } as Point,
  /** Aberto, o caminho do rei leva até aqui. */
  passage: { x: 500, y: 1070, rx: 52, ry: 90 } as Ellipse,
  passageSpawn: { x: 500, y: 1092 } as Point,
  passageY: 1116,
};

/** Onde o capítulo 1 acontece dentro da mata. */
export const WHISPER_STORY = {
  /** A pedra que vira Cláudio. */
  stone: { x: 472, y: 268 } as Point,
  /** Os dois caminhos se encontram aqui, e quem chega dá a volta. */
  fork: { x: 474, y: 700 } as Point,
  camp: { x: 474, y: 726 } as Point,
  /** Subir além daqui, na volta, acorda a sombra. */
  stalk: { x: 480, y: 706 } as Point,
};

/** Clareiras e passagens por onde dá para andar. Entre elas é mata fechada. */
export const CLEARINGS: readonly Ellipse[] = [
  { x: 480, y: 70, rx: 46, ry: 90 },
  { x: 478, y: 180, rx: 58, ry: 80 },
  { x: 470, y: 296, rx: 172, ry: 104 },
  { x: 330, y: 402, rx: 90, ry: 72 },
  { x: 226, y: 510, rx: 146, ry: 106 },
  { x: 604, y: 392, rx: 96, ry: 70 },
  { x: 730, y: 480, rx: 162, ry: 116 },
  { x: 350, y: 606, rx: 92, ry: 72 },
  { x: 616, y: 604, rx: 92, ry: 72 },
  { x: 480, y: 706, rx: 192, ry: 126 },
  { x: 316, y: 796, rx: 84, ry: 58 },
  { x: 204, y: 860, rx: 118, ry: 88 },
  { x: 492, y: 850, rx: 62, ry: 76 },
  { x: 500, y: 960, rx: 128, ry: 84 },
];

export const WHISPER_PATHS: readonly Path[] = [
  {
    width: 30,
    points: [
      [480, -20],
      [486, 60],
      [468, 170],
      [480, 240],
      [464, 306],
      [410, 352],
      [334, 386],
      [272, 440],
      [250, 506],
      [276, 562],
      [340, 604],
      [396, 662],
      [470, 704],
    ],
  },
  {
    width: 28,
    points: [
      [466, 300],
      [532, 344],
      [604, 372],
      [660, 424],
      [682, 500],
      [656, 566],
      [598, 616],
      [534, 660],
      [470, 704],
      [482, 780],
      [506, 850],
      [490, 940],
      [500, 1040],
      [500, 1170],
    ],
  },
  {
    width: 18,
    points: [
      [470, 712],
      [400, 736],
      [330, 794],
      [262, 812],
      [204, 856],
    ],
  },
];

export const WHISPER_PROPS: readonly Prop[] = [
  { kind: 'goo-wall', x: WHISPERS.barrier.x, y: WHISPERS.barrier.y },
  { kind: 'signpost', x: 524, y: 176 },
  { kind: 'rock', x: 356, y: 262 },
  { kind: 'stump', x: 566, y: 254 },
  { kind: 'log', x: 352, y: 318 },
  { kind: 'mushroom', x: 604, y: 312 },
  { kind: 'mushroom', x: 130, y: 470 },
  { kind: 'mushroom-small', x: 152, y: 480 },
  { kind: 'rock', x: 206, y: 598 },
  { kind: 'fern', x: 196, y: 436 },
  { kind: 'stump', x: 170, y: 566 },
  { kind: 'fern', x: 806, y: 418 },
  { kind: 'rock', x: 846, y: 520 },
  { kind: 'mushroom-small', x: 688, y: 404 },
  { kind: 'fern', x: 712, y: 566 },
  { kind: 'mushroom', x: 352, y: 672 },
  { kind: 'log', x: 624, y: 684 },
  { kind: 'stump', x: 606, y: 748 },
  { kind: 'rock', x: 400, y: 792 },
  { kind: 'fern', x: 540, y: 620 },
  { kind: 'mushroom', x: 146, y: 838 },
  { kind: 'mushroom', x: 270, y: 872 },
  { kind: 'mushroom-small', x: 178, y: 818 },
  { kind: 'mushroom-small', x: 230, y: 906 },
  { kind: 'fern', x: 418, y: 930 },
  { kind: 'mushroom', x: 590, y: 942 },
  { kind: 'rock', x: 592, y: 1004 },
  { kind: 'roots', x: 420, y: 238 },
  { kind: 'roots', x: 786, y: 584 },
  { kind: 'roots', x: 330, y: 560 },
  { kind: 'bones', x: 420, y: 1010 },
  { kind: 'bones', x: 256, y: 838 },
  { kind: 'bones', x: 640, y: 470 },
  { kind: 'fern', x: 570, y: 880 },
  { kind: 'mushroom-small', x: 398, y: 980 },
];

/** Onde cada inimigo vive. Os perto da entrada são só gosmas verdes. */
export const WHISPER_ENEMIES: readonly (Point & { enemy: EnemyId })[] = [
  { enemy: 'gosma-verde', x: 410, y: 300 },
  { enemy: 'gosma-verde', x: 540, y: 330 },
  { enemy: 'gosma-verde', x: 236, y: 480 },
  { enemy: 'gosma-verde', x: 160, y: 520 },
  { enemy: 'gosma-azul', x: 256, y: 546 },
  { enemy: 'gosma-azul', x: 700, y: 440 },
  { enemy: 'gosma-verde', x: 680, y: 536 },
  { enemy: 'gosma-azul', x: 806, y: 560 },
  { enemy: 'gosma-verde', x: 440, y: 676 },
  { enemy: 'gosma-verde', x: 540, y: 700 },
  { enemy: 'gosma-verde', x: 480, y: 762 },
  { enemy: 'gosma-azul', x: 400, y: 726 },
  { enemy: 'gosma-azul', x: 200, y: 866 },
  { enemy: 'gosma-verde', x: 460, y: 950 },
  { enemy: 'gosma-azul', x: 536, y: 980 },
];

const isOpen = ({ x, y }: Point) =>
  CLEARINGS.some(
    (area) => Math.hypot((x - area.x) / (area.rx + 14), (y - 6 - area.y) / (area.ry + 12)) < 1,
  ) ||
  (Math.abs(x - 500) < 84 && y > 1000);

export const WHISPER_TREES = plantDeepWoods({
  width: WHISPERS.width,
  height: WHISPERS.height,
  seed: 11,
  isOpen,
});
