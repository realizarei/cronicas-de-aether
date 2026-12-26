import type { DialogueLine } from '@/core/dialogue/types';
import { HERO } from './chapterOne';

/** Capítulo 13, Ossália. O roteiro é o de docs/historia.md. */
const hero = (text: string): DialogueLine => ({ speaker: HERO, text });
const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const note = (text: string): DialogueLine => ({ speaker: '', text });
const CAVEIRA = 'Dona Caveira';
const JARL = 'Primeira Jarl';
const DEATH = 'A Morte';

export const ossaliaLabels = {
  gate: 'Encarar quem chegou',
  book: 'Pedir para ver o livro',
  table: 'Provar a comida dos mortos',
  answer: 'Responder',
};

export const carnivalLines: readonly DialogueLine[] = [
  note('Na terra dos mortos há um carnaval.'),
  note('Tem fogos, tem comida, tem banda. E ninguém ali conhece você.'),
  say(CAVEIRA, 'Gente viva! Limpem uma cadeira! Vivo cansa à toa.'),
  hero('Eu estou procurando alguém. Um guia. Pequeno, barulhento.'),
  say(CAVEIRA, 'Barulhento aqui é todo mundo, meu bem. Pergunte por aí. Depois me procure.'),
];

export const ottoLines = {
  asks: [
    note('Otto toca um tambor. Muito mal. Ninguém tem coragem de pedir que pare.'),
    say('Otto', 'Você! Da torre! Ela fez oito? Conta! Conta tudo!'),
  ] as readonly DialogueLine[],
  /** Para quem foi ao café da manhã de Hora. */
  knows: [
    hero('Fez oito. O café foi um desastre. Ovo com casca, leite no chão.'),
    say('Otto', 'Com casca!'),
    hero('Ela pôs três lugares na mesa. Um era o seu.'),
    say('Otto', '(o tambor para) ...Com casca. Essa é a minha menina.'),
  ] as readonly DialogueLine[],
  /** Para quem não foi. */
  misses: [
    hero('Eu não sei. Ela me chamou para o café, e eu ainda não fui.'),
    say('Otto', 'Ah. Tudo bem. Tudo bem. Você é ocupado.'),
    say('Otto', '(toca mais baixo) Se um dia souber, eu estou sempre aqui. Literalmente.'),
  ] as readonly DialogueLine[],
  nobody: [
    hero('O senhor viu o meu guia por aqui?'),
    say('Otto', 'Não. E olha que eu conto todo mundo que chega. Força do hábito.'),
  ] as readonly DialogueLine[],
  again: [say('Otto', 'Tum, tá, tum, tum... tá? Quase. Amanhã sai.')] as readonly DialogueLine[],
};

/** Ninguém viu. Nem o guia, nem quem se perdeu em Aurora. */
export const askTalks: Record<string, readonly DialogueLine[]> = {
  cempa: [
    hero('Procuro gente de Aurora. Quem se perdeu na noite do fogo.'),
    say('Cempa', 'De Aurora? Esta semana, ninguém. Eu ponho flor no cabelo de cada um que chega.'),
    say('Cempa', 'E sobrou flor. Sobrou muita flor.'),
  ],
  cravo: [
    hero('O senhor viu um guia pequeno, que fala sem parar?'),
    say('Seu Cravo', 'Violeiro escuta tudo, e isso eu não escutei. Ele cantava?'),
    hero('Mal.'),
    say('Seu Cravo', 'Então eu lembraria com carinho.'),
  ],
};
export const askAgain: Record<string, readonly DialogueLine[]> = {
  cempa: [say('Cempa', 'Leve uma. Combina com quem ainda respira.')],
  cravo: [say('Seu Cravo', 'Aqui, a música nunca acaba. O que acaba é a corda.')],
};

export const newsLines: readonly DialogueLine[] = [
  hero('Eu procurei em todo lugar. O guia não está. Ninguém de Aurora está.'),
  say(CAVEIRA, 'Quem o Devorador come não chega aqui, meu bem. Ainda está lá dentro.'),
  hero('...Lá dentro. Vivos?'),
  say(CAVEIRA, 'Aqui é que não estão. E eu conheço todos os meus.'),
  say('Naya', 'Dá para salvar. Você ouviu? Dá para salvar todo mundo!'),
  note('É a melhor notícia da viagem inteira.'),
  say(CAVEIRA, 'Agora vá lá na ponta, a leste. Tem uma amiga sua sentada no frio. Faz cem anos.'),
];

export const caveiraTalks = {
  wait: [say(CAVEIRA, 'Perguntou para o tambor, para a flor e para o violão? Então pergunte.')],
  jarl: [say(CAVEIRA, 'No banco, a leste. Ela diz que não está esperando ninguém. Mentira boa.')],
  gate: [say(CAVEIRA, 'Está ouvindo essa correria no portão? É ela. Sempre atrasada.')],
  after: [say(CAVEIRA, 'Volte quando quiser, meu bem. Mas volte vivo. Você faz isso muito bem.')],
} satisfies Record<string, readonly DialogueLine[]>;

export const jarlLines: readonly DialogueLine[] = [
  note('Em volta do banco, a festa não chega. Tem geada no chão.'),
  note('É a amiga que morreu no gelo, cem anos atrás.'),
  hero('Desculpa. Eu passei por você. Eu nem parei.'),
  say(JARL, 'Você nem me viu, sabia? Foi isso que doeu.'),
  hero('Eu estou te vendo agora.'),
  say(JARL, 'Está. Senta. Me conta da minha neta.'),
  note('Você senta. Conta da Brunna, do lago e do portão que agora fica aberto.'),
  note('Ela ri em dois lugares. No terceiro, segura a sua mão.'),
  note('Um sino bate, longe. A música perde o passo. Alguém chega correndo ao portão.'),
];
export const jarlAgain = [
  say(JARL, 'Vai. Desta vez você se despediu. Já é muito.'),
] as readonly DialogueLine[];

export const deathLines = {
  enters: [
    say(
      DEATH,
      '(ofegante) Desculpa... desculpa a demora... Que lista. Olha o tamanho desta lista.',
    ),
    say(DEATH, 'Onde eu estava? Aurora. Isso. Maelis.'),
    hero('Não.'),
    say(DEATH, 'Todo mundo fala isso, querido. Eu anoto e sigo.'),
    say(CAVEIRA, 'Ninguém vence ela, meu bem! Só aguente até o sino!'),
  ] as readonly DialogueLine[],
  /** A virada: ela derruba o herói de uma vez. */
  drops: [
    say(DEATH, 'Chega. Você também está na minha frente.'),
    note('A foice passa por dentro de você. Não dói. Só fica tudo muito quieto.'),
  ] as readonly DialogueLine[],
  under: [
    note('O mundo dos mortos, visto por baixo. Quatro correntes seguram você.'),
    say(CAVEIRA, '(de longe) Quebra! Quebra que a gente segura ela aqui!'),
  ] as readonly DialogueLine[],
  back: [
    say('Otto', 'Quarenta e um, quarenta e três, sete, doze! Perdeu a conta? Eu também!'),
    say(DEATH, 'Parem com isso! Eu estava no quarenta e... no quarenta e...'),
  ] as readonly DialogueLine[],
  tired: [
    note('A Morte para. Apoia a foice no chão e abre a lista.'),
    say(DEATH, 'Está bem. Fala. Mas eu vou lendo os outros enquanto isso.'),
  ] as readonly DialogueLine[],
};

/** Conversa em vez de luta: ela fala, o jogador chega perto e responde. */
export const bargain: readonly { says: string; replies: string }[] = [
  {
    says: 'Noventa e um anos. Está aqui, com a minha letra.',
    replies: 'Ela ainda está fazendo bolo.',
  },
  {
    says: 'Todo mundo pede mais um dia.',
    replies: 'Eu não quero um dia. Quero só voltar antes de você.',
  },
];
export const mercyLines: readonly DialogueLine[] = [
  say(DEATH, '...Está bem. Eu estou atrasada mesmo.'),
  note('Ela dobra a lista. O nome de Maelis fica por dentro da dobra.'),
  say(CAVEIRA, 'Senta um pouco, comadre. Tem sopa.'),
  say(DEATH, 'Só um minuto.'),
  note('Ninguém ali nunca tinha visto a Morte sentada.'),
];

export const bookLines: readonly DialogueLine[] = [
  hero('Eu posso ver o meu nome? No livro.'),
  say(CAVEIRA, 'Você? Você nunca passou por aqui.'),
  hero('Eu morri há cem anos.'),
  say(CAVEIRA, 'Morreu nada. Eu conheço todos os meus.'),
  note('O livro é enorme. Você procura duas vezes. O seu nome não está.'),
  say('Naya', 'Então... naquela noite, o Devorador não matou o Viajante.'),
  say(
    'Naya',
    'Ele roubou o corpo! O seu! E a alma escapou! Quer dizer, você escapou. De você. E dormiu cem anos.',
  ),
  say('Vésper', 'Faz sentido.'),
  hero('Faz.'),
  note('Todos concordam. Explica a voz. Explica a letra. Explica o medo.'),
  note('Naya não mostra a página que tem no bolso.'),
];

export const ossaliaTalks = {
  naya: [say('Naya', 'Eu desenhei a festa inteira. Ninguém para quieto. Nem morto.')],
  vesper: [say('Vésper', 'Me deram três pratos. Eu não sei dizer não para caveira.')],
  table: [
    note('Pimenta, abóbora e um doce em forma de caveira com um nome escrito.'),
    note('O nome é o seu. Você não come.'),
  ],
  after: [say('Naya', 'A gente vai buscar o que é seu. E todo mundo que está lá dentro.')],
} satisfies Record<string, readonly DialogueLine[]>;

export const ossaliaNotices = {
  bell: { title: 'Aguente até o sino', text: 'Bater nela não mata. Só faz o tempo passar.' },
  under: { title: 'Do outro lado', text: 'Quebre as quatro correntes antes que o tempo acabe.' },
  held: { title: 'Os mortos seguraram a foice!', text: 'Aproveite.' },
  talk: { title: 'Fale com ela', text: 'Desvie dos nomes, chegue perto e responda.' },
  prize: { title: 'Segunda chance', text: 'Uma vez por luta, você cai e levanta.' },
};
