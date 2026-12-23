import { luriAt } from './luri.ts';
import type { Npc } from './types';

/** As falas dele acompanham o treino, em dialogues/ivoTraining.ts. */
export const IVO: Npc = { id: 'ivo', name: 'Mestre Ivo', x: 968, y: 548, talks: [] };

export const auroraNpcs: readonly Npc[] = [
  {
    id: 'maelis',
    name: 'Anciã Maelis',
    x: 648,
    y: 320,
    talks: [
      [
        'Então é você, {nome}. Sonhei com uma luz caindo na praça.',
        'Eu vi a Estrela Mãe se partir. Os pedaços caíram pelo mundo e acordaram coisas que dormiam.',
        'Descanse um pouco. Aurora ainda é um lugar seguro.',
      ],
      ['Esta casa guarda muitas lembranças. Algumas eu preferia não ter.'],
    ],
  },
  IVO,
  luriAt({ x: 478, y: 668 }),
  {
    id: 'bram',
    name: 'Bram',
    x: 356,
    y: 540,
    talks: [
      ['Hum. Cara nova.', 'Cada arma que faço, faço como se fosse para o meu filho.'],
      ['O fogo não espera. Fale rápido.'],
    ],
  },
  {
    id: 'mercador',
    name: 'O Mercador',
    x: 790,
    y: 716,
    talks: [
      [
        'Ora, ora... {nome}, não é? Não me pergunte como eu sei.',
        'Tenho de tudo um pouco. De onde vem? Isso já não está à venda.',
      ],
      ['Ainda estou arrumando a mercadoria. Volte depois, sim?'],
    ],
  },
];
