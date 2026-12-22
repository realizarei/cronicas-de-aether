import { createStore } from 'zustand/vanilla';

export interface InteractionState {
  /** O que a tecla de ação faz agora, como "Falar com Bram", ou null. */
  label: string | null;
}

/** Escrita pelo jogo e lida pela interface. */
export const interactionStore = createStore<InteractionState>()(() => ({ label: null }));
