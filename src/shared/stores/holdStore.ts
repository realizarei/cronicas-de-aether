import { createStore } from 'zustand/vanilla';

export interface HoldState {
  /** A tecla está na tela. */
  isActive: boolean;
  isHeld: boolean;
  /** Força que resta, de 0 a 1. */
  strength: number;
}

/** A mão na ponte de Umbravel. Escrita pelo jogo e lida pela interface. */
export const holdStore = createStore<HoldState>()(() => ({
  isActive: false,
  isHeld: false,
  strength: 1,
}));
