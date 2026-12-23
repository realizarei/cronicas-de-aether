export interface Item {
  id: string;
  name: string;
  text: string;
  /** Tem um botão de usar que fica apagado até o final do jogo. */
  isWaiting?: boolean;
}

export const items: readonly Item[] = [
  { id: 'bolo', name: 'Fatia de Bolo', text: 'Guarde para alguém.', isWaiting: true },
  { id: 'claudio', name: 'Cláudio', text: 'Uma pedra. O guia jura que é especial.' },
];
