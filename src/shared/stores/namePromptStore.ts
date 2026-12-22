import { createStore } from 'zustand/vanilla';

export interface NamePromptState {
  open: boolean;
}

/** Escrita pelo jogo e lida pela interface. */
export const namePromptStore = createStore<NamePromptState>()(() => ({ open: false }));
