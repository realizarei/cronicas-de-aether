import { createStore } from 'zustand/vanilla';

export interface BossState {
  /** Nulo quando não há luta de chefe. */
  name: string | null;
  health: number;
  maxHealth: number;
  /** Apresentação em tela cheia, enquanto dura. */
  intro: { name: string; title: string } | null;
}

/** Luta de chefe. Escrita pelo jogo e lida pela interface. */
export const bossStore = createStore<BossState>()(() => ({
  name: null,
  health: 0,
  maxHealth: 1,
  intro: null,
}));
