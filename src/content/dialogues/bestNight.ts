import type { DialogueLine } from '@/core/dialogue/types';
import { GUIDE, HERO } from './chapterOne';

const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const [RUNO, OLMA, TICO, YSOLDE] = ['Runo', 'Vovó Olma', 'Tico', 'Rainha Ysolde'];

/** O placar em que ele para para sempre. */
export const LAST_SCORE = { guide: 340, hero: 338 };

/** Raizalta dá uma festa sem motivo, só porque o chão parou de tremer. */
export const bestNight = {
  arrival: [
    say(GUIDE, 'Olha isso! Uma festa! É para quem?'),
    say(YSOLDE, 'Para ninguém. O chão parou de tremer. Achamos que já era motivo.'),
    say(GUIDE, 'É o melhor motivo que eu já ouvi.'),
  ],
  runo: [
    say(RUNO, 'Senhoras, senhores e tocos! Hoje a casa está cheia!'),
    say('', 'Runo faz o Titereiro com quatro braços. Dois são de pano, e um acabou de cair.'),
    say(GUIDE, 'Melhor que o original! O original tinha todos os braços!'),
  ],
  olmaAsks: say(OLMA, 'Vem dançar com uma velha, {nome}? Eu prometo ir devagar.'),
  olmaAnswers: ['Bora!', 'Melhor só olhar.'],
  olmaWins: [
    say('', 'Vovó Olma não foi devagar. Ela ganhou de você, do guia e de dois guardas.'),
    say(GUIDE, 'Ela trapaceou. Tem que ter trapaceado.'),
    say(OLMA, 'Eu tenho noventa e três anos, filhote. Trapaça é ter chegado até aqui.'),
  ],
  olmaLater: [say(OLMA, 'Então fica olhando. É assim que se aprende.')],
  tico: [
    say(TICO, 'Eu falei que ela piscava! Eu FALEI! Agora todo mundo acredita em mim!'),
    say(TICO, 'Só que hoje ela não pisca. Está dormindo de verdade.'),
  ],
  ticoAsks: say(TICO, 'Você volta outro dia, para ver ela piscar comigo?'),
  ticoYes: [say(TICO, 'Combinado! Eu fico deitado aqui guardando o lugar!')],
  ticoNo: [say(TICO, 'Tudo bem. Se der, eu vou estar aqui.')],
  ysolde: [
    say(YSOLDE, 'Escute. Não se ouve nada embaixo de nós. Faz anos que eu não ouvia esse nada.'),
  ],
  score: [
    say(GUIDE, 'Trezentos e quarenta a trezentos e trinta e oito. Eu estou ganhando. Por DOIS.'),
    say(HERO, 'Você contou a dança como ponto?'),
    say(GUIDE, 'Contei a dança, o bolo e uma vez que você tropeçou.'),
    say(GUIDE, 'Quando isso acabar, a gente podia morar em Aurora.'),
    say(HERO, 'A gente?'),
    say(GUIDE, 'Eu fico com o telhado. Já escolhi o lugar do Cláudio.'),
  ],
  woodAsks: say(GUIDE, 'Vou buscar lenha. Vem comigo?'),
  woodAnswers: ['Vou junto.', 'Vai indo, já vou.'],
};

/** O Devorador leva o guia. */
export const taken = {
  stands: [say(GUIDE, 'Ei! Aqui! Olha para mim!'), say(GUIDE, '{nome}, corre. Eu te alcanço.')],
  stone: [say('', 'No chão ficou uma pedra sem graça nenhuma.')],
};

/** A festa continua, porque ninguém viu. */
export const stillDancing = {
  tico: say(TICO, 'Cadê o seu amigo?'),
  /** Três respostas que se apagam e ficam vazias. */
  answers: ['Ele já volta.', 'Levaram ele.', 'Eu deixei ele ir.'],
  others: [say('', 'A música está alta. Ninguém viu nada.')],
  olma: [say(OLMA, 'Voltou! E o seu amigo? Fala para ele que eu dou revanche!')],
  dawn: 'De madrugada, a setinha acende por um segundo.',
  voice: [say('???', '{nome}? Está escuro aqui.')],
  /** O que o herói responde, e a pedra esquenta na mão dele. */
  answer: [say(HERO, 'Eu já vou.')],
  /** Ysolde, na manhã seguinte. */
  morning: [
    say(YSOLDE, 'Procuramos o seu amigo até o sol nascer. A guarda inteira. Eu também.'),
    say(YSOLDE, 'Ele me perguntou, no primeiro dia. Grande, escuro, com luzes no peito.'),
    say(YSOLDE, 'Eu devia ter entendido que ele já tinha visto. Me perdoe, {nome}.'),
  ],
};
