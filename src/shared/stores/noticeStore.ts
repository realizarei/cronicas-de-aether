import { createStore } from 'zustand/vanilla';

export interface NoticeState {
  /** Muda a cada aviso, para dois iguais seguidos aparecerem de novo. */
  id: number;
  title: string;
  text: string;
}

/** Aviso grande que some sozinho. Escrita pelo jogo e lida pela interface. */
export const noticeStore = createStore<NoticeState>()(() => ({ id: 0, title: '', text: '' }));

export function showNotice(title: string, text: string): void {
  noticeStore.setState(({ id }) => ({ id: id + 1, title, text }));
}
