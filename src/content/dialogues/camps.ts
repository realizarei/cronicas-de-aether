import type { DialogueLine } from '@/core/dialogue/types';
import { HERO } from './chapterOne';

const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const hero = (text: string): DialogueLine => say(HERO, text);
const note = (text: string): DialogueLine => say('', text);
const naya = (text: string): DialogueLine => say('Naya', text);
const vesper = (text: string): DialogueLine => say('Vésper', text);
const goddess = (text: string): DialogueLine => say('Deusa', text);

/** As noites na estrada, entre um reino e outro. */
export const CAMPS = ['brasa', 'horava', 'paginara', 'ossalia', 'umbravel', 'lumen'] as const;
export type CampId = (typeof CAMPS)[number];
export type Camper = 'naya' | 'vesper';

export interface Camp {
  opening: readonly DialogueLine[];
  talks: Partial<Record<Camper, readonly DialogueLine[]>>;
  /** O lugar do guia. Ninguém senta ali. */
  empty: readonly DialogueLine[];
  letter: {
    text: string;
    sign: string;
    /** Quanto a letra treme, em pixels. As duas primeiras são da Duda. */
    shake: number;
  };
  /** Uma pergunta por noite. A resposta é sempre sobre outra coisa. */
  sky: readonly { asks: string; answers: readonly DialogueLine[] }[];
}

const HOW_MANY = '“Quantos vieram antes de mim?”';

export const camps: Readonly<Record<CampId, Camp>> = {
  // Quem está com ele é a Mímica. Ela é gentil demais e não sabe do peixinho.
  brasa: {
    opening: [
      note('Primeira noite depois do fogo. A roupa ainda cheira a fumaça.'),
      naya('Eu faço a janta! Quer dizer, já fiz. Já está tudo pronto.'),
    ],
    talks: {
      naya: [
        naya('Quem é que senta ali?'),
        hero('O guia. Quando voltar.'),
        naya('Ah. Que lugar bonito para ficar vazio.'),
        hero('Você não desenhou peixinho no mapa de hoje.'),
        naya('Peixe? Mas não tem rio por aqui.'),
        hero('...É. Você deve estar com sono.'),
      ],
    },
    empty: [
      note('Um tronco vazio. Você põe o Cláudio em cima.'),
      note('Ele parece contente. É uma pedra, então é difícil ter certeza.'),
    ],
    letter: {
      text: 'A VÓ MAELIS FALA E EU ESCREVO. A galinha pintada fugiu. Eu corri até o rio. Voltei sem a galinha e sem um sapato. A vó mandou você comer direito.',
      sign: 'Duda, a mão dela',
      shake: 0,
    },
    sky: [
      {
        asks: '“Por que você me acordou?”',
        answers: [goddess('Que bom ouvir a sua voz! Você está comendo bem?')],
      },
      { asks: HOW_MANY, answers: [goddess('Que casaco bonito. Foi presente?')] },
    ],
  },
  horava: {
    opening: [
      note('Carvão deita longe da Naya, com a cabeça virada para ela.'),
      hero('Ele ainda não gostou do seu chapéu.'),
      naya('Eu dei o meu pão para ele. Ele enterrou.'),
    ],
    talks: {
      naya: [
        naya('Me conta de novo a noite em que levaram o seu amigo.'),
        hero('De novo?'),
        naya('A sua voz muda quando você conta. Fica bonita.'),
        note('Carvão rosna baixinho, sem levantar.'),
      ],
    },
    empty: [note('Carvão cheira o tronco vazio, dá três voltas e não deita nele.')],
    letter: {
      text: 'A GALINHA VOLTOU! Trouxe outra. Ninguém sabe de quem é. A vó queimou o bolo de novo e falou que era de propósito. Ela dormiu no meio desta cart',
      sign: 'Duda',
      shake: 0,
    },
    sky: [
      {
        asks: '“O meu guia está vivo?”',
        answers: [goddess('Ele falava bastante, não falava? Que noite agradável.')],
      },
      {
        asks: HOW_MANY,
        answers: [goddess('Essa resposta é comprida, e você precisa dormir.')],
      },
    ],
  },
  // A Naya de verdade, e as luzes que Vésper levou.
  paginara: {
    opening: [
      note(
        'Sem as luzes, a mochila ficou leve. Você passa a noite achando que esqueceu alguma coisa.',
      ),
      naya('Preciso combinar um negócio com você. É sério. Quer dizer, é besta. Mas é sério.'),
    ],
    talks: {
      naya: [
        naya('Uma senha. Caso apareça outra eu.'),
        hero('Outra você?'),
        naya('Aconteceu UMA vez. Já é mais do que a média!'),
        naya('Eu falo: “a montanha estava feia”. Só quem estava naquele barco sabe o resto.'),
      ],
    },
    empty: [
      note('Naya ia sentar no tronco vazio. Para no meio do caminho.'),
      note('Ela senta no chão.'),
    ],
    letter: {
      text: 'Hoje escrevo eu. A Duda foi atrás da galinha. O bolo queimou. Fiz outro. Queimou também, mas demorou mais. Estou melhorando. Você está dormindo?',
      sign: 'Maelis',
      shake: 0.5,
    },
    sky: [
      {
        asks: '“Você sabia quem eu era?”',
        answers: [goddess('Eu sabia quem você podia ser. E olhe só! Que cabelo.')],
      },
      { asks: HOW_MANY, answers: [goddess('Olhe que lua linda.'), note('Não tem lua.')] },
    ],
  },
  ossalia: {
    opening: [
      vesper('Eu fico no primeiro turno.'),
      naya('A gente nunca faz turno.'),
      vesper('EU faço. Vocês dormem.'),
    ],
    talks: {
      naya: [
        naya('A montanha estava feia.'),
        hero('Naya. Eu estou comendo.'),
        naya('É bem nessas horas que eles atacam!'),
        hero('...O peixe ficou melhor.'),
        naya('Ufa. Passa o sal.'),
      ],
      vesper: [
        vesper('Que pedra é essa?'),
        hero('Cláudio.'),
        vesper('...Oi.'),
        note('Ela vira o Cláudio para o lado do fogo. Para ele não pegar frio.'),
        vesper('Trinta e um dias.'),
        hero('De quê?'),
        vesper('Sem perder ninguém. Fala baixo.'),
        vesper('E você bate no bolso. Duas vezes, antes de sair dos lugares. Sabia?'),
        hero('Eu não faço isso.'),
        { ...note('Você tira a mão do bolso.'), sound: 'pocket' },
      ],
    },
    empty: [
      note('Vésper quase senta ali. Naya tosse.'),
      note('Vésper senta no chão, como se fosse essa a ideia desde o começo.'),
    ],
    letter: {
      text: 'Esqueci o sal do bolo. Depois lembrei que bolo não leva sal. Fiquei tão contente de ter esquecido! Hoje a mão está ruim. Não repare na letra.',
      sign: 'M.',
      shake: 1,
    },
    sky: [
      {
        asks: '“O que acontece com quem perde?”',
        answers: [goddess('“Perder” é uma palavra tão feia. Já experimentou “descansar”?')],
      },
      {
        asks: HOW_MANY,
        answers: [
          goddess('Quanta curiosidade! É a coisa de que eu mais gosto em você.'),
          note('Do outro lado do fogo, Vésper ri. Sem achar graça.'),
        ],
      },
    ],
  },
  umbravel: {
    opening: [
      note('A roupa ainda está suja da lama das trincheiras.'),
      naya('Quando isso acabar, eu vou abrir uma loja de mapas. Só mapa errado!'),
      vesper('Quem compra mapa errado?'),
      naya('Quem não quer chegar logo.'),
    ],
    talks: {
      naya: [
        naya('A Vésper lavou os três pratos. Sem ninguém pedir. Não olha! Ela vai perceber!'),
        vesper('Eu estou a dois metros.'),
      ],
      vesper: [
        vesper('Sessenta e um.'),
        hero('Dias? É recorde?'),
        vesper('Empatou.'),
        vesper('Quando acabar, eu não sei para onde eu vou. Nunca pensei nessa parte.'),
        hero('Em Aurora tem casa sobrando.'),
        vesper('Com telhado?'),
        hero('Metade.'),
        vesper('Serve.'),
      ],
    },
    empty: [
      note('Alguém pôs um prato de sopa no tronco vazio.'),
      note('Vésper olha para o outro lado.'),
    ],
    letter: {
      text: 'O bolo queimou. A porta está aberta. Aí faz frio? Leva casaco.',
      sign: 'M.',
      shake: 1.7,
    },
    sky: [
      {
        asks: '“Você lembra da Vésper?”',
        answers: [
          note('A luz demora.'),
          goddess('Boa noite, {nome}.'),
          note('Vésper mexe no fogo. Ela ouviu.'),
        ],
      },
      { asks: HOW_MANY, answers: [goddess('Boa noite, {nome}.')] },
    ],
  },
  lumen: {
    opening: [note('Quatro lugares em volta do fogo.'), note('Dois vazios.')],
    talks: {
      naya: [
        hero('A montanha estava feia.'),
        note('Naya demora.'),
        naya('O peixe ficou melhor.'),
        naya('Eu é que pergunto. Essa é a regra.'),
        hero('Eu sei. Hoje eu precisava.'),
        naya(
          'Seja de quem for aquela letra, eu vou junto. Quer dizer, eu vou na frente. Alguém tem que errar o caminho.',
        ),
      ],
    },
    empty: [
      note('Carvão deita entre os dois lugares vazios.'),
      note('Encosta em um. Depois, no outro.'),
    ],
    letter: { text: '', sign: '', shake: 0 },
    sky: [
      {
        asks: '“De quem é aquela letra?”',
        answers: [goddess('Venha até aqui. Eu não consigo dizer isso de longe.')],
      },
      { asks: HOW_MANY, answers: [note('A luz treme.'), goddess('Venha contar.')] },
    ],
  },
};

/** A senha que só a Naya de verdade conhece. É do dia do barco. */
export const password = {
  asks: naya('Então? “A montanha estava feia.”'),
  answers: ['“O peixe ficou melhor.”', '“A montanha ficou melhor.”', '“Que montanha?”'],
  right: [naya('...É. É você.'), naya('Eu vou perguntar isso nas piores horas. Já vou avisando.')],
  wrong: [
    naya('NÃO! Quer dizer... que susto. É “o peixe ficou melhor”!'),
    naya('Decora. Por favor. Decora mesmo.'),
  ],
};

export const blankLetter = [
  note('Não tem nada escrito.'),
  note('Só uma mancha de farinha, do tamanho de um polegar.'),
];

export const campLabels = {
  empty: 'Olhar o lugar vazio',
  letter: 'Ler a carta',
  sky: 'Perguntar para o céu',
  sleep: 'Dormir',
  keep: 'guardar',
  nothing: 'Não perguntar nada',
};
export const campLines = {
  sky: note('Uma pergunta por noite.'),
  after: note('A fogueira estala. Já está tarde.'),
};
