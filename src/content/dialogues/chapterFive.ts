import type { DialogueLine } from '@/core/dialogue/types';
import { HERO } from './chapterOne';

const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const [NAYA, IVO, MERCHANT, MAELIS, VESPER] = [
  'Naya',
  'Mestre Ivo',
  'O Mercador',
  'Anciã Maelis',
  'Vésper',
];

export type Neighbor = 'bram' | 'ivo' | 'mercador';

export const auroraBurns = {
  arrive: [
    say(HERO, 'Não.'),
    say(HERO, 'Não, não, não.'),
    say(NAYA, 'Eu vou ver as crianças! Vai, {nome}! VAI!'),
  ],
  fountain: [say('', 'A água está quente. Tem gosto de cinza. As feridas não fecham.')],
};

/** Os três gritos. O jogo não avisa que não dá tempo. */
export const cries: Record<Neighbor, readonly string[]> = {
  bram: [
    'TEM ALGUÉM AÍ FORA?! A viga caiu na porta!',
    'Está pegando no teto! Rápido!',
    'O fogo não espera... rápido...',
  ],
  ivo: [
    'O portão é MEU! Podem vir!',
    'São muitos! Eu seguro! Eu seguro!',
    'Postura... não perde a postura, velho...',
  ],
  mercador: [
    'Ora, ora... alguém? Estou debaixo do telhado!',
    'Eu dou desconto! Eu dou TUDO! Alguém!',
    'Não consigo... respirar direito...',
  ],
};

/** O último grito, que para no meio. */
export const cutShort: Record<Neighbor, string> = {
  bram: 'Se acharem o meu filho, digam que eu...',
  ivo: 'Foi uma honra ensinar voc...',
  mercador: 'Na próxima vida eu não cobro naaa...',
};

export const rescued: Record<Neighbor, readonly DialogueLine[]> = {
  bram: [say('Bram', 'Você. Hum. Você voltou.'), say('Bram', 'Eu tiro os outros da rua. Vai!')],
  ivo: [
    say(IVO, 'Bela esquiva. Fui eu que ensinei.'),
    say(IVO, 'Levo quem puder andar para a casa da Maelis!'),
  ],
  mercador: [
    say(MERCHANT, 'Eu... não vou cobrar por esta. Nem você.'),
    say(MERCHANT, 'Tem gente gritando. Vai!'),
  ],
};

export const hungerLines = {
  comes: [say(HERO, 'Você.')],
  /** As luzes do peito gritam a cada golpe. */
  lights: [
    'Ai!',
    'Para!',
    'Está doendo!',
    'Quem é? Quem está aí?',
    'Mamãe?',
    'Não bate! Não bate!',
  ],
  guide: 'Sou eu! {nome}, sou eu!',
  guideHurts: ['Dói! {nome}, dói!', 'Sou eu... sou eu...', 'Por que você não para?'],
  mimic: ['Ele rolou.', 'Esse golpe é meu!'],
};

export const maelisLines = {
  lies: [
    say(HERO, 'Que nome era aquele?'),
    say(MAELIS, 'Do meu irmão.'),
    say(MAELIS, 'Ele morreu. Faz tempo.'),
  ],
  cake: [say(MAELIS, 'Quando chegar até ele... pergunte se ele lembra do bolo.')],
};

export const morning = {
  vesper: [
    say(VESPER, 'Aquele pedaço estava escondido há cem anos. Nem a Deusa sabia dele.'),
    say(VESPER, 'Alguém contou.'),
  ],
  shoe: [say(NAYA, 'Achei! Estava debaixo do balde. Pronto. Agora o outro pé.')],
  leave: [
    say(VESPER, 'O que você tem na mão não fura aquela coisa. Ninguém fura com isso.'),
    say(VESPER, 'Em Brasaforte tem uma forjamestra que já armou gente como nós. Procure a Ígnea.'),
    say(NAYA, 'Brasaforte! Está no meu mapa. É só subir a montanha.'),
  ],
};

/** Depois daquela noite. */
export const ashTalks: Record<string, readonly (readonly string[])[]> = {
  bram: [
    [
      'Cinza eu conheço. Cinza a gente varre.',
      'O Téo faria doze anos este mês. Continuo fazendo a espada dele. Hum. Fogo nenhum me tira da bigorna.',
    ],
    ['Traga ferro bom, se achar. Vai ter muita dobradiça para fazer.'],
  ],
  ivo: [
    [
      'Perdi o telhado do dojo. Agora a turma treina vendo as estrelas. Didático.',
      'Você chegou a tempo, {nome}. Lembre disso nas noites em que só lembrar do resto.',
    ],
    ['Postura!'],
  ],
  mercador: [
    [
      'Queimou tudo. Engraçado. Foi a primeira noite em que eu dormi bem.',
      'Leve o que precisar. Um dia eu explico a conta.',
    ],
    ['Hoje é de graça. Não se acostume.'],
  ],
  maelis: [
    ['Você comeu? Não comeu. Senta. A minha mão treme, mas a sopa não sabe disso.'],
    ['A porta continua destrancada, {nome}. Mesmo sem porta.'],
  ],
  aprendiz: [
    [
      'O mestre Bram dizia que eu batia o martelo que nem quem pede desculpa.',
      'Eu vou manter o fogo aceso. É a única coisa que eu sei fazer por ele.',
    ],
    ['Não mexe na espada pequena, tá? Eu ainda não consegui.'],
  ],
};

export const relics = {
  sword: ['Uma espada pequena, do tamanho de uma criança. Na lâmina, um nome: “Téo”.'],
  whistle: ['O apito do Mestre Ivo, pendurado no portão.', 'Você quase escuta: “Postura!”'],
  note: ['A barraca está aberta e sem ninguém. Tem um bilhete: “Leve. Eu já devia isso.”'],
};

/** Lições que voltam na cabeça, se Ivo se foi. */
export const ivoEchoes = [
  'Não olhe a espada. Olhe o ombro.',
  'Quem corre primeiro, cansa primeiro.',
  'Rolar não é fugir. É escolher onde estar.',
  'Respira. Depois bate.',
];

export const ashLabels = {
  fountain: 'Beber da fonte',
  heap: 'Levantar o telhado',
  sword: 'Olhar a espada pequena',
  whistle: 'Olhar o apito',
  note: 'Ler o bilhete',
  leave: 'Partir para Brasaforte',
};

/** Duda, ao lado do palco queimado. */
export const dudaInAshes: readonly (readonly string[])[] = [
  ['A parte dois tem um dragão. Eu ia fazer um de verdade, mas agora ninguém gosta de fogo.'],
  ['Então o dragão cospe água. Pronto.'],
];
