import { createStore } from 'zustand/vanilla';

/** `starting` é a transição da tela inicial; em `cutscene` o jogador não controla ninguém. */
export type SessionPhase = 'booting' | 'title' | 'starting' | 'cutscene' | 'playing';

export interface SessionState {
  phase: SessionPhase;
  /** Nome do lugar em que o jogador acabou de entrar. */
  area: string | null;
}

/** Escrita pelo jogo e lida pela interface. */
export const sessionStore = createStore<SessionState>()(() => ({ phase: 'booting', area: null }));
