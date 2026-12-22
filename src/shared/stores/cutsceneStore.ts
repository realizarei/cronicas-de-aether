import { createStore } from 'zustand/vanilla';

/** Frase de uma cutscene. `voice` diz de quem é o som, sem o nome aparecer na tela. */
export interface Subtitle {
  text: string;
  voice?: string;
  /** Legenda de lugar ou tempo, no meio da tela. */
  isCaption?: boolean;
  /** Letra escura, para quando a tela está clara. */
  onLight?: boolean;
}

export interface CutsceneState {
  /** Barras de cinema na tela. */
  active: boolean;
  subtitle: Subtitle | null;
  /** Falso nas cenas curtas demais para valer a pena pular. */
  canSkip: boolean;
}

/** Escrita pelo jogo e lida pela interface, que pede para pular com `cutscene:skip`. */
export const cutsceneStore = createStore<CutsceneState>()(() => ({
  active: false,
  subtitle: null,
  canSkip: true,
}));
