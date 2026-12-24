import { createStore } from 'zustand/vanilla';

export type PanelId = 'ending' | 'support' | 'pause' | 'nothing' | 'cake';

export interface PanelState {
  /** Painel que cobre o jogo, ou null. */
  panel: PanelId | null;
}

/** Escrita pelo jogo e lida pela interface, que pede para fechar com `panel:close`. */
export const panelStore = createStore<PanelState>()(() => ({ panel: null }));
