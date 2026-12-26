/** O que o mapa precisa saber da viagem. */
export interface MapStory {
  enteredForest: boolean;
  raizalta: string;
  song: string;
  ambarra: string;
  oasis: string;
  maraveu: string;
  coral: string;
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
  arena: { step: string };
  finale: string;
  naya: string;
  promised: readonly string[];
  kept: readonly string[];
  gone: readonly string[];
}

interface Place {
  id: string;
  name: string;
  /** Como a Naya escreve, quando ela erra. */
  scrawl?: string;
  /** O pé do desenho, no papel de tools/art/map.mjs. */
  x: number;
  y: number;
  isKnown: (story: MapStory) => boolean;
  /** Nomes das áreas que ficam aqui, para marcar onde o jogador está. */
  areas: readonly string[];
  /** Quem pode estar esperando aqui, pelo id das promessas. */
  waiters?: readonly string[];
}

/** O papel, em pixels. */
export const MAP_SIZE = { width: 424, height: 172 };

/** Na ordem da viagem, que é também a dos desenhos em public/assets/map/places.png. */
export const PLACES: readonly Place[] = [
  {
    id: 'aurora',
    name: 'Aurora',
    x: 104,
    y: 94,
    isKnown: () => true,
    areas: ['Vila de Aurora', 'Casa da Maelis', 'O caminho de casa', 'Por dentro da Estrela'],
    waiters: ['duda', 'bram'],
  },
  {
    id: 'floresta',
    name: 'Floresta',
    x: 60,
    y: 122,
    isKnown: ({ enteredForest }) => enteredForest,
    areas: ['Floresta Sussurrante', 'Trono de Gosma'],
  },
  {
    id: 'raizalta',
    name: 'Raizalta',
    x: 78,
    y: 48,
    isKnown: ({ raizalta }) => raizalta !== 'unseen',
    areas: [
      'Raizalta',
      'Raízes de Raizalta',
      'Grande Teatro das Raízes',
      'Coração de Raizalta',
      'Lugar da Lenha',
    ],
    waiters: ['tico', 'toren'],
  },
  {
    id: 'cantiga',
    name: 'Cantiga',
    x: 32,
    y: 74,
    isKnown: ({ song }) => song !== 'unseen',
    areas: ['Vila de Cantiga'],
  },
  {
    id: 'ambarra',
    name: 'Âmbarra',
    x: 144,
    y: 126,
    isKnown: ({ ambarra }) => ambarra !== 'unseen',
    areas: [
      'Âmbarra',
      'Mar de Areia',
      'Mina do Coração',
      'O Coração',
      'O Túnel',
      'Azhar',
      'Caravançará',
    ],
    waiters: ['samir'],
  },
  {
    id: 'oasis',
    name: 'Oásis de Sal',
    x: 100,
    y: 143,
    isKnown: ({ oasis }) => oasis !== 'unseen',
    areas: ['Oásis de Sal', 'Mesa Sem Fim', 'Lago-espelho'],
  },
  {
    id: 'maraveu',
    name: 'Maravéu',
    scrawl: 'Maravilhéu',
    x: 218,
    y: 142,
    isKnown: ({ maraveu }) => maraveu !== 'unseen',
    areas: ['Maravéu', 'Recife das Marés', 'Mar Aberto', 'Boca das Marés', 'Praia'],
  },
  {
    id: 'coral',
    name: 'Vila de Coral',
    x: 266,
    y: 155,
    isKnown: ({ coral }) => coral !== 'unseen',
    areas: ['Vila de Coral'],
    waiters: ['nacar'],
  },
  {
    id: 'brasaforte',
    name: 'Brasaforte',
    x: 164,
    y: 72,
    isKnown: ({ brasa }) => brasa !== 'unseen',
    areas: ['Brasaforte', 'Cratera', 'Hospedaria'],
  },
  {
    id: 'altoraio',
    name: 'Altoraio',
    x: 188,
    y: 37,
    isKnown: ({ altoraio }) => altoraio !== 'unseen',
    areas: ['Altoraio', 'Beira', 'Queda livre'],
  },
  {
    id: 'horava',
    name: 'Horavã',
    x: 250,
    y: 40,
    isKnown: ({ horava }) => horava !== 'unseen',
    areas: ['Horavã', 'Alto da torre', 'Mostrador', 'Praça parada'],
    waiters: ['hora'],
  },
  {
    id: 'cristalys',
    name: 'Cristalys',
    x: 300,
    y: 52,
    isKnown: ({ cristalys }) => cristalys !== 'unseen',
    areas: ['Cristalys', 'Debaixo do gelo'],
    waiters: ['naya'],
  },
  {
    id: 'paginara',
    name: 'Páginara',
    x: 262,
    y: 92,
    isKnown: ({ paginara }) => paginara !== 'unseen',
    areas: ['Biblioteca de Páginara', 'Rascunho', 'A última estante'],
  },
  {
    id: 'vitralia',
    name: 'Vitrália',
    x: 320,
    y: 94,
    isKnown: ({ vitralia }) => vitralia !== 'unseen',
    areas: ['Vitrália', 'Museu de Vitrália', 'A sala mais funda'],
  },
  {
    id: 'ossalia',
    name: 'Ossália',
    x: 320,
    y: 134,
    isKnown: ({ ossalia }) => ossalia !== 'unseen',
    areas: ['Ossália', 'Portão dos Vivos'],
  },
  {
    id: 'trincalia',
    name: 'Trincália',
    x: 366,
    y: 132,
    isKnown: ({ trincalia }) => trincalia !== 'unseen',
    areas: ['Trincália', 'Terra de Ninguém'],
  },
  {
    id: 'umbravel',
    name: 'Umbravel',
    x: 372,
    y: 88,
    isKnown: ({ umbravel }) => umbravel !== 'unseen',
    areas: ['Umbravel', 'O Baile de Umbravel', 'O castelo cai'],
  },
  {
    id: 'oca',
    name: '“Oca”',
    x: 350,
    y: 48,
    isKnown: ({ oca }) => oca !== 'unseen',
    areas: ['Oca', 'A praça de Oca'],
  },
  {
    id: 'lumen',
    name: 'Lúmen',
    x: 398,
    y: 38,
    isKnown: ({ lumen }) => lumen !== 'unseen',
    areas: ['Lúmen', 'O andar de baixo', 'O salão sem sombra'],
    waiters: ['278'],
  },
  {
    id: 'arenaria',
    name: 'Arenária',
    x: 404,
    y: 140,
    isKnown: ({ arena }) => arena.step !== 'unseen',
    areas: ['Arenária', 'A Final'],
  },
];

/** Uma janela acesa onde alguém ouviu "eu volto". No fim, acende também a de quem foi visitado. */
export const isWindowLit = ({ waiters }: Place, { promised, kept, gone, finale }: MapStory) =>
  (waiters ?? []).some(
    (id) =>
      promised.includes(id) && !gone.includes(id) && (finale === 'peace' || !kept.includes(id)),
  );

/** Enquanto a outra está no lugar dela, o mapa não tem um erro, um borrão nem um peixinho. */
export const isMapPerfect = ({ naya }: MapStory) => naya === 'found' || naya === 'gone';

export const mapLines = {
  title: 'Mapa da Naya',
  perfectTitle: 'Mapa novo da Naya',
  legend: 'janelinha acesa = tem gente esperando!',
  perfectLegend: 'As janelas acesas indicam quem aguarda o seu retorno.',
};
