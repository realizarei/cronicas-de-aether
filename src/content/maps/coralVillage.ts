import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { Rect } from '../../core/movement/rect';
import type { Prop } from './types';

/** Vila de Coral: as casas crescem do jeito de quem mora nelas. Usada pelo jogo e por tools/art/coral.mjs. */
export const CORAL_VILLAGE = {
  name: 'Vila de Coral',
  width: 1040,
  height: 1100,
  bounds: { left: 70, right: 970, top: 110, bottom: 1034 } as Rect,
  spawn: { x: 520, y: 176 } as Point,
  /** Subir além daqui volta à capital. */
  exitY: 122,
  /** A casa que se fechou, no ponto em que ela toca o chão. */
  house: { x: 520, y: 800 } as Point,
  /** Onde nasce a casinha que cresce para o jogador. */
  sprout: { x: 596, y: 402 } as Point,
};

/** Terraços de areia que a cheia não cobre. */
export const TERRACES: readonly Ellipse[] = [
  { x: 520, y: 430, rx: 176, ry: 76 },
  { x: 220, y: 322, rx: 112, ry: 50 },
  { x: 820, y: 322, rx: 112, ry: 50 },
];

export interface Knot extends Point {
  id: string;
  /** Quantas batidas de ouriço ele aguenta. */
  hits: number;
}

/** Nós de coral duro que prendem a casa. */
export const KNOTS: readonly Knot[] = [
  { id: 'raiz', x: 176, y: 640, hits: 1 },
  { id: 'jardim', x: 884, y: 690, hits: 2 },
  { id: 'fundo', x: 520, y: 1010, hits: 3 },
];

/** Onde cada ouriço mora. Ele volta para lá se parar longe. */
export const URCHINS: readonly Point[] = [
  { x: 330, y: 640 },
  { x: 726, y: 700 },
  { x: 330, y: 960 },
  { x: 720, y: 960 },
];

/** Anêmonas que devolvem o ouriço com mais força. */
export const ANEMONES: readonly Point[] = [
  { x: 800, y: 590 },
  { x: 806, y: 800 },
  { x: 404, y: 906 },
  { x: 640, y: 906 },
  { x: 200, y: 900 },
  { x: 856, y: 924 },
];

export const CORAL_FLOOR: readonly Prop[] = [
  { kind: 'fan-pink', x: 380, y: 300 },
  { kind: 'fan-gold', x: 664, y: 296 },
  { kind: 'shells', x: 440, y: 270 },
  { kind: 'starfish', x: 610, y: 560 },
  { kind: 'fan-violet', x: 110, y: 500 },
  { kind: 'fan-pink', x: 930, y: 500 },
  { kind: 'shells', x: 400, y: 740 },
  { kind: 'starfish', x: 270, y: 790 },
  { kind: 'fan-gold', x: 120, y: 780 },
  { kind: 'fan-violet', x: 930, y: 830 },
  { kind: 'shells', x: 760, y: 1010 },
  { kind: 'fan-pink', x: 250, y: 1024 },
  { kind: 'seagrass', x: 300, y: 360 },
  { kind: 'seagrass', x: 330, y: 480 },
  { kind: 'seagrass', x: 740, y: 430 },
  { kind: 'seagrass', x: 160, y: 440 },
  { kind: 'seagrass', x: 880, y: 440 },
  { kind: 'seagrass', x: 250, y: 700 },
  { kind: 'seagrass', x: 130, y: 700 },
  { kind: 'seagrass', x: 780, y: 690 },
  { kind: 'seagrass', x: 690, y: 650 },
  { kind: 'seagrass', x: 600, y: 640 },
  { kind: 'seagrass', x: 440, y: 640 },
  { kind: 'seagrass', x: 280, y: 880 },
  { kind: 'seagrass', x: 150, y: 960 },
  { kind: 'seagrass', x: 760, y: 870 },
  { kind: 'seagrass', x: 880, y: 780 },
  { kind: 'seagrass', x: 560, y: 900 },
  { kind: 'seagrass', x: 460, y: 960 },
  { kind: 'seagrass', x: 900, y: 960 },
  { kind: 'seagrass', x: 660, y: 1020 },
  { kind: 'seagrass', x: 380, y: 1026 },
  { kind: 'seagrass', x: 560, y: 250 },
  { kind: 'seagrass', x: 470, y: 330 },
];

export const CORAL_PROPS: readonly Prop[] = [
  { kind: 'house-pink', x: 186, y: 318 },
  { kind: 'house-gold', x: 854, y: 318 },
  { kind: 'house-violet', x: 352, y: 566 },
  { kind: 'house-teal', x: 694, y: 556 },
  { kind: 'bulb', x: 380, y: 420 },
  { kind: 'bulb', x: 430, y: 200 },
  { kind: 'bulb', x: 610, y: 200 },
  { kind: 'bulb', x: 416, y: 830 },
  { kind: 'bulb', x: 624, y: 830 },
  { kind: 'kelp', x: 92, y: 260 },
  { kind: 'kelp', x: 950, y: 250 },
  { kind: 'kelp', x: 96, y: 420 },
  { kind: 'kelp', x: 946, y: 420 },
  { kind: 'kelp', x: 88, y: 1010 },
  { kind: 'kelp', x: 954, y: 1010 },
  { kind: 'brain', x: 320, y: 210 },
  { kind: 'brain', x: 724, y: 208 },
  { kind: 'brain', x: 96, y: 880 },
  { kind: 'table', x: 940, y: 600 },
  { kind: 'table', x: 108, y: 590 },
];
