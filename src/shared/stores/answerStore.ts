import { createStore } from 'zustand/vanilla';

export interface AnswerState {
  /** Respostas que o jogador pode dar à fala na tela, ou null. */
  options: readonly string[] | null;
}

/** Escrita pelo jogo e lida pela interface, que responde com `answer:pick`. */
export const answerStore = createStore<AnswerState>()(() => ({ options: null }));
