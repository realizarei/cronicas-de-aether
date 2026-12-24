import type { DialogueLine } from '@/core/dialogue/types';
import { HERO } from './chapterOne';

/** Capítulo 17, Lúmen. O roteiro é o de docs/historia.md. */
const hero = (text: string): DialogueLine => ({ speaker: HERO, text });
const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const note = (text: string): DialogueLine => ({ speaker: '', text });

const GODDESS = 'Deusa';
const SERAPH = 'Serafim';
const SOUL = '278';

export const lumenLabels = {
  door: 'Perguntar pela porta fechada',
  sneak: 'Entrar escondido, pelos fundos',
  bed: 'Olhar a cama',
  vesper: 'Olhar a cama riscada',
  gift: 'Deixar alguma coisa',
  first: 'Ver a primeira cama',
  goddess: 'Falar com ela',
  visit: 'Ajudar a escolher um nome',
};

export const cityLines: readonly DialogueLine[] = [
  note('Lúmen é branca, perfeita e silenciosa. Nada ali tem sombra. Só você.'),
  note('Recebem você com flores e o mesmo sorriso, em todos os rostos.'),
  note('Ninguém pergunta por que você veio com sangue na roupa.'),
];
const NOTHING = 'Nada que precise da sua atenção.';
export const smiles: readonly (readonly DialogueLine[])[] = [
  [
    say('Morador de Lúmen', 'Bem-vindo! Que dia lindo! Todos os dias são!'),
    say(
      'Morador de Lúmen',
      'Só não vá até a casa lá do alto, à direita! Ela não abre! Não tem nada lá!',
    ),
  ],
  [say('Morador de Lúmen', 'Aceite uma flor! Ela não murcha! Nada aqui murcha!')],
  [say('Morador de Lúmen', 'Descanse! Aqui ninguém se lembra de nada ruim!')],
];
export const doorLines: readonly DialogueLine[] = [
  note('Toda porta se abre para você. Menos esta.'),
  hero('O que tem aqui?'),
  say('Morador de Lúmen', NOTHING),
  hero('E você, sabe?'),
  say('Morador de Lúmen', NOTHING),
  note('A mesma frase. O mesmo tom. O mesmo sorriso.'),
  note('Atrás da casa há uma janelinha baixa, sem tranca.'),
];
export const lumenNaya = [
  say('Naya', 'Eu não gosto de lugar sem poeira. Alguém varreu alguma coisa daqui.'),
  say('Naya', 'E aquela casa no alto, à direita, é a única de porta fechada. Reparou?'),
] as readonly DialogueLine[];

export const bedLines = {
  arrives: [note('Embaixo da cidade branca, um corredor de camas.')] as readonly DialogueLine[],
  /** Uma cama vazia de cada vez: o número e o que voltou. */
  empties: [
    [
      note('Uma cama vazia. Número 312.'),
      note('Ao lado, uma caixinha vazia. Ainda sem nada dentro.'),
    ],
    [note('Cama 311. Vazia. Na caixinha, um chapéu.')],
    [note('Cama 298. Vazia. Na caixinha, meia espada.')],
    [note('Cama 264. Vazia. Na caixinha, um sapato pequeno.')],
  ] as readonly (readonly DialogueLine[])[],
  sleeper: [note('Uma alma branca dorme. Ainda não é ninguém.')] as readonly DialogueLine[],
  vesper: [
    note('Alguém riscou o número desta cama e escreveu um nome à mão, torto:'),
    note('Vésper.'),
    note('A caixinha está vazia. Ela não voltou.'),
  ] as readonly DialogueLine[],
  gifts: note('Você pode deixar alguma coisa.'),
  options: ['Uma flor de Ossália', 'Uma conta de vidro de Vitrália', 'Nada'],
  left: [note('Você fecha a tampa devagar, como quem não quer acordar ninguém.')],
  nothing: [note('Você deixa a tampa aberta.')],
  first: [
    note('A primeira cama. Não tem número. Não tem caixinha.'),
    note('Tem marcas de unha na madeira. E uma etiqueta:'),
    note('“Achado.”'),
  ] as readonly DialogueLine[],
};

export const soulLines = {
  wakes: [
    note('Uma das almas acorda e puxa a sua manga.'),
    say(SOUL, 'Você tem nome? Como se escolhe?'),
    say(SOUL, 'Agora não posso, estão me chamando. Você volta para me ajudar?'),
  ] as readonly DialogueLine[],
  asks: say(SOUL, 'Volta?'),
  yes: [say(SOUL, 'Vou pensar em uns bem compridos, então.')] as readonly DialogueLine[],
  no: [say(SOUL, 'Tudo bem. Eu posso ser 278 mais um pouco.')] as readonly DialogueLine[],
  /** Quando o herói volta para ajudar. */
  visit: [
    say(SOUL, 'Você voltou! Olha: Raimunda. Não. Estrelinha. Não. Pão. Pão é nome?'),
    note('Ela experimenta nomes como quem prova roupa.'),
  ] as readonly DialogueLine[],
  suggests: note('Que nome você sugere?'),
  names: ['Aurora', 'Lume', 'Clara'],
  /** Ela aceita, pensa melhor e troca uma letra. */
  changed: ['Aurona', 'Luma', 'Claro'],
  takes: (given: string, own: string): readonly DialogueLine[] => [
    say(SOUL, `${given}. ${given}... É bom.`),
    say(SOUL, `Mas eu vou trocar uma letra. ${own}.`),
    say(own, 'Agora é meu.'),
  ],
};

export const goddessLines = {
  sits: [
    note('Ela está sentada na última cama, no escuro.'),
    note('Não parece uma deusa. Parece alguém que não dorme.'),
    hero('Trezentos e doze.'),
    say(GODDESS, 'Você contou.'),
    hero('Você sabe o nome de algum?'),
    note('Ela abre a boca. Fecha.'),
    say(GODDESS, 'Eu parti a Estrela. Ela era minha mãe.'),
    say(GODDESS, 'Eu queria uma luz só minha. E fiquei com vergonha de contar.'),
    hero('O que quer dizer “achado”?'),
    say(GODDESS, 'Que você eu não fiz.'),
  ] as readonly DialogueLine[],
  seraph: [
    note('A luz do corredor acende inteira, de uma vez.'),
    say(SERAPH, 'Aqui está você! Fora da cama! Que susto bom!'),
    note('Ele ainda sorri.'),
  ] as readonly DialogueLine[],
};

export const seraphLines = {
  enters: [
    say(SERAPH, 'Você sofre porque lembra. Eu vou ajudar.'),
    say('Naya', 'Eu não enxergo nada! Está tudo branco! Olha a SUA sombra!'),
  ] as readonly DialogueLine[],
  turn: [
    say(SERAPH, 'Pronto. Vamos começar pelo que pesa mais.'),
    note('Cada golpe dele apaga uma coisa sua.'),
  ] as readonly DialogueLine[],
  /** O que some, na ordem. */
  losses: [
    'O reflexo. Que reflexo?',
    'O relógio. Para que servia?',
    'A pena, o golpe do sol... você sabia segurar uma arma?',
    'Voar? Você nunca voou.',
    'O mapa. O que o guia deixou. O que a forja deixou.',
    'As luzes. A roupa. O nome.',
  ],
  empty: [
    say(SERAPH, 'Viu? Já não dói. Como você se chama?'),
    note('Você abre a boca. Não vem nada.'),
    note('Muito longe, alguém grita um nome.'),
  ] as readonly DialogueLine[],
  /** A última a chamar é sempre ela. */
  naya: 'Eu não te esqueci naquela prisão. Não ouse esquecer agora, {nome}!',
  falls: [
    say(SERAPH, 'Mas... eu só estava ajudando.'),
    note('O sorriso fica no chão. Ele, não.'),
    note('As almas brancas abrem os olhos. Todas.'),
    hero('Vocês podem escolher.'),
    say(SOUL, 'Qualquer coisa?'),
    hero('Qualquer coisa. Até ficar.'),
  ] as readonly DialogueLine[],
  points: [
    note('A Deusa aponta para o céu. Sobre Aurora há uma porta enorme.'),
    say(GODDESS, 'Você caiu de lá. Eu te achei chorando.'),
    say(GODDESS, 'O resto eu não consigo contar. Você vai ter que abrir.'),
    note('Lá fora, as estrelas se apagam.'),
    note('A setinha acende. Dessa vez, não apaga mais.'),
    note('Ela aponta para a porta.'),
  ] as readonly DialogueLine[],
};

/** Quem chama o herói de volta. A Naya fica para o fim. */
export const callers: readonly { id: string; name: string; text: string }[] = [
  { id: 'duda', name: 'Duda', text: '{nome}! A PEÇA AINDA NÃO ACABOU!' },
  { id: 'tico', name: 'Tico', text: '{nome}! Ela piscou de novo! Vem ver!' },
  { id: 'samir', name: 'Velho Samir', text: '{nome}, o chá!' },
  { id: 'nacar', name: 'Nácar', text: '{nome}! Está tudo bem? Responde a verdade!' },
  { id: 'hora', name: 'Regente Hora', text: '{nome}! Eu fiz nove! Volta!' },
  { id: 'ysolde', name: 'Rainha Ysolde', text: '{nome}. A floresta sabe quem você é.' },
  { id: 'nuri', name: 'Nuri', text: '{nome}! Está chovendo, {nome}!' },
  { id: 'marina', name: 'Capitã Marina', text: '{nome}! Levanta, marujo!' },
];

export const lumenNotices = {
  shadow: { title: 'Olhe a sua sombra', text: 'Ela se estica para onde o golpe vai cair.' },
  taken: 'Apagado',
  called: 'De volta',
};
