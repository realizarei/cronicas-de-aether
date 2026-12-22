import { createStore } from 'zustand/vanilla';
import type { DialogueLine } from '@/core/dialogue/types';

export interface DialogueState {
  /** Fala na tela, ou null quando ninguém está falando. */
  line: DialogueLine | null;
}

/** Escrita pelo jogo e lida pela interface. */
export const dialogueStore = createStore<DialogueState>()(() => ({ line: null }));
