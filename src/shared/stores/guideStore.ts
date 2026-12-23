import { createStore } from 'zustand/vanilla';

export interface GuideState {
  /** Muda a cada fala. */
  id: number;
  name: string;
  /** Fala na tela, ou null quando todos estão quietos. */
  text: string | null;
}

/** O balão que não interrompe o jogo. Escrita pelo jogo e lida pela interface. */
export const guideStore = createStore<GuideState>()(() => ({ id: 0, name: '', text: null }));
