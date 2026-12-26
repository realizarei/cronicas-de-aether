import { createStore } from 'zustand/vanilla';

export interface Prompt {
  /** Código da tecla: KeyE ou KeyF. */
  code: string;
  label: string;
  /** `craving` é a tecla de sempre, em vermelho. */
  tone?: 'craving';
  /** É para segurar, em qualquer lugar da tela: o botão só avisa. */
  isHeld?: boolean;
}

/** Teclas de uma cena em que o jogador só pode fazer uma coisa. Escrita pelo jogo e lida pela interface. */
export const promptStore = createStore<{
  prompts: readonly Prompt[];
  blinks: boolean;
  isLow: boolean;
}>()(() => ({
  prompts: [],
  /** Na barra de baixo, para não tapar o que está sendo feito. */
  isLow: false,
  /** Pisca uma vez no canto da tela e some, sem poder ser apertada. */
  blinks: false,
}));
