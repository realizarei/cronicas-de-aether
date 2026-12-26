import type { DialogueLine } from '@/core/dialogue/types';
import { GUIDE, HERO } from './chapterOne';

import { GODDESS as GOD, TRAVELER } from './memories';

/** Capítulo 18, a noite sem Estrela, e os dois finais. O roteiro é o de docs/historia.md. */
const hero = (text: string): DialogueLine => ({ speaker: HERO, text });
const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const note = (text: string): DialogueLine => ({ speaker: '', text });

const guide = (text: string): DialogueLine => ({ speaker: GUIDE, text });
const he = (text: string): DialogueLine => ({ speaker: TRAVELER, text });
const maelis = (text: string): DialogueLine => ({ speaker: 'Anciã Maelis', text });
const VESPER = 'Vésper';

export const eveLabels = {
  maelis: 'Entrar na casa da Maelis',
  door: 'Ir até a porta',
  devolve: 'devolver',
  tear: 'arrancar',
  more: 'Só mais um pouco',
  play: 'Assistir à peça da Duda',
  home: 'Abrir a porta',
  sit: 'Sentar à mesa',
  bag: 'Abrir a mochila',
  rise: 'Levantar',
};

export const eveLines = {
  arrives: [
    note('Aurora está reconstruída pela metade. Tem gente de todos os reinos.'),
    note('Acima dos telhados, uma porta. Não há uma estrela no céu.'),
  ] as readonly DialogueLine[],
  naya: [say('Naya', 'Eu desenhei a porta no mapa. Ficou faltando desenhar você voltando.')],
  bed: [
    note('Maelis já não levanta da cama.'),
    hero('Maelis. Eu sou...'),
    maelis('Eu sei. Você pisa igual.'),
    hero('Por que não me contou?'),
    maelis('Você estava dançando. Muito mal.'),
    maelis('Fui eu que abri o selo dele, sabia? Para trazer você de volta.'),
    hero('Por que o selo do Devorador me traria de volta?'),
    note('Ela segura a sua mão por muito tempo.'),
    maelis('Vai lá. E, quando chegar... não escute só com raiva.'),
  ] as readonly DialogueLine[],
  asks: maelis('Você volta?'),
  answers: ['“Eu sempre volto.”', '“Não sei.”', 'Ficar em silêncio'],
  replies: [
    [maelis('...É. Você sempre diz.')],
    [maelis('Essa é nova. Gostei mais.')],
    [maelis('Tudo bem. Eu deixo a luz acesa assim mesmo.')],
  ] as readonly (readonly DialogueLine[])[],
  crowd: {
    ysolde: 'A floresta inteira está acordada. Ela quis ver.',
    kadir: 'Trouxe tapetes. Caso a noite fique longa.',
    marina: 'Se a porta fechar, a gente arromba. Eu tenho uma âncora.',
    hora: 'Eu fiz nove! Hoje! Você quase perdeu!',
    ignea: 'Martelei o que deu para martelar. O resto é com você.',
    rabiola: 'Soltei uma pipa para cada estrela que apagou. Falta papel.',
    brunna: 'Minha avó mandou lembranças. Eu sonhei com ela.',
    virgula: 'Ainda há uma página em branco. Eu não quis adiantar.',
    alva: '(Dona Alva faz um gesto: vai. E outro: volta.)',
    rita: 'A gente trouxe sopa. De nabo. Dos dois lados.',
    duda: 'Eu guardei um lugar. Na frente.',
    zuzu: 'Trouxe o bar inteiro! A gente abre caminho até a porta. Eu choro na volta.',
  } as Readonly<Record<string, string>>,
};

export const doorLines = {
  enters: [
    note('Por dentro, a Estrela partida.'),
    note('As salas são os reinos, como eram há cem anos. Vazios.'),
    note('A setinha sabe o caminho.'),
  ] as readonly DialogueLine[],
  wrong: 'A sala se repete. A setinha espera.',
  rooms: [
    'A clareira onde ele dormiu na primeira noite.',
    'A praça onde ele dançou na chuva.',
    'O píer onde ele mentiu pela primeira vez.',
    'A torre onde ele chegou tarde.',
    'O lago onde ele não parou.',
  ],
};

export const shadowLines = {
  enters: [
    note('Ele está de costas. As luzes no peito dele são muitas.'),
    note('Ele se lembra de cada um que você venceu.'),
  ] as readonly DialogueLine[],
  swallows: [
    note('Ele abre o que não é uma boca.'),
    note('E escurece.'),
  ] as readonly DialogueLine[],
  guideCalls: [guide('Bate na luz! Eu estou aqui! BATE NA LUZ!')] as readonly DialogueLine[],
  guideFree: [
    guide('VOCÊ DEMOROU! Eu contei! Eu contei até perder a conta, e comecei de novo!'),
    guide('Tem mais gente! Bate nas outras! Vai, vai, vai!'),
  ] as readonly DialogueLine[],
  /** Quem se perdeu em Aurora. */
  freed: (name: string): readonly DialogueLine[] => [
    say(name, '{nome}? ...Eu estava ouvindo o sino.'),
  ],
  nobody: [note('Alguém que você nunca conheceu sai correndo, rindo.')] as readonly DialogueLine[],
  vesper: [
    note('Vésper segura uma das mãos do monstro. Por dentro.'),
    say(VESPER, 'Você veio pedir.'),
    note('O placar, parado desde Raizalta, pisca.'),
    guide('Quanto está?'),
  ] as readonly DialogueLine[],
  score: (guidePoints: number, heroPoints: number): readonly DialogueLine[] => [
    hero(`${guidePoints} a ${heroPoints}.`),
    guide('Para mim, né?'),
    hero('Para você.'),
    say(VESPER, 'E o bolo? Sobrou?'),
  ],
  tears: [
    note('Você rasga o peito do monstro e prepara o último golpe.'),
    note('Tudo para.'),
  ] as readonly DialogueLine[],
};

/** Aquele dia. O jogador é o Viajante. */
export const dayLines = {
  waits: 'Ele tem todos os pedaços. Está cansado, e com fome. Só falta devolver.',
  goddess: 'Pode me dar agora.',
  stuck: ['A mão não abre.', 'A mão não abre.', 'Ela não abre.'],
  wants: 'Eu quero devolver.',
  hurts: 'É esta parte aqui que dói. A que lembra dela.',
  holds: 'Ele olha para ela por um segundo.',
  screams: 'E joga no abismo. A luz grita enquanto cai.',
  stands: 'O que ficou de pé levanta a cabeça. Não tem mais rosto.',
  falls: 'A luz branca cai por cem anos.',
  wakes: 'Acorde, alma sem forma...',
};

/** O que ele diz de quem ficou esperando. */
export const waiting: Readonly<Record<string, string>> = {
  duda: 'A Duda guardou uma cadeira para você.',
  samir: 'O chá do Samir esfriou.',
  tico: 'O Tico parou de contar que viu a árvore piscar.',
  nacar: 'A casinha que o Nácar fez para você murchou.',
  hora: 'A Hora tomou café sem companhia. No lugar do pai.',
  naya: 'O mapa da Naya ficou com metade em branco.',
  bram: 'O Bram leu aquela carta quarenta vezes, sozinho.',
  toren: 'O Toren contou os guardas de novo. Faltava um.',
  '278': 'Ela se chama 278. Ninguém voltou para ajudar.',
};

export const faceLines = {
  /** As manias do herói, no jogo inteiro, eram dele. */
  before: [
    { ...note('De costas, ele assobia. Quatro notas.'), sound: 'whistle' },
    note('As suas.'),
    { ...note('Ele bate duas vezes no bolso, como quem já vai sair.'), sound: 'pocket' },
    he('Já volto.'),
  ],
  turns: [
    note('A sombra se abre.'),
    note('O Viajante se vira, pela primeira vez.'),
    note('Tem o seu rosto.'),
    he('Em Raizalta eu olhei para você e... sei lá. Fazia tempo que eu não me via.'),
    he('Você veio me matar ou me buscar?'),
  ] as readonly DialogueLine[],
  late: [hero('Eu ia voltar.'), he('Eu também ia.')] as readonly DialogueLine[],
  kept: [
    he('Você voltou para todos?'),
    hero('Voltei.'),
    he('Como foi?'),
    note('Ele quer mesmo saber.'),
  ] as readonly DialogueLine[],
  craved: (times: number): readonly DialogueLine[] => [
    he(times === 1 ? 'Uma vez.' : `${times} vezes.`),
    hero('Eu precisava.'),
    he('Eu sei. Eu também.'),
  ],
  never: [he('Você nunca apertou.'), hero('Deu vontade.'), he('É. Dá.')] as readonly DialogueLine[],
  /** A luta não acaba com magia nenhuma. */
  last: { title: 'O primeiro golpe', text: 'O que o Ivo ensinou. De perto, com a sua mão.' },
  kneels: [
    note('O Viajante cai de joelhos.'),
    note('A Estrela inteira está na sua mão.'),
  ] as readonly DialogueLine[],
  opens: [
    note('Dessa vez, a mão abre.'),
    he('Ah... era só isso.'),
    he('A Maelis ainda faz aquele bolo?'),
    hero('Queimado.'),
    he('É casquinha crocante.'),
  ] as readonly DialogueLine[],
};

export const homeLines = {
  starts: [
    guide('Então é a pé? A gente derrota a escuridão e volta A PÉ?'),
    guide('Eu não estou reclamando. Estou narrando.'),
  ] as readonly DialogueLine[],
  /** O que vai embora, e o que volta no lugar. */
  steps: [
    { goes: 'O reflexo fica para trás.', guide: 'Ele acenou! Você viu? Eu acenei de volta.' },
    { goes: 'O relógio para.', guide: 'Que horas são? ...Que bom que não importa.' },
    { goes: 'A pena, o sol na mão.', guide: 'Sabe o Cláudio? Ele tem um jeitinho, não tem?' },
    { goes: 'A pipa sobe sozinha.', guide: 'Tchau, pipa! Ela não me ouve. Mas eu falei.' },
    { goes: 'A pedra e a chama.', guide: 'Aquela pedra eu que dei! Pode ficar com o mundo.' },
    { goes: 'As luzes voltam para o céu.', guide: 'Uma. Duas. Dezoito! Conta comigo! Dezoito!' },
    { goes: 'O ataque.', guide: 'E agora? Agora a gente só anda. Eu ando melhor.' },
  ],
  back: [
    'A cor das flores.',
    'O gosto das coisas.',
    'Uma música.',
    'A sua sombra.',
    'Uma frase.',
    'O nome de alguém.',
  ],
  duda: {
    starts: [
      say('Duda', 'E o Rei Gosma disse: BLURP! E o herói disse:'),
      note('Ela olha para você.'),
    ] as readonly DialogueLine[],
    asks: say('Duda', 'E o herói disse...?'),
    answers: ['“Voltei.”', '“Desculpa a demora.”'],
    ends: [
      say('Duda', 'E AÍ TODO MUNDO FOI JANTAR! Fim!'),
      note('Agora a peça tem um final.'),
    ] as readonly DialogueLine[],
    chair: [
      note('Ainda sobra uma cadeira na frente. Com o seu nome, em giz.'),
    ] as readonly DialogueLine[],
  },
  claudio: [
    guide('Espera. Me dá o Cláudio aqui. Só um pouco. Só para ele ver a janela.'),
    note('O guia pega a pedra de volta e sai correndo na frente.'),
  ] as readonly DialogueLine[],
};

export const tableLines = {
  enters: [note('A mesa está posta para dois.')] as readonly DialogueLine[],
  bag: 'Só sobrou o bolo.',
  eats: [
    maelis('Você demorou.'),
    hero('Me perdi no caminho.'),
    maelis('Mentira. Você nunca admite que se perde.'),
    note('Ela prova um pedaço. O bolo tem meses, ou cem anos.'),
    maelis('Está queimado.'),
    hero('É casquinha crocante.'),
    note('Ela ri. Encosta a cabeça no seu ombro e fecha os olhos.'),
  ] as readonly DialogueLine[],
};

export const epilogueLine = { speaker: GOD, text: 'Acorde... Vésper.' };

/** Só mais um pouco. */
export const darkLines = {
  calls: [
    { name: 'Rainha Ysolde', text: '{nome}?' },
    { name: 'Nuri', text: '{nome}! Para onde você vai?' },
    { name: 'Nácar', text: '{nome}, está tudo bem?' },
    { name: 'Regente Hora', text: '{nome}, volta!' },
    { name: 'Naya', text: '{nome}. Eu ainda estou aqui. Olha para mim.' },
  ],
  guide: 'Tudo bem. Eu fico com você. Eu fal...',
  arrow: 'A setinha gira. Procura.',
  self: 'E aponta para você.',
  table: 'Em Aurora, a mesa está posta para dois.',
  candle: 'A vela queima até o fim.',
  nobody: 'Ninguém chega.',
};
/** Num jogo novo, depois do Rei Gosma. */
export const abandonedLine = (name: string) => `${name}. Ainda andando.`;

export const lastNotices = {
  arrow: { title: 'A setinha', text: 'Entre na passagem para onde ela aponta.' },
  shadow: {
    title: 'Você conhece todos',
    text: 'A resposta de cada golpe é a que você já aprendeu.',
  },
  belly: { title: 'Bate na luz!', text: 'Solte um por um. As paredes se fecham.' },
  equal: { title: 'Os dois', text: 'A mesma vida. Os mesmos golpes.' },
};

/** Os créditos, na ordem em que sobem. */
export const creditRoll: readonly { title: string; names: readonly string[] }[] = [
  { title: 'Crônicas de Aether', names: ['Uma história de Frosty'] },
  { title: 'História, direção e criação', names: ['Frosty'] },
  { title: 'Com', names: ['Anciã Maelis', 'O guia', 'Naya', 'Vésper', 'Carvão'] },
  {
    title: 'E quem abriu a porta',
    names: [
      'Rainha Ysolde',
      'Tico',
      'Nuri',
      'Velho Samir',
      'Capitã Marina',
      'Nácar',
      'Forjamestra Ígnea',
      'Menina de Beira',
      'Regente Hora',
      'Otto',
      'Jarl Brunna',
      'Téo',
      'Vírgula',
      'Dona Alva',
      'Dona Caveira',
      'Ema',
      'Morvan',
      '278',
    ],
  },
  { title: 'E Cláudio', names: ['Uma pedra'] },
  { title: 'Obrigado por jogar', names: ['Volte quando quiser. A porta nunca fica trancada.'] },
];
