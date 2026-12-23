import type { Npc } from './types';

/** O dia deles se repete. As falas ficam em dialogues/chapterEight.ts. */
export const hora: Npc = { id: 'hora', name: 'Regente Hora', x: 604, y: 316, talks: [] };
export const otto: Npc = { id: 'otto', name: 'Otto', x: 222, y: 554, talks: [] };
export const horavaNpcs: readonly Npc[] = [
  hora,
  otto,
  { id: 'pendulo', name: 'Seu Pêndulo', x: 946, y: 618, talks: [] },
  { id: 'corda', name: 'Dona Corda', x: 424, y: 546, talks: [] },
  { id: 'ponteiro', name: 'Guarda Ponteiro', x: 498, y: 318, talks: [] },
];
export const mimica: Npc = { id: 'mimica', name: 'Mímica', x: 0, y: 0, talks: [] };
