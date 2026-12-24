import type { Npc } from './types';

/** As falas acompanham a história, em dialogues/chapterTwelve.ts. */
export const alva: Npc = { id: 'alva', name: 'Dona Alva', x: 232, y: 312, talks: [] };
export const lino: Npc = { id: 'lino', name: 'Seu Lino', x: 452, y: 330, talks: [] };

/** Quem estava nas vitrines. As posições vêm do mapa do museu. */
export const noiva: Npc = { id: 'noiva', name: 'A noiva', x: 0, y: 0, talks: [] };
export const padeiro: Npc = { id: 'padeiro', name: 'O padeiro', x: 0, y: 0, talks: [] };
export const menino: Npc = { id: 'menino', name: 'O menino', x: 0, y: 0, talks: [] };
export const carteira: Npc = { id: 'carteira', name: 'A carteira', x: 0, y: 0, talks: [] };
/** Só o retrato: na luta, ele é desenhado bem maior. */
export const relicario: Npc = { id: 'relicario', name: 'Relicário', x: 0, y: 0, talks: [] };

export const vitraliaNpcs: readonly Npc[] = [
  alva,
  lino,
  noiva,
  padeiro,
  menino,
  carteira,
  relicario,
];
