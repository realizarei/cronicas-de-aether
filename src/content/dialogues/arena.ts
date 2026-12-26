import type { DialogueLine } from '@/core/dialogue/types';
import type { Habit } from '../arena';
import { HERO } from './chapterOne';

const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const hero = (text: string): DialogueLine => say(HERO, text);
const note = (text: string): DialogueLine => say('', text);
const zuzu = (text: string): DialogueLine => say('Zuzu', text);
const trombeta = (text: string): DialogueLine => say('Seu Trombeta', text);

export const arenaLabels = {
  book: 'Abrir o Livro das Revanches',
  gate: 'Entrar na final',
  trophy: 'Olhar o troféu',
};

export const arrival: readonly DialogueLine[] = [
  trombeta('SENHORAS! SENHORES! E QUEM SÓ VEIO PELO AMENDOIM!'),
  trombeta(
    'Chegou gente nova na areia! Aplaudam! Mais forte! O da terceira fileira está dormindo!',
  ),
  zuzu('É VOCÊ! É você mesmo! Eu tenho um caderno só de você!'),
  hero('Isso era para me deixar feliz?'),
  zuzu('Muito! Eu sou a Zuzu. A favorita. Nunca ganhei.'),
  trombeta('O Livro das Revanches fica à direita. Escreva um nome, e a luta acontece de novo.'),
  trombeta('O chefe é só lembrança. A dor é de verdade. Três vitórias abrem a final!'),
];

export const zuzuTalks = {
  waiting: [
    zuzu('Falta pouco para a gente se ver na final. Eu não vou chorar.'),
    note('O queixo dela já está tremendo.'),
  ],
  ready: [
    zuzu('O portão abriu. A FINAL! Eu não estou chorando. É areia.'),
    note('Não está ventando.'),
  ],
  after: [
    zuzu('Eu lavei a minha alça do troféu hoje. A sua eu deixei suja, para você lembrar dela.'),
  ],
  missing: [
    hero('Faltam nomes no seu livro. A Vésper. E o último.'),
    zuzu('Eu sei. Eu cheguei a escrever.'),
    zuzu('Aí eu apaguei. Tem luta que não é para repetir.'),
  ],
};

export const barTalks = {
  marreta: [
    [say('Marreta', 'Perdi para a Zuzu na semifinal. Doze vezes. A gente toma suco toda quinta.')],
    [
      say('Marreta', 'Aqui, quem apanha paga a primeira rodada. Quem bate paga a segunda.'),
      hero('E se empatar?'),
      say('Marreta', 'Aí ninguém bebe. Por isso ninguém empata.'),
    ],
  ],
  pancada: [
    [
      say(
        'Dona Pancada',
        'Sabe por que ela nunca ganhou? Ela começa a chorar e não enxerga a areia.',
      ),
    ],
    [
      say(
        'Dona Pancada',
        'Eu quebrei o nariz dela uma vez. Ela me mandou flores. Pediu desculpa pelo meu punho.',
      ),
    ],
  ],
  trombeta: [
    [
      trombeta(
        'O troféu é o mesmo há cem anos. Ninguém nunca perguntou por que ele tem duas alças.',
      ),
    ],
  ],
};

export const trophyLines = {
  before: [
    note('Um troféu de ouro, com duas alças bem grandes.'),
    note('Uma está gasta de tanto uso. A outra parece nova.'),
  ],
  after: [note('As duas alças estão gastas. Uma delas tem marca de lágrima.')],
};

export const bookLines = {
  who: note('Quem você quer enfrentar de novo?'),
  how: note('Com que regra?'),
  more: 'Virar a página',
  close: 'Fechar o livro',
  empty: [note('As páginas estão em branco. O livro só conhece quem você já venceu.')],
};

/** Depois de cada revanche. */
export const results = {
  won: [
    'E É VITÓRIA! Guardem o amendoim, que agora é aplauso!',
    'CAIU! Caiu de novo! Que memória boa!',
  ],
  record: 'E É O MELHOR TEMPO ATÉ HOJE! ANOTA, ZUZU!',
  lost: ['Não foi hoje! Palmas para quem levanta!', 'Ui. Essa doeu na última fileira.'],
  quit: ['Saiu andando! Também é um estilo!'],
  opens: [
    trombeta('TRÊS VITÓRIAS! Abram o portão! Temos uma FINAL!'),
    zuzu('...Areia. No olho. Nos dois.'),
  ],
};

const HABITS: Readonly<Record<Habit, (count: number) => string>> = {
  roll: (count) => `Você rolou ${count} vezes no livro. ${count}! Eu ficava tonta só de contar.`,
  swing: (count) => `Você bateu ${count} vezes no livro. Sem parar para respirar. Eu contei.`,
  heavy: (count) => `Você segurou o golpe pesado ${count} vezes. Eu quebrei três lápis anotando.`,
};

export const finalLines = {
  enters: [
    trombeta('DE UM LADO, QUEM VOCÊS JÁ CONHECEM! DO OUTRO, ZUZU! PELA CENTÉSIMA VEZ!'),
    zuzu('(soluçando) Desculpa. Eu choro em final. Pode começar. Eu bato chorando mesmo.'),
  ],
  again: [zuzu('De novo! Eu trouxe lenço!')],
  gosma: {
    title: 'Página 1: Estilo Gosma',
    text: 'Ela pula três vezes. Saia do círculo e da onda.',
  },
  baile: {
    title: 'Página 2: Estilo Baile',
    text: 'Três investidas no compasso. A última é a mais longa.',
  },
  turns: [
    [zuzu('Página dois! Esse eu copiei de um mordomo!')],
    (habit: Habit, count: number): readonly DialogueLine[] => [
      zuzu('Última página. Essa eu escrevi sobre você.'),
      zuzu(HABITS[habit](count)),
    ],
  ] as const,
  styles: {
    roll: {
      title: 'Estilo Você: rolar',
      text: 'Ela rola para trás de você. Espere, e só então desvie.',
    },
    swing: {
      title: 'Estilo Você: bater',
      text: 'Quando ela brilhar em azul, NÃO bata. Ela devolve.',
    },
    heavy: {
      title: 'Estilo Você: golpe pesado',
      text: 'Ela segura e solta de uma vez. Fique longe do círculo.',
    },
  } as Readonly<Record<Habit, { title: string; text: string }>>,
  /** Quem cai sem tentar nada. */
  caught: [
    note('Você cai. Zuzu não comemora.'),
    zuzu('Você abaixou a arma.'),
    zuzu('Você ABAIXOU a arma! Você ia me deixar ganhar!'),
    zuzu('NOVENTA E NOVE FINAIS! EU PERDI TODAS DE VERDADE! LEVANTA!'),
  ],
  fury: { title: 'Zuzu ficou furiosa', text: 'Todos os estilos de uma vez. Agora é para valer.' },
  /** Quem cai lutando. */
  lost: [
    note('Você cai. A arquibancada prende a respiração.'),
    zuzu('...Não. Não conta.'),
    hero('Você ganhou.'),
    zuzu('Você estava cansado, eu vi. Eu quero ganhar de você INTEIRO. Vai tomar um suco e volta.'),
  ],
  won: [
    note('Zuzu cai sentada na areia.'),
    zuzu('Cem. Cem finais. (soluçando) Foi a MELHOR.'),
    trombeta('E O TROFÉU VAI PARA...'),
  ],
  asks: note('O troféu tem duas alças.'),
  answers: ['Segurar uma e olhar para ela', 'Levantar o troféu'],
  shares: [
    [note('Zuzu olha para a alça vazia. Olha para você.')],
    [note('Você levanta. Fica torto. É pesado demais de um lado só.')],
  ],
  together: [
    zuzu('...Era para isso? A outra era para ISSO?'),
    note('Vocês levantam juntos. A arquibancada inteira pula. O da terceira fileira acorda.'),
    zuzu('Eu não estou chorando. ...Estou. Estou chorando muito.'),
  ],
  prize: {
    title: 'Regras novas no livro',
    text: 'Furioso e Por um fio: escolha ao marcar uma revanche.',
  },
};
