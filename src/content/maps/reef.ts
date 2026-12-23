import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { Rect } from '../../core/movement/rect';
import type { SeaEnemyId } from '../seaEnemies';
import type { Prop } from './types';

/** Travessia do recife até Maravéu. Usada pelo jogo e por tools/art/sea.mjs. */
export const REEF = {
  name: 'Recife das Marés',
  width: 760,
  height: 1840,
  bounds: { left: 104, right: 656, top: 104, bottom: 1830 } as Rect,
  spawn: { x: 380, y: 178 } as Point,
  /** Quem volta da cidade. */
  returnSpawn: { x: 380, y: 1716 } as Point,
  /** Até aqui é praia, e a água não chega. */
  beach: 262,
  exitY: 1796,
  wreck: { x: 236, y: 196 } as Point,
};

/** Coral se atravessa nadando por cima, na cheia. Correnteza, andando pelo fundo, na seca. */
export interface Barrier {
  kind: 'coral' | 'current';
  y: number;
}
export const BARRIER_HALF = 20;
export const BARRIERS: readonly Barrier[] = [
  { kind: 'coral', y: 470 },
  { kind: 'current', y: 740 },
  { kind: 'coral', y: 1000 },
  { kind: 'current', y: 1260 },
  { kind: 'coral', y: 1520 },
];

/** Lajes altas, que ficam de fora mesmo na cheia. */
export const SLABS: readonly Ellipse[] = [
  { x: 250, y: 384, rx: 66, ry: 36 },
  { x: 520, y: 590, rx: 72, ry: 38 },
  { x: 236, y: 654, rx: 58, ry: 32 },
  { x: 470, y: 848, rx: 70, ry: 38 },
  { x: 230, y: 916, rx: 60, ry: 34 },
  { x: 540, y: 1100, rx: 66, ry: 36 },
  { x: 260, y: 1170, rx: 66, ry: 36 },
  { x: 500, y: 1370, rx: 74, ry: 40 },
  { x: 232, y: 1432, rx: 58, ry: 32 },
  { x: 400, y: 1640, rx: 80, ry: 42 },
];

export const REEF_ENEMIES: readonly (Point & { enemy: SeaEnemyId })[] = [
  { enemy: 'siri', x: 460, y: 390 },
  { enemy: 'medusa', x: 360, y: 610 },
  { enemy: 'siri', x: 240, y: 560 },
  { enemy: 'siri', x: 560, y: 680 },
  { enemy: 'medusa', x: 300, y: 830 },
  { enemy: 'medusa', x: 570, y: 920 },
  { enemy: 'siri', x: 380, y: 920 },
  { enemy: 'siri', x: 300, y: 1080 },
  { enemy: 'medusa', x: 420, y: 1180 },
  { enemy: 'siri', x: 580, y: 1190 },
  { enemy: 'medusa', x: 330, y: 1350 },
  { enemy: 'siri', x: 380, y: 1440 },
  { enemy: 'medusa', x: 560, y: 1450 },
  { enemy: 'siri', x: 240, y: 1610 },
  { enemy: 'medusa', x: 550, y: 1620 },
];

/** Coisas baixas, que a água cobre. */
export const REEF_FLOOR: readonly Prop[] = [
  { kind: 'fan-pink', x: 160, y: 350 },
  { kind: 'fan-gold', x: 596, y: 424 },
  { kind: 'shells', x: 372, y: 424 },
  { kind: 'fan-violet', x: 150, y: 600 },
  { kind: 'starfish', x: 420, y: 676 },
  { kind: 'fan-pink', x: 616, y: 800 },
  { kind: 'shells', x: 170, y: 820 },
  { kind: 'fan-gold', x: 160, y: 1060 },
  { kind: 'starfish', x: 440, y: 1060 },
  { kind: 'fan-violet', x: 620, y: 1160 },
  { kind: 'shells', x: 390, y: 1310 },
  { kind: 'fan-pink', x: 160, y: 1340 },
  { kind: 'fan-gold', x: 620, y: 1420 },
  { kind: 'starfish', x: 300, y: 1580 },
  { kind: 'fan-violet', x: 160, y: 1700 },
  { kind: 'fan-pink', x: 604, y: 1720 },
];

export const REEF_PROPS: readonly Prop[] = [
  { kind: 'wreck', ...REEF.wreck },
  { kind: 'palm', x: 520, y: 150 },
  { kind: 'palm', x: 588, y: 196 },
  { kind: 'palm', x: 140, y: 214 },
  { kind: 'spire', x: 132, y: 500 },
  { kind: 'spire', x: 640, y: 560 },
  { kind: 'spire', x: 620, y: 1020 },
  { kind: 'spire', x: 128, y: 1240 },
  { kind: 'spire', x: 640, y: 1300 },
  { kind: 'spire', x: 128, y: 1540 },
  { kind: 'spire', x: 644, y: 1560 },
  { kind: 'lantern', x: 290, y: 1752 },
  { kind: 'lantern', x: 470, y: 1752 },
];
