import { luriAt } from './luri.ts';
import type { Npc } from './types';

export const ambarraNpcs: readonly Npc[] = [
  // As falas do sultão acompanham a história, em dialogues/ambarra.ts.
  { id: 'kadir', name: 'Sultão Kadir', x: 500, y: 326, talks: [] },
  luriAt({ x: 552, y: 990 }),
  {
    id: 'zuri',
    name: 'Zuri',
    x: 438,
    y: 908,
    talks: [
      [
        'Pimenta! Pimenta que faz orc chorar! E olha que orc não chora. Eu choro. É a pimenta.',
        'Prova essa vermelha. Não? Esperto. O último que provou viu o avô.',
      ],
      ['Dizem que a comida daqui tem gosto de saudade. É cominho.'],
    ],
  },
  {
    id: 'farah',
    name: 'Farah',
    x: 440,
    y: 822,
    talks: [
      [
        'Está vendo os panos em cima da rua? Cada um conta a história de uma família.',
        'Tem um azul que ninguém reclama. Conta de alguém que chegou sozinho e foi embora sozinho.',
      ],
      ['{classe}, é? Faço uma capa para você. Mas só quando souber como a sua história acaba.'],
    ],
  },
  {
    id: 'dorna',
    name: 'Mestra Dorna',
    x: 376,
    y: 668,
    talks: [
      [
        'Essa lente é obra minha. Anã não reza, anã conserta.',
        'O truque dos espelhos? Siga a luz com o dedo. Onde ela se perde, é ali que você gira.',
      ],
      [
        'Eu trabalhava na mina. Um dia bati a picareta na pedra e a pedra... se encolheu. Subi e nunca mais desci.',
      ],
    ],
  },
  {
    id: 'nuri',
    name: 'Nuri',
    x: 662,
    y: 628,
    talks: [
      [
        'Eu carrego água! Cabem três copos nesse cântaro. Tinham que caber cinco, mas eu tropeço.',
        'A cisterna está quase seca. A vovó diz que água boa é a que alguém pede com educação.',
      ],
      ['De noite eu ponho o ouvido no chão. Faz tum... tum... Os adultos dizem que é obra.'],
    ],
  },
  {
    id: 'samir',
    name: 'Velho Samir',
    x: 802,
    y: 456,
    talks: [
      [
        'Sente, sente. Chá de hortelã, três colheres de açúcar e nenhuma pressa.',
        'Eu tenho trezentos anos, {nome}. Draconiano envelhece devagar. Lembro do Viajante.',
        'Tomava chá bem aí, onde você está. Contava piada ruim. Todo mundo gostava daquela pessoa.',
      ],
      ['Por que rasparam o rosto? Porque dói menos odiar um desconhecido.', 'Mais chá?'],
    ],
  },
  {
    id: 'naya',
    name: 'Naya',
    x: 612,
    y: 494,
    talks: [
      [
        'Achei! Olha este mapa antigo de Âmbarra. É a mesma letra do outro, a do nome raspado.',
        'Aqui ela está firme, bonita. Quem desenhou estava feliz quando passou por aqui.',
      ],
      [
        'Risquei nossos dois caminhos no papel, o seu e o do mapa velho. São o mesmo caminho, {nome}.',
      ],
    ],
  },
];
