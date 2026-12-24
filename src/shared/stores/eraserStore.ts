import { createStore } from 'zustand/vanilla';

/** A Borracha apagou a interface: barras, nomes e placar somem até Vésper chegar. */
export const eraserStore = createStore<{ isBlank: boolean }>(() => ({ isBlank: false }));
