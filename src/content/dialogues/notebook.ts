/** O que o caderno precisa saber da viagem. */
export interface NotebookStory {
  raizalta: string;
  night: string;
  azhar: string;
  ambarra: string;
  mine: string;
  naya: string;
  maraveu: string;
  coral: string;
  aurora: string;
  brasa: string;
  altoraio: string;
  horava: string;
  cristalys: string;
  paginara: string;
  vitralia: string;
  ossalia: string;
  trincalia: string;
  umbravel: string;
  oca: string;
  lumen: string;
  finale: string;
}

interface Page {
  text: string;
  isWritten: (story: NotebookStory) => boolean;
  /** Quando a ideia cai, ela fica riscada, e isto aparece embaixo. */
  falls?: { when: (story: NotebookStory) => boolean; text: string };
}

const ENDED = ['home', 'house', 'peace'];
/** A Naya verdadeira voltou, e leu o que escreveram no caderno dela. */
const isBack = ({ naya }: NotebookStory) => naya === 'saved';

/** Uma ideia por capítulo, na letra dela. Do naufrágio até Horavã, quem escreve não é ela. */
const PAGES: readonly Page[] = [
  {
    text: 'Há cem anos o Devorador matou o Viajante. Todo mundo diz isso. Todo mundo MESMO.',
    isWritten: ({ raizalta }) => raizalta !== 'unseen',
    falls: {
      when: ({ ossalia }) => ossalia === 'told',
      text: 'Todo mundo errou. A Dona Caveira nunca viu ele por lá.',
    },
  },
  {
    text: 'O Devorador levou o {guia}. A gente vai buscar. Ponto.',
    isWritten: ({ night }) => night === 'after',
    falls: { when: ({ finale }) => ENDED.includes(finale), text: 'BUSCAMOS!!!' },
  },
  {
    text: 'A moça da cicatriz é do mal. Roubou o nosso pedaço da Estrela e nem pediu licença.',
    isWritten: ({ mine }) => mine === 'told',
    falls: {
      when: ({ paginara }) => paginara === 'told',
      text: 'Ela não é do mal. Ela só não sabe pedir as coisas.',
    },
  },
  {
    text: 'O Viajante contava piada ruim e pediu o sol para um gigante. As duas coisas são verdade. Que gente complicada.',
    isWritten: ({ azhar }) => azhar === 'calm' || azhar === 'told',
  },
  {
    text: 'Chegamos a Maravéu em segurança. Nada de estranho aconteceu.',
    isWritten: ({ naya, coral }) => naya !== 'friend' && coral !== 'unseen',
    falls: { when: isBack, text: 'EU NÃO ESCREVI ISSO.' },
  },
  {
    text: 'Há um pedaço da Estrela na fonte de Aurora. Fica sempre ali, sem vigia.',
    isWritten: ({ coral }) => coral === 'told',
    falls: { when: isBack, text: 'Nem isso. Ela usou a minha letra para contar.' },
  },
  {
    text: 'Aurora queimou. É uma pena. Seguimos para Brasaforte.',
    isWritten: ({ aurora }) => aurora === 'ashes',
    falls: { when: isBack, text: '“É uma pena”?! Eu ia ter chorado no papel inteiro.' },
  },
  {
    text: 'O cão da forja não aprecia chapéus.',
    isWritten: ({ brasa }) => brasa === 'told',
    falls: { when: isBack, text: 'Carvão, você é o único esperto deste grupo.' },
  },
  {
    text: 'Vencemos o julgamento. Citei o vento, a manhã e a cor do casaco do Viajante.',
    isWritten: ({ altoraio }) => altoraio === 'told',
    falls: { when: isBack, text: 'Como é que ela sabia a cor do casaco?' },
  },
  {
    text: '{nome} é o Viajante. O DE VERDADE. Morreu e voltou para se vingar do Devorador.',
    isWritten: ({ cristalys }) => cristalys === 'told',
    falls: {
      when: ({ ossalia }) => ossalia === 'told',
      text: 'Não voltou da morte. Não morreu nem um pouquinho.',
    },
  },
  {
    text: 'Alguém arrancou dez reinos dos livros. Eu achava que os buracos do meu mapa eram traças.',
    isWritten: ({ paginara }) => paginara === 'told',
  },
  {
    text: 'Na vitrine vazia: “Peça incompleta. Falta a outra metade.” Metade do quê?',
    isWritten: ({ vitralia }) => vitralia === 'told',
    falls: { when: ({ finale }) => ENDED.includes(finale), text: 'Metade dele. A outra era você.' },
  },
  {
    text: 'Descobri! O Devorador roubou o CORPO de {nome}, e a alma fugiu. Fecha certinho!',
    isWritten: ({ ossalia }) => ossalia === 'told',
    falls: {
      when: ({ finale }) => ENDED.includes(finale),
      text: 'Fechava certinho demais. Ninguém roubou nada. Ele jogou fora.',
    },
  },
  {
    text: 'A Dona Ema jura que só viu uma pessoa brigando. Deve ser a idade.',
    isWritten: ({ trincalia }) => trincalia === 'told',
    falls: { when: ({ oca }) => oca === 'told', text: 'Não era a idade.' },
  },
  {
    text: 'Dois pratos.',
    isWritten: ({ umbravel }) => umbravel === 'told',
    falls: { when: ({ finale }) => ENDED.includes(finale), text: 'Três. TRÊS PRATOS!' },
  },
  {
    text: 'A letra do livro, a da parede e a de {nome}. São a mesma. Eu guardei a página no bolso e não contei. Desculpa.',
    isWritten: ({ oca }) => oca === 'told',
  },
  {
    text: 'Trezentas e doze camas. A Deusa não sabe o nome de ninguém.',
    isWritten: ({ lumen }) => lumen === 'told',
  },
  {
    text: 'Fim. O bolo estava queimado. Eu repeti duas vezes.',
    isWritten: ({ finale }) => finale === 'peace',
  },
];

export interface Entry {
  text: string;
  /** Riscada, com a correção embaixo. */
  correction?: string;
}

export const notebookOf = (story: NotebookStory): Entry[] =>
  PAGES.filter(({ isWritten }) => isWritten(story)).map(({ text, falls }) =>
    falls?.when(story) ? { text, correction: falls.text } : { text },
  );

/** Quando ela está presa, o caderno não está com ninguém. */
export const isNotebookLost = ({ naya }: NotebookStory) => naya === 'gone';
/** Sem um erro, sem um rabisco, sem peixinho. */
export const isNotebookPerfect = ({ naya }: NotebookStory) => naya === 'found';

export const notebookLines = {
  title: 'Caderno da Naya',
  lost: 'O caderno está fechado. A letra das últimas páginas é perfeita demais.',
  empty: 'Ainda em branco.',
  waiting: 'Quem está esperando',
  recap: 'Até aqui',
};

/** Onde está cada um que ouviu "eu volto". */
export const WAITERS: Readonly<Record<string, string>> = {
  duda: 'Duda, em Aurora: a peça',
  tico: 'Tico, em Raizalta: a árvore que pisca',
  toren: 'Capitão Toren, em Raizalta: os guardas',
  samir: 'Velho Samir, em Âmbarra: o chá',
  bram: 'Bram, em Aurora: notícias do filho',
  nacar: 'Nácar, na Vila de Coral: a irmã',
  hora: 'Regente Hora, em Horavã: o café',
  naya: 'Eu, em Cristalys: o nosso mapa',
  '278': 'A alma 278, em Lúmen: um nome',
};
