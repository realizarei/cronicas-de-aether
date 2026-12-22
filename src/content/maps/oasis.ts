import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { Prop } from './types';

/** Vila de barcos num lago que virou espelho de sal. Usada pelo jogo e por tools/art/oasis.mjs. */
export const OASIS = {
  name: 'Oásis de Sal',
  width: 1000,
  height: 860,
  spawn: { x: 500, y: 716 } as Point,
  /** Até onde dá para andar. */
  shore: { x: 500, y: 450, rx: 432, ry: 306 } as Ellipse,
  /** Onde o sal está molhado o bastante para refletir. */
  mirror: { x: 500, y: 452, rx: 344, ry: 226 } as Ellipse,
  /** Escada de corda para a tartaruga, encostada na margem. */
  climb: { x: 640, y: 722 } as Point,
  /** Porta do banquete, que só aparece no reflexo. */
  door: { x: 500, y: 500 } as Point,
  ship: { x: 500, y: 256 } as Point,
  /** Barco de areia que volta para Âmbarra. */
  sandBoat: { x: 560, y: 748 } as Point,
};

export type TreasureId = 'sino' | 'lanterna' | 'leme';

export interface Treasure {
  id: TreasureId;
  /** Onde só o reflexo aparece. */
  hidden: Point;
  /** Onde ela mora de verdade, no barco da capitã. */
  home: Point;
}

/** As três peças da Festa da Cheia, que sobraram só no reflexo. */
export const TREASURES: readonly Treasure[] = [
  { id: 'sino', hidden: { x: 306, y: 500 }, home: { x: 380, y: 288 } },
  { id: 'lanterna', hidden: { x: 720, y: 530 }, home: { x: 620, y: 288 } },
  { id: 'leme', hidden: { x: 498, y: 590 }, home: { x: 546, y: 214 } },
];

export const OASIS_PROPS: readonly Prop[] = [
  { kind: 'ship', ...OASIS.ship },
  { kind: 'house-red', x: 222, y: 318 },
  { kind: 'house-teal', x: 786, y: 322 },
  { kind: 'house-gold', x: 160, y: 520 },
  { kind: 'house-violet', x: 852, y: 516 },
  { kind: 'rowboat', x: 330, y: 632 },
  { kind: 'rowboat', x: 690, y: 436 },
  { kind: 'sand-boat', ...OASIS.sandBoat },
  { kind: 'pole', x: 296, y: 350 },
  { kind: 'pole', x: 704, y: 350 },
  { kind: 'pole', x: 250, y: 580 },
  { kind: 'pole', x: 764, y: 590 },
  { kind: 'pole', x: 430, y: 690 },
  { kind: 'pole', x: 612, y: 676 },
  { kind: 'net', x: 300, y: 412 },
  { kind: 'net', x: 836, y: 580 },
  { kind: 'barrels', x: 326, y: 276 },
  { kind: 'barrels', x: 690, y: 276 },
  { kind: 'barrels', x: 210, y: 600 },
  { kind: 'salt-pile', x: 120, y: 420 },
  { kind: 'salt-pile', x: 890, y: 420 },
  { kind: 'salt-pile', x: 380, y: 720 },
  { kind: 'salt-pile', x: 730, y: 676 },
  { kind: 'whale', x: 262, y: 700 },
];
