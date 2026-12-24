import { createStore } from 'zustand/vanilla';

/** A pena pede uma frase sobre quem está jogando. */
export const sentencePromptStore = createStore<{ open: boolean }>(() => ({ open: false }));

export const MAX_SENTENCE_LENGTH = 80;

/** Apara os espaços. Devolve vazio quando é curto demais para ser uma frase. */
export function finishSentence(raw: string): string {
  const text = raw.replace(/\s+/g, ' ').trim().slice(0, MAX_SENTENCE_LENGTH).trim();
  return text.length >= 3 ? text : '';
}
