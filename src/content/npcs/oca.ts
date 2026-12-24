import type { Npc } from './types';

/** A menina que varre. Ela não tem nome, e a voz não funciona. */
export const sweeper: Npc = { id: 'varre', name: 'Menina', x: 330, y: 350, talks: [] };
/** Os cinco gestos que sobraram na praça. */
export const grays: readonly Npc[] = ['a', 'b', 'c'].map((kind) => ({
  id: `cinza-${kind}`,
  name: '',
  x: 0,
  y: 0,
  talks: [],
}));
export const ocaNpcs: readonly Npc[] = [sweeper, ...grays];
