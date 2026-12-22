import { createStore } from 'zustand/vanilla';

export interface GuideState {
  /** Muda a cada dica. */
  id: number;
  name: string;
  /** Linha do bichinho no desenho dos guias. */
  row: number;
  /** Dica na tela, ou null quando ele está quieto. */
  text: string | null;
}

/** O balão do guia, que não interrompe o jogo. Escrita pelo jogo e lida pela interface. */
export const guideStore = createStore<GuideState>()(() => ({
  id: 0,
  name: '',
  row: 0,
  text: null,
}));
