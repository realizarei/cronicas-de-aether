import type { Npc } from './types';

/** As falas acompanham a história, em dialogues/chapterThirteen.ts. */
export const caveira: Npc = { id: 'caveira', name: 'Dona Caveira', x: 456, y: 398, talks: [] };
export const oldJarl: Npc = { id: 'jarl-antiga', name: 'Primeira Jarl', x: 706, y: 446, talks: [] };
export const cempa: Npc = { id: 'cempa', name: 'Cempa', x: 604, y: 262, talks: [] };
export const cravo: Npc = { id: 'cravo', name: 'Seu Cravo', x: 300, y: 474, talks: [] };
/** Só o retrato: na luta, ela é desenhada bem maior. */
export const death: Npc = { id: 'morte', name: 'A Morte', x: 0, y: 0, talks: [] };
/** Quem dança em volta da fonte. */
export const revelers: readonly Npc[] = ['rosa', 'azul', 'roxo'].map((color) => ({
  id: `folia-${color}`,
  name: 'Folião',
  x: 0,
  y: 0,
  talks: [],
}));

export const ossaliaNpcs: readonly Npc[] = [caveira, oldJarl, cempa, cravo, death, ...revelers];
