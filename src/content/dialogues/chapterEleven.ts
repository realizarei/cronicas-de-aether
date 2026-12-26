import type { DialogueLine } from '@/core/dialogue/types';
import type { PuzzleId } from '../maps/paginara';
import { HERO } from './chapterOne';

/** Capítulo 11, Páginara. O roteiro é o de docs/historia.md. */
const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const hero = (text: string): DialogueLine => say(HERO, text);
const virgula = (text: string): DialogueLine => say('Vírgula', text);
const naya = (text: string): DialogueLine => say('Naya', text);
const vesper = (text: string): DialogueLine => say('Vésper', text);
const note = (text: string): DialogueLine => say('', text);

export const paginaraLabels = {
  virgula: 'Falar com Vírgula',
  write: 'Escrever',
  book: 'Ler o livro',
  mend: 'Escrever o que falta',
};

export const arrivalLines: readonly DialogueLine[] = [
  note('Prateleiras até onde a vista acaba. Velas. E as sombras no chão são feitas de letras.'),
  naya('{nome}... olha pro chão. Isso não é sombra. É texto.'),
];

/** Antes de a pena pedir a frase. */
export const virgulaLines: readonly DialogueLine[] = [
  virgula('Psiu. Aqui tudo o que se escreve acontece. Falar alto também não ajuda.'),
  virgula('Você chegou sem poder nenhum. Ótimo. Quem chega cheio escreve demais.'),
  virgula('Toma a pena. Uma regra só: ela só funciona se for verdade.'),
  virgula('Antes de escrever no mundo, escreva sobre você. Uma frase, com as suas palavras.'),
];

export const sentenceTaken: readonly DialogueLine[] = [
  virgula('Guardada. Ninguém apaga essa. Vai ficar comigo até o fim.'),
  virgula('Agora vá: ponte, porta, chuva. E cuidado com os recortados. Papel também corta.'),
];

export const virgulaTalks = {
  working: [virgula('Olhe antes de escrever. A verdade quase sempre deixa um vestígio.')],
  done: [virgula('Passando a última estante fica Rascunho. Seja gentil: eles são sensíveis.')],
  after: [virgula('A sua frase continua guardada. Não, não vou ler em voz alta.')],
};

export const nayaTalks = {
  library: [
    'Uma biblioteca! Cheia de livro! Quer dizer, óbvio. Se cair uma estante, a gente vira nota de rodapé.',
  ],
  rascunho: ['Gostei daqui. Todo mundo está perdido, e ninguém finge que não.'],
};

export const liesLine = 'A pena não escreve mentira.';

export interface Puzzle {
  /** O que se vê antes de escrever. */
  clue: string;
  options: readonly string[];
  answer: number;
  done: string;
}

export const puzzles: Record<PuzzleId, Puzzle> = {
  bridge: {
    clue: 'Um rio de tinta. Nas duas margens sobraram dois tocos de madeira, serrados.',
    options: [
      'Uma ponte de ouro cobre o rio.',
      'Já houve uma ponte aqui.',
      'Eu atravessei voando.',
    ],
    answer: 1,
    done: 'As letras sobem da tinta, uma ao lado da outra, e viram tábuas.',
  },
  door: {
    clue: 'Uma parede lisa. Mas a chama da vela se deita na direção dela, e há uma maçaneta mal pintada.',
    options: [
      'A parede é feita de vento.',
      'Eu tenho a chave desta porta.',
      'Pintaram por cima de uma porta.',
    ],
    answer: 2,
    done: 'A tinta descasca em tiras. Embaixo, a porta já estava aberta.',
  },
  rain: {
    clue: 'Uma pilha de livros pegando fogo de parede a parede. Só a verdade sobre uma chuva vai servir.',
    options: [
      'Nesta biblioteca chove todo dia.',
      'Eu nunca vi chover.',
      'Choveu em Âmbarra quando Azhar se deitou.',
    ],
    answer: 2,
    done: 'Chove dentro da biblioteca, com cheiro de areia molhada. O fogo apaga.',
  },
};

export interface Story {
  id: 'knight' | 'princess';
  speaker: string;
  asks: readonly string[];
  options: readonly string[];
  answer: number;
  ends: readonly DialogueLine[];
  after: readonly string[];
}

export const stories: Record<'knight' | 'princess', Story> = {
  knight: {
    id: 'knight',
    speaker: 'Sir Sem-Fim',
    asks: [
      'Parei no meio de um golpe. Faz onze anos. Meu braço está com cãibra narrativa.',
      'Meu autor queria que eu matasse um dragão. Cá entre nós: eu queria era dormir.',
      'Me dá um final? Qualquer um. Menos um que dê trabalho.',
    ],
    options: [
      'Ele venceu o dragão.',
      'Ele guardou a espada e foi dormir.',
      'Ele nunca sentiu cãibra.',
    ],
    answer: 1,
    ends: [
      say('Sir Sem-Fim', 'Dormir! FIM! Que final. Que coragem. Ninguém nunca ousou.'),
      note('Ele baixa o braço pela primeira vez em onze anos e ronca antes de chegar ao chão.'),
    ],
    after: ['Zzz... não, dragão... hoje não... zzz.'],
  },
  princess: {
    id: 'princess',
    speaker: 'Princesa',
    asks: [
      'Era uma vez uma princesa que detestava torre.',
      'É isso. É a minha única frase. Eu repito no jantar.',
      'E eu adoro cebola. Nunca me deram uma cebola. O que acontece comigo?',
    ],
    options: [
      '...e viveu feliz na torre.',
      '...foi plantar cebolas e nunca mais subiu escada.',
      '...casou com o primeiro cavaleiro.',
    ],
    answer: 1,
    ends: [
      say('Princesa', 'CEBOLAS! Eu tenho um segundo parágrafo! Eu vou chorar, e vai ser da horta!'),
    ],
    after: ['Era uma vez uma princesa que detestava torre. Foi plantar cebolas. TEM MAIS!'],
  },
};

export const extraTalks: readonly string[] = [
  'Eu sou o Homem Que Passa. Fui criado para passar ao fundo de uma cena.',
  'A cena nunca foi escrita. Então eu fico. Parado. É humilhante.',
];

export const bookLines: readonly DialogueLine[] = [
  note('Um livro conta tudo o que o Viajante fez. No lugar do nome há buracos de queimado.'),
  note('Dez páginas inteiras também foram arrancadas: dez reinos de que ninguém lembra.'),
  note('Naya olha o próprio mapa, com dez buracos que ela achava que eram traças.'),
  naya('Quem ia querer apagar um reino inteiro?'),
  virgula('Alguém com vergonha.'),
];

export const eraserComes: readonly DialogueLine[] = [
  note('Alguma coisa esfrega o teto. Uma estante inteira fica branca, e some.'),
  virgula('A Borracha. Ela veio buscar as páginas que faltam. Não deixe ela terminar o livro!'),
];

export const eraserLines = {
  enters: [virgula('O que ela apagar, escreva de volta. Só o que for verdade.'), hero('Entendi.')],
  /** A virada: as letras das falas também somem. */
  turn: [
    note('Ela para de apagar o chão e olha para você. Depois, para tudo o que está escrito.'),
    naya('{nome}! As letras... eu não consigo terminar a fr'),
    note('As barras somem. Os nomes somem. Você é só o contorno.'),
  ],
  vesper: [
    note('Vésper atravessa o branco com os braços cheios de luz. As mãos dela estão queimadas.'),
    vesper('Eu senti. A fome. Aguentei três dias.'),
    vesper('Como é que você aguenta?'),
    note('Ela joga os pedaços de volta. Todos de uma vez.'),
  ],
};

/** A última página. A frase do jogador aparece para a comparação. */
export const lastPage = (sentence: string): readonly string[] => [
  'No chão, a última página do livro: “E então, com a própria mão, ele”',
  'O resto foi rasgado.',
  `Naya compara a letra com a frase que você escreveu na entrada: “${sentence}”`,
  'Ela dobra a página, guarda no bolso e não conta.',
];

export const eraserNotices = {
  floor: { title: 'Ela apaga o chão', text: 'Chegue perto do branco e escreva o que falta.' },
  outline: { title: 'Só o contorno', text: 'Sem barras, sem nomes. Leia o corpo dela.' },
  return: { title: 'Tudo voltou', text: 'Todas as habilidades são suas de novo.' },
  prize: { title: 'A palavra', text: 'Uma vez por luta, escreva uma palavra e ela acontece.' },
};

export const wordAsk: DialogueLine = hero('Uma palavra.');
export const wordOptions = ['Fogo', 'Calma', 'Vida', 'Guardar a palavra'];
