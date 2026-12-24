import { createStore } from 'zustand/vanilla';

export interface Prompt {
  /** Código da tecla: KeyE ou KeyF. */
  code: string;
  label: string;
  /** `craving` é a tecla de sempre, em vermelho. */
  tone?: 'craving';
}

/** Teclas de uma cena em que o jogador só pode fazer uma coisa. Escrita pelo jogo e lida pela interface. */
export const promptStore = createStore<{ prompts: readonly Prompt[]; blinks: boolean }>()(() => ({
  prompts: [],
  /** Pisca uma vez no canto da tela e some, sem poder ser apertada. */
  blinks: false,
}));
