import { createStore } from 'zustand/vanilla';

export interface StolenState {
  /** Morvan levou a barra de vida. */
  bar: boolean;
  /** Levou as cores. */
  colors: boolean;
  /** Levou os ícones das habilidades. Elas continuam funcionando. */
  icons: boolean;
}

/** O que Morvan tirou da tela. Escrita pelo jogo e lida pela interface. */
export const stolenStore = createStore<StolenState>()(() => ({
  bar: false,
  colors: false,
  icons: false,
}));

export const giveBack = () => stolenStore.setState({ bar: false, colors: false, icons: false });
