import type { Point } from '../../core/movement/ellipse';
import type { Npc } from './types';

/** Moradores do Oásis. Depois da festa, alguns falam de outro jeito. */
export interface LakeFolk extends Npc {
  later?: readonly (readonly string[])[];
  /** Depois que as lembranças voltaram. */
  healed?: { x: number; y: number; talks: readonly (readonly string[])[] };
  /** Onde fica durante a festa. */
  party: Point;
}

export const barnabe: Npc = { id: 'barnabe', name: 'Barnabé', x: 392, y: 1018, talks: [] };

/** O cozinheiro, já do tamanho de gente. */
export const smallGula: LakeFolk = {
  id: 'gula',
  name: 'Gula',
  x: 676,
  y: 330,
  party: { x: 676, y: 330 },
  talks: [
    ['Hoje tem sopa de pedra com UMA cenoura. A cenoura é nova. Eu estou muito nervoso.'],
    [
      'O patrão tinha mais três na mesa dele, {nome}. A de mil rostos. O das vitrines. E o educado, que é o pior.',
      'Eu era o mais bonzinho. Pense nisso.',
    ],
  ],
};

export const oasisNpcs: readonly LakeFolk[] = [
  // As falas da capitã acompanham a história, em dialogues/oasis.ts.
  { id: 'salina', name: 'Capitã Salina', x: 500, y: 282, talks: [], party: { x: 500, y: 300 } },
  {
    id: 'mare',
    name: 'Maré',
    x: 420,
    y: 470,
    party: { x: 446, y: 356 },
    talks: [
      [
        'Cuidado! Você está pisando no fundo do lago! Quer dizer, na parte de cima do fundo.',
        'Meu nome é Maré. Eu nunca vi água de lago. Só de copo. É igual, mas mais?',
      ],
      [
        'Eu treino nadar todo dia. Deito no sal e mexo os braços. A capitã diz que eu sou a melhor da vila.',
      ],
    ],
    later: [
      ['Eu nadei! Tá, só molhei a barriga. Mas CONTA!'],
      ['O seu Tonho me chamou de "menininha". Ele sempre me chama de Capitã Maré. Sempre.'],
    ],
  },
  {
    id: 'tonho',
    name: 'Seu Tonho',
    x: 322,
    y: 660,
    party: { x: 612, y: 414 },
    talks: [
      [
        'Shhh. Vai espantar os peixes. Que peixes? Os que vão chegar, ué. Eu gosto de guardar lugar.',
        'Quarenta e dois anos casado com a Ondina. Ela diz que eu sou teimoso. Eu digo que sou pescador.',
      ],
      ['Recebi um convite para jantar. Papel bom! Vou só dar uma beliscada e volto para a festa.'],
    ],
    later: [
      ['Boa noite. Bonita aquela senhora ali, não é? Fico com vontade de sentar perto dela.'],
      ['Ela me trouxe uma sopa. Não estava boa como a do jantar. Mas eu chorei. Estranho, né?'],
    ],
    healed: {
      x: 566,
      y: 372,
      talks: [
        [
          'Shhh. Olha os peixes. Um dedinho de água, e já veio um. Desse tamanhinho. A Ondina deu nome.',
        ],
        ['Quarenta e dois anos e um dia, {nome}. Eu contei o dia que eu esqueci. Vou compensar.'],
      ],
    },
  },
  {
    id: 'ondina',
    name: 'Dona Ondina',
    x: 746,
    y: 376,
    party: { x: 566, y: 362 },
    talks: [
      [
        'Está vendo aquele teimoso no barquinho? É meu. Pesca há quarenta e dois anos e nunca pegou nada.',
        'Todo dia ele me traz uma pedrinha de sal e diz que é peixe. Eu tenho uma casa cheia de peixe.',
      ],
      ['Eu faço sopa de pedra. O segredo é não morder a pedra.'],
    ],
    later: [
      [
        'Ele olhou para mim e perguntou o meu nome.',
        'Eu respondi, ué. Ondina. Muito prazer. Se for preciso, eu caso com ele de novo.',
      ],
      ['Guardei todas as pedrinhas. Vou mostrar uma por dia, até ele lembrar.'],
    ],
    healed: {
      x: 604,
      y: 366,
      talks: [
        ['Ele me trouxe outra pedrinha hoje. Eu disse que era o peixe mais lindo do mundo. E é.'],
        ['O cozinheiro? Deixa ele. Todo mundo que tem fome merece uma cadeira.'],
      ],
    },
  },
];
