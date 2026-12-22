import type { Npc } from './types';

/** A guarda do Capitão Toren. As posições são as de Raizalta, para onde voltam depois de soltos. */
export const guards = [
  {
    id: 'elva',
    name: 'Elva',
    x: 398,
    y: 560,
    talks: [['O ar aqui em cima tem gosto de fruta. Nunca tinha reparado.', 'Obrigada, {nome}.']],
  },
  {
    id: 'runo',
    name: 'Runo',
    x: 612,
    y: 578,
    talks: [['Eu lutei com aquilo. Só depois entendi que era ele quem mexia os meus braços.']],
  },
  {
    id: 'pico',
    name: 'Pico',
    x: 424,
    y: 594,
    talks: [['Já contei para o Tico que venci dez Cravos.', 'Foi um. E ele caiu sozinho.']],
  },
  {
    id: 'sanna',
    name: 'Sanna',
    x: 566,
    y: 612,
    talks: [['Lá dentro do casulo dava para ouvir alguém cantando. Bem lá no fundo.']],
  },
  {
    id: 'dara',
    name: 'Dara',
    x: 442,
    y: 524,
    talks: [
      [
        'Eu fiquei dentro daquela coisa por dias. Via tudo e não mandava em nada.',
        'Quando ele puxava os meus fios, alguém puxava os dele. Eu senti, {nome}.',
      ],
    ],
  },
] as const satisfies readonly Npc[];

export type GuardId = (typeof guards)[number]['id'];
