import type { Point } from '../../core/movement/ellipse';
import type { Npc } from './types';

/** Luri fala de quem fez o jogo e abre o painel de apoio. Aparece em mais de um lugar. */
export const luriAt = ({ x, y }: Point): Npc => ({
  id: 'luri',
  name: 'Luri',
  x,
  y,
  talks: [
    [
      'Oi, {nome}! Eu sou Luri. Vim de fora desta história, a pedido de Frosty, que fez este mundo.',
      'Tudo aqui nasce aos poucos, por diversão. Se estiver gostando, dá para apoiar.',
      'Ninguém é obrigado, viu? Jogar até aqui já é um baita apoio.',
    ],
    ['Voltou! Quer ver de novo como apoiar?'],
  ],
});
