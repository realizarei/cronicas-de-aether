import { createStore } from 'zustand/vanilla';

/** Os créditos na tela. Escrita pelo jogo e lida pela interface. */
export const creditsStore = createStore<{ isRolling: boolean; ms: number }>()(() => ({
  isRolling: false,
  ms: 1,
}));
