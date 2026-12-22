import type { Npc } from './types';

/** Gente do Caravançará. As falas de Jasmim ficam em dialogues/caravan.ts. */
export const caravanNpcs: readonly Npc[] = [
  { id: 'jasmim', name: 'Jasmim', x: 548, y: 618, talks: [] },
  {
    id: 'omar',
    name: 'Velho Omar',
    x: 586,
    y: 546,
    talks: [
      [
        'Sente perto do fogo. Eu não vejo o seu rosto, mas o seu passo eu já ouvi antes.',
        'Eu era menino. Alguém subiu nesta tartaruga com o mesmo jeito de pisar, como quem pede licença para o chão.',
        'Contou uma piada sobre um camelo. Horrível. Eu rio dela até hoje.',
      ],
      ['A Vó Casca não faz "hmmm" para qualquer um. Para você, ela fez.'],
    ],
  },
  {
    id: 'pingo',
    name: 'Pingo',
    x: 422,
    y: 214,
    talks: [
      [
        'Eu sou o cartógrafo da vila! Faço um mapa novo todo dia, porque todo dia o mapa fica errado.',
        'Hoje a gente está AQUI. Não, aqui. Não... ah, esquece.',
      ],
      [
        'Vi a sua cidade pela luneta. Âmbarra subiu um pouquinho. E desceu. Cidade não faz isso, né?',
      ],
    ],
  },
  {
    id: 'mercador',
    name: 'O Mercador',
    x: 350,
    y: 648,
    talks: [
      [
        'Freguês! Que coincidência. Ou não é coincidência. Comigo quase nunca é.',
        'Tenho andado com caravanas há... bastante tempo. O bastante para enjoar de tartaruga.',
        'Quer um conselho de graça? Não junte luz demais. Eu vendi as primeiras para alguém. Foi o pior negócio da minha vida.',
      ],
      ['De graça só tem um. O próximo conselho custa caro, e você não vai gostar.'],
    ],
  },
];
