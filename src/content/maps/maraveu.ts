import type { Point } from '../../core/movement/ellipse';
import type { Rect } from '../../core/movement/rect';
import type { Prop } from './types';

/** Capital do terceiro reino, feita de cascos de navio. Usada pelo jogo e por tools/art/sea.mjs. */
export const MARAVEU = {
  name: 'Maravéu',
  width: 1040,
  height: 960,
  bounds: { left: 70, right: 970, top: 120, bottom: 904 } as Rect,
  spawn: { x: 520, y: 176 } as Point,
  /** Subir além daqui volta ao recife. */
  exitY: 128,
  /** A concha de Maresia, no fundo da praça. */
  shell: { x: 520, y: 470 } as Point,
  throne: { x: 520, y: 716 } as Point,
  /** A boia que marca o caminho da Vila de Coral. */
  buoy: { x: 230, y: 860 } as Point,
};

/** Conveses que a maré não cobre. */
export const DECKS: readonly (Rect & { name: 'port' | 'west' | 'east' | 'throne' })[] = [
  { name: 'port', left: 404, right: 636, top: 104, bottom: 238 },
  { name: 'west', left: 84, right: 336, top: 360, bottom: 540 },
  { name: 'east', left: 704, right: 956, top: 360, bottom: 540 },
  { name: 'throne', left: 330, right: 710, top: 660, bottom: 860 },
];

export const MARAVEU_FLOOR: readonly Prop[] = [
  { kind: 'fan-pink', x: 250, y: 280 },
  { kind: 'fan-gold', x: 790, y: 270 },
  { kind: 'shells', x: 420, y: 340 },
  { kind: 'starfish', x: 640, y: 350 },
  { kind: 'fan-violet', x: 390, y: 590 },
  { kind: 'fan-pink', x: 664, y: 600 },
  { kind: 'shells', x: 210, y: 660 },
  { kind: 'starfish', x: 840, y: 690 },
  { kind: 'fan-gold', x: 150, y: 780 },
  { kind: 'fan-violet', x: 880, y: 830 },
];

export const MARAVEU_PROPS: readonly Prop[] = [
  { kind: 'shell', ...MARAVEU.shell },
  { kind: 'throne', ...MARAVEU.throne },
  { kind: 'cabin-red', x: 160, y: 428 },
  { kind: 'cabin-teal', x: 268, y: 418 },
  { kind: 'cabin-gold', x: 776, y: 418 },
  { kind: 'cabin-red', x: 888, y: 428 },
  { kind: 'mast', x: 372, y: 724 },
  { kind: 'mast', x: 668, y: 724 },
  { kind: 'lantern', x: 420, y: 232 },
  { kind: 'lantern', x: 620, y: 232 },
  { kind: 'lantern', x: 108, y: 530 },
  { kind: 'lantern', x: 932, y: 530 },
  { kind: 'lantern', x: 350, y: 850 },
  { kind: 'lantern', x: 690, y: 850 },
  { kind: 'fish-stall', x: 806, y: 524 },
  { kind: 'map-stall', x: 224, y: 526 },
  { kind: 'spire', x: 110, y: 250 },
  { kind: 'spire', x: 930, y: 230 },
  { kind: 'spire', x: 96, y: 680 },
  { kind: 'spire', x: 946, y: 690 },
];
