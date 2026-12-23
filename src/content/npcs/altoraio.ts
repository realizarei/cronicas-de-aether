import type { Npc } from './types';

/** As falas do Conselho e da Dona Rabiola acompanham a história, em dialogues/chapterSeven.ts. */
export const altoraioNpcs: readonly Npc[] = [
  { id: 'conselho', name: 'Conselho', x: 620, y: 318, talks: [] },
  { id: 'rabiola', name: 'Dona Rabiola', x: 262, y: 548, talks: [] },
  { id: 'biruta', name: 'Capitão Biruta', x: 704, y: 850, talks: [] },
  { id: 'zefa', name: 'Zefa', x: 130, y: 568, talks: [] },
  { id: 'garoa', name: 'Seu Garoa', x: 566, y: 604, talks: [] },
];
/** A menina da vila que sobrou da ilha antiga. */
export const beirinha: Npc = {
  id: 'beirinha',
  name: 'Menina de Beira',
  x: 1000,
  y: 600,
  talks: [],
};
