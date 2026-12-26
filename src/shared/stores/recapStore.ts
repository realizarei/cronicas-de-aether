import { createStore } from 'zustand/vanilla';

/** O lembrete de quem volta a jogar. Escrito ao continuar, e a interface o apaga. */
export const recapStore = createStore<{ isDue: boolean }>()(() => ({ isDue: false }));
