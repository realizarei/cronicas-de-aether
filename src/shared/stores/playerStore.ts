import { createStore } from 'zustand/vanilla';
import type { Look } from '@/core/character/look';
import type { CharacterOption, Choice } from '@/core/character/types';

export interface PlayerState {
  race: CharacterOption | null;
  job: CharacterOption | null;
  blessing: Choice | null;
  name: string | null;
  /** Aparência escolhida. Sem ela, vale a de costume da raça. */
  look: Look | null;
}

/** Quem o jogador é. Escrita pelo jogo e lida pela interface. */
export const playerStore = createStore<PlayerState>()(() => ({
  race: null,
  job: null,
  blessing: null,
  name: null,
  look: null,
}));
