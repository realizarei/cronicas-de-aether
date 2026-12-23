import { createStore } from 'zustand/vanilla';

/** Diz se o jogo está esperando o jogador escolher a aparência, na criação. */
export const wardrobeStore = createStore<{ open: boolean }>()(() => ({ open: false }));
