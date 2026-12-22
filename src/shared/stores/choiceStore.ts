import { createStore } from 'zustand/vanilla';
import type { Choice } from '@/core/character/types';

export interface ChoiceState {
  /** Opção do altar ao alcance do jogador, ou null. */
  option: Choice | null;
}

/** Escrita pelo jogo e lida pela interface. */
export const choiceStore = createStore<ChoiceState>()(() => ({ option: null }));
