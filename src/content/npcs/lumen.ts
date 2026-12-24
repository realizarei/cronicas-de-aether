import type { Npc } from './types';

/** O mesmo sorriso em todos os rostos. */
export const citizens: readonly Npc[] = ['a', 'b', 'c'].map((kind) => ({
  id: `lumen-${kind}`,
  name: 'Morador de Lúmen',
  x: 0,
  y: 0,
  talks: [],
}));
/** A alma que quer um nome, e o Serafim: só os retratos. */
export const soul278: Npc = { id: '278', name: '278', x: 0, y: 0, talks: [] };
export const seraph: Npc = { id: 'serafim', name: 'Serafim', x: 0, y: 0, talks: [] };
export const lia: Npc = { id: 'lia', name: 'Lia', x: 0, y: 0, talks: [] };
export const lumenNpcs: readonly Npc[] = [...citizens, soul278, seraph, lia];
