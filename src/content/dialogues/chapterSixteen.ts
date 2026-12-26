import type { DialogueLine } from '@/core/dialogue/types';
import { HERO } from './chapterOne';

/** Capítulo 16, Oca. O roteiro é o de docs/historia.md. Quase não tem fala. */
const hero = (text: string): DialogueLine => ({ speaker: HERO, text });
const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const note = (text: string): DialogueLine => ({ speaker: '', text });

export const ocaLabels = {
  girl: 'Olhar o que ela escreve',
  table: 'Olhar a mesa',
  kite: 'Olhar a pipa',
  square: 'Ir até a praça',
  wall: 'Olhar a parede',
  sit: 'Sentar',
};

export const ocaLines = {
  arrives: [
    note('Não há música. Não há cor.'),
    note('Os seus passos não fazem som.'),
    note('O mapa da Naya só diz “Oca”, com a letra dela.'),
    note('Carvão late. O latido também não sai.'),
  ] as readonly DialogueLine[],
  table: [note('A mesa está posta. A sopa ainda está cheia. Não está quente, nem fria.')],
  kite: [note('Uma pipa continua no ar, parada. Ninguém segura a linha.')],
  girl: [
    note('Uma menina varre a rua. A vassoura não faz barulho.'),
    note('Ela para. Escreve no pó, com o dedo:'),
    note('“Eles voltam?”'),
    note('Você pega a pena de Páginara.'),
  ] as readonly DialogueLine[],
  /** O jogador escreve a resposta. */
  asks: '“Eles voltam?”',
  reads: [note('Ela lê devagar. Depois varre em volta das letras, para não apagar.')],
  again: [note('Ela varre em volta do que você escreveu.')],
  naya: [note('Naya abre a boca. Desiste. Aponta a praça.')],
};

export const restLines = {
  /** Antes de o som sumir de vez. */
  starts: [
    note('Na praça, formas cinzentas repetem o último gesto de cada um.'),
    note('Uma acena. Uma varre. Uma levanta uma criança que não está mais ali.'),
  ] as readonly DialogueLine[],
  joins: [
    note('As formas se viram para você. Todas ao mesmo tempo.'),
    note('Elas se juntam. E abrem os braços.'),
  ] as readonly DialogueLine[],
  /** Quando bater já não adianta. */
  stops: [note('Cada golpe seu levou uma cor sua. Ele não está com raiva.')],
  sits: [note('Você se senta.'), note('O Resto se senta ao lado.')] as readonly DialogueLine[],
  wind: 'Primeiro, o vento.',
  broom: 'Depois, a vassoura.',
};

export const wallLines: readonly DialogueLine[] = [
  note('Alguém riscou uma parede inteira com a mesma frase.'),
  note('Centenas de vezes. Cada vez mais torta.'),
  note('“Só mais um pouco.”'),
];
/** A página de Páginara, a parede e a frase que o herói escreveu. */
export const letterLines = {
  shows: [
    say('Naya', 'Eu guardei isto. De Páginara. Eu devia ter mostrado antes.'),
    note('Ela põe a página ao lado da parede. E ao lado da frase que você escreveu.'),
  ] as readonly DialogueLine[],
  same: [
    note('As três letras são iguais.'),
    say('Naya', 'Ele roubou o seu corpo. Então roubou a letra também. Certo?'),
    hero('...Certo.'),
    note('Nenhum dos dois acredita direito.'),
  ] as readonly DialogueLine[],
  asks: note('Ela sabia desde Páginara.'),
  answers: ['“Por que você não me contou?”', '“Obrigado por contar.”', 'Ficar em silêncio'],
  replies: [
    [say('Naya', 'Porque eu fiquei com medo. De você. Por você. Os dois, misturado.')],
    [say('Naya', 'Não agradece. Eu demorei. Eu demorei muito.')],
    [say('Naya', 'Fala alguma coisa. Um “oi, Naya, que mapa torto”. Qualquer coisa.')],
  ],
  because: [
    say('Naya', 'Eu passei um tempão naquela prisão e ninguém percebeu que não era eu aqui fora.'),
    say('Naya', 'Eu não ia perder você por causa de um papel.'),
  ],
};

export const ocaNotices = {
  echoes: { title: 'O último gesto', text: 'Não encoste. Olhe para onde cada um vai.' },
  prize: { title: 'Passo sem som', text: 'Os inimigos demoram mais a perceber você.' },
};
