import type { DialogueLine } from '@/core/dialogue/types';
import { HERO } from './chapterOne';

const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const [BRUNNA, TEO, IVO, NAYA, REFLEX, BRAM] = [
  'Jarl Brunna',
  'Téo',
  'Mestre Ivo',
  'Naya',
  'Reflexo',
  'Bram',
];

export const iceLabels = {
  travel: 'Seguir na balsa até Cristalys',
  leave: 'Voltar para Horavã',
  statue: 'Olhar a estátua',
  hatch: 'Descer pelo gelo',
  lake: 'Pisar no lago',
  whistle: 'Soprar o apito do Ivo',
  naya: 'Atravessar a porta',
  map: 'Desenhar com a Naya',
};

export const brunnaTalks = {
  locks: [
    say(
      BRUNNA,
      'Há cem anos abrimos esta porta para essa luz. Minha avó era a melhor amiga dele. Ficou na frente, pedindo que ele parasse.',
    ),
    say(BRUNNA, 'Ela ainda está lá. De braços abertos. Vá olhar.'),
  ],
  looked: [
    say(HERO, 'Eu não vim pela luz. Tem gente presa debaixo do seu gelo.'),
    say('', 'Você mostra o mapa. O peixinho. A letra tremida.'),
    say(BRUNNA, '...'),
    say(BRUNNA, 'Entre. Se for mentira, a porta fecha com você do lado de dentro.'),
  ],
  hatch: [
    say(
      BRUNNA,
      'O alçapão fica a leste. Ninguém desce ali há anos. Alguma coisa responde quando batem.',
    ),
  ],
  freed: [
    say(BRUNNA, 'Você trouxe gente viva lá de baixo.'),
    say(BRUNNA, 'Tem um lago a oeste. Ele congelou naquela noite, e guardou quem passou por cima.'),
    say(BRUNNA, 'Se quer saber quem você é, pergunte a ele. Eu não tenho coragem.'),
  ],
  told: [
    say(
      BRUNNA,
      'Eu devia te odiar. Hoje de manhã pus uma flor na frente dela. Uma por mim. Uma por você.',
    ),
  ],
};

/** É uma estátua de gelo. Não é estátua. */
export const statueLines = [
  say('', 'Uma mulher de gelo, de braços abertos, no meio do caminho.'),
  say(
    '',
    'Tem neve nos cílios. A respiração dela embaça o gelo por dentro, uma vez a cada muito tempo.',
  ),
];

export const teoLines = {
  /** O elmo racha, e ele fala um pouco mais. */
  cracks: ['...', 'Ninguém...', 'Ninguém... passa.', 'Ninguém... passa. Ordem... do Mestre.'],
  rises: 'Ele se levanta. Mesmo sem vida nenhuma, ele se levanta.',
  asks: say(TEO, 'Eu segurei a porta, Mestre?'),
  answers: say(IVO, 'Segurou, filho. Acabou o turno.'),
  enters: [say(IVO, 'Postura, soldado.')],
  /** Quando só o apito sobrou. */
  whistled: [
    say('', 'Dois sopros curtos e um comprido. O sinal de fim de treino.'),
    say('', 'A armadura abaixa a espada. Dentro dela, tem um menino.'),
  ],
  alone: say(HERO, 'Segurou. Acabou o turno.'),
  /** Com o Bram vivo, na forja. */
  forge: [
    say(BRAM, 'Está pequena, essa espada. Eu fiz do tamanho que você tinha.'),
    say(TEO, 'Pai. Eu cresci só um pouco.'),
    say(BRAM, 'Hum. Então eu conserto. Eu conserto quantas vezes precisar.'),
  ],
  orphan: [
    say('', 'Você entrega a espada pequena. Tem o nome dele na lâmina.'),
    say(TEO, 'Foi o meu pai que fez. Cadê ele?'),
    say('', 'Você se senta do lado dele. Demora um pouco para achar por onde começar.'),
  ],
};

export const foundNaya = [
  say(NAYA, 'Você demorou.'),
  say(HERO, 'Ela tinha a sua voz.'),
  say(NAYA, 'Quanto tempo?'),
  say(HERO, 'Desde o barco.'),
  say(NAYA, 'E você não percebeu.'),
];
export const nayaQuiet = [say(NAYA, '...'), say(NAYA, 'Está muito claro aqui fora.')];

export const reflexLines = {
  enters: [say('', 'No gelo, o seu reflexo não te imita. Ele espera.')],
  habit: 'Ele já sabia para onde você ia rolar.',
  flips: [say('', 'O mundo vira. Agora quem está dentro do espelho é você.')],
  stops: [say(REFLEX, 'Chega de copiar. Você não aprendeu estes. Eu já sabia.')],
  truth: [say(REFLEX, 'Você já sabia. Fala.'), say(HERO, '...Eu sou o Viajante.')],
  /** Quase todas de uma vez. */
  memories: [
    'Uma padaria. Cheiro de bolo queimado.',
    'Chuva em Âmbarra. Um chá pela metade.',
    'Uma menina, na porta: “Volta logo”.',
    'A primeira Jarl, de braços abertos. E a luz saindo da sua mão.',
  ],
  after: [say(HERO, 'Eu matei a minha amiga.'), say(HERO, 'E depois o Devorador me matou.')],
  hook: [
    say(REFLEX, 'Se foi ele que matou você...'),
    say(REFLEX, '...por que é ele que tem medo?'),
  ],
  prize: {
    title: 'O Reflexo',
    text: '{Aperte [mirror]|Toque no espelho}: ele luta do seu lado por alguns segundos.',
  },
};

/** Um mapa a dois. */
export const sharedMap = {
  offers: [say('', 'Naquela noite, Naya empurra uma folha em branco até você.')],
  asks: [say(NAYA, 'Eu desenho o que você viu sem mim. Você me conta. Mas não hoje.')],
  promise: say(NAYA, 'Outro dia. Você vem?'),
  answers: ['Eu volto.', 'Não sei se dá.'],
  /** Quando o jogador volta. A primeira piada desde o gelo. */
  draws: [
    say(
      '',
      'Você conta. Ela desenha: um barco virado, uma cidade pendurada, um cachorro que ela ainda não sabe desenhar.',
    ),
    say(NAYA, 'E esta aqui é Maravilhéu.'),
    say(HERO, 'Maravéu.'),
    say(NAYA, 'Foi o que eu disse. Maravilhéu.'),
  ],
};

export const iceTalks: Record<string, readonly (readonly string[])[]> = {
  neva: [
    ['Aqui o fogo é azul. Não esquenta, mas faz companhia.'],
    [
      'A primeira Jarl contava piada ruim. O amigo dela ria de todas. Era assim que a gente sabia que era amigo.',
    ],
  ],
  floco: [
    ['Eu encostei a língua no portão. Não faz isso.'],
    ['De noite o lago tem mais gente do que de dia.'],
  ],
  geada: [
    ['Alguém bate embaixo do gelo. Três batidas, todo dia, na mesma hora. Eu bato três de volta.'],
  ],
};
