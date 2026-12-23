import type { DialogueLine } from '@/core/dialogue/types';
import { HERO } from './chapterOne';

const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const [NAYA, MARINA, SARDINHA, ANZOL, BOLHA, NACAR] = [
  'Naya',
  'Capitã Marina',
  'Dona Sardinha',
  'Velho Anzol',
  'Bolha',
  'Nácar',
];

/** A viagem: dois mapas em cima do mesmo caixote. */
export const voyage = {
  sail: [
    say(NAYA, 'Olha. Este é o mapa velho. E este é o meu.'),
    say(HERO, 'O seu tem um peixe no lugar de uma montanha.'),
    say(NAYA, 'A montanha estava feia. O peixe ficou melhor.'),
    say(NAYA, 'Mapa certinho demais é mapa de quem não foi lá.'),
    say(HERO, 'E se a gente se perder?'),
    say(NAYA, 'Se a gente se perder, eu te acho. Eu sempre volto, viu?'),
  ],
  storm: [
    say(NAYA, 'Engraçado. O mapa velho tem uma caveirinha bem aqui. O que será que quer d...'),
  ],
  follow: { title: 'Alcance a mão dela', text: 'Nade para baixo!' },
  almost: say(HERO, 'Só mais um pouco...'),
};

/** Na areia. O herói prefere achar que sonhou. */
export const ashore = [
  say('', 'Areia na boca. Um pedaço de barco. Nenhuma Naya.'),
  say(HERO, 'Tinha uma mão. Branca.'),
  say(HERO, '...Não. Eu bati a cabeça. Foi sonho.'),
];

/** Ela volta. Nada aqui comenta o que está diferente. */
export const nayaReturns = {
  calls: [say(NAYA, '{nome}! Você está vivendo! Quer dizer, vivo! Quer dizer... que bom te ver!')],
  after: [
    say(HERO, 'Eu achei que você...'),
    say(NAYA, 'Eu falei. Eu sempre volto.'),
    say(NAYA, 'Um pescador me puxou na rede. Ele achou que eu fosse um peixe de chapéu!'),
    say(NAYA, 'Perdi os mapas todos. Então fiz outros. Toma, este é seu.'),
  ],
  jokes: [
    'Sabe por que o mar é salgado? Porque ninguém pediu sobremesa!',
    'Vendi um mapa para um peixe. Ele disse que estava perdido. Eu disse: nada a ver.',
    'O caranguejo é o único que anda de lado e chega na hora.',
    'Aquela medusa olhou para mim. Fiquei toda boba. Quer dizer, mole.',
  ],
  cheers: ['Atrás de você!', 'Boa, {nome}!', 'Deixa esse comigo!', 'Eu estou aqui, viu?'],
};

/** O jantar no convés, depois que a deusa riu. */
export const supper = {
  invite: [
    say(MARINA, 'Você fez MARESIA rir primeiro? Quarenta anos eu tento! QUARENTA!'),
    say(MARINA, 'Jantar no convés! Todo mundo! Quem fez uma deusa rir come primeiro!'),
  ],
  serve: [
    say(SARDINHA, 'Peixe para todos! Eu já provei. Provei todos. Estão provados.'),
    say(ANZOL, 'Uma vez pesquei um deste tamanho. Era do tamanho do barco. Eu não tinha barco.'),
  ],
  laugh: [
    say(NAYA, 'Sabe por que o mar é salgado? Porque ninguém pediu sobremesa!'),
    say(BOLHA, 'Eu ri tanto que saí pelo ladrão!'),
  ],
  home: [
    say(NAYA, 'Conta de Aurora de novo, {nome}. Eu gosto quando você conta.'),
    say(HERO, 'Tem uma praça. Tem um padeiro que queima tudo. Tem uma fonte.'),
  ],
  asks: say(NAYA, 'E aquela luz na fonte? Fica sempre ali? Sem ninguém vigiando?'),
  answers: [
    'Fica. Lá todo mundo confia em todo mundo.',
    'Fica. É a luz de casa.',
    'Fica. Um dia eu te levo para ver.',
  ],
  replies: [
    say(NAYA, 'Todo mundo. Que lugar bom.'),
    say(NAYA, 'De casa. Que bonito.'),
    say(NAYA, 'Leva? Então está prometido.'),
  ],
  after: [
    say(
      MARINA,
      'Agora, o assunto sério. Tem alguma coisa no fundo, bebendo as marés. E tem mais de uma cabeça.',
    ),
    say(
      MARINA,
      'A Vila de Coral guarda os caminhos velhos do mar aberto. É só seguir as boias, ao sul.',
    ),
    say(NAYA, 'Eu vou junto. Já desenhei o caminho.'),
  ],
};

/** Marina entrega o barco, e a luta. */
export const hydraReady = [
  say(
    MARINA,
    'O caminho velho da menina do Farol! Então é ali que a água some. Um buraco no fundo.',
  ),
  say(MARINA, 'Meu barco leva vocês até a beira. Daí para baixo, nem eu enjoo: eu fujo.'),
];

export const hydraLines = {
  arrive: [
    say(NAYA, 'O mar inteiro entra por ali. Está ouvindo? Tem alguém bebendo.'),
    say(HERO, 'Fica atrás de mim.'),
    say(NAYA, 'Eu fico do lado.'),
  ],
  clams: [say(NAYA, 'As conchas! Faz ela cair DENTRO da concha!')],
  third: [say(NAYA, 'Tem outra! {nome}, tem MAIS UMA!')],
  saved: [
    say(NAYA, 'Peguei você. Respira. Respira!'),
    say(HERO, '...Você voltou.'),
    say(NAYA, 'Eu sempre volto.'),
  ],
};

/** Noite na praia. */
export const shoreLines = {
  map: [say(HERO, 'Ela dormiu. O mapa novo ficou aberto.')],
  mark: [say(HERO, 'Para que esse X?'), say(NAYA, 'Para não esquecer onde fica a sua casa.')],
  red: [say(HERO, 'Aquele lado... é Aurora.')],
};

/** Nácar devolve a pergunta. */
export const nacarAsks = {
  question: [say(NACAR, 'E você? Você está bem?')],
  naya: [say(NAYA, 'Que triste. Vamos?')],
  sister: say(
    NACAR,
    'Minha irmã foi ao Farol e ainda não voltou. Quando ela chegar, você vem conhecer?',
  ),
  thanks: [
    say(
      NACAR,
      'Toma. É o caminho velho, que ela desenhou. Passa pelo fundo, onde a correnteza dorme.',
    ),
    say(NACAR, 'E olha ali na praça. Está nascendo uma casinha. Ninguém plantou.'),
  ],
};
