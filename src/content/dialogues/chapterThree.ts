import type { DialogueLine } from '@/core/dialogue/types';
import { HERO } from './chapterOne';

const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const [NAYA, SAMIR, DORNA, FORGE, VESPER, ZURI, FARAH, NURI] = [
  'Naya',
  'Velho Samir',
  'Mestra Dorna',
  'Forja Viva',
  'Vésper',
  'Zuri',
  'Farah',
  'Nuri',
];

/** Samir, sobre o rosto raspado da estátua. */
export const samirOnStatue = [
  say(SAMIR, 'Sente, sente. Chá de hortelã, três colheres de açúcar e nenhuma pressa.'),
  say(
    SAMIR,
    'O da estátua? Ah, essa história é boa. Ele chegou aqui com um camelo e... e o camelo... Enfim. Contava piada ruim. Todo mundo gostava.',
  ),
  say(HERO, 'Então por que rasparam?'),
  say(SAMIR, 'Porque antes de morrer ele voltou aqui. E pediu o sol.'),
];

/** A máquina acorda, e só resta correr. */
export const flight = {
  arrive: [
    say(DORNA, 'É ela. A Forja Viva. Fui eu que ensinei essa máquina a cavar.'),
    say(DORNA, 'Fala baixo. Se ela não ouvir a gente, a gente só...'),
  ],
  wakes: [
    say(FORGE, 'CAVAR. CAVAR. CAVAR.'),
    say(FORGE, 'TEM GENTE NO CAMINHO. CAVAR A GENTE.'),
    say(DORNA, 'CORRE! CORRE, {nome}! PELO TÚNEL!'),
  ],
  again: [say(FORGE, 'CAVAR A GENTE.')],
  start: 'CORRE! {Pula com [jump]|Pula com a seta} e NÃO PARA!',
  /** Ela aponta com muita certeza para o lado errado. */
  shouts: [
    'Esquerda! É pela ESQUERDA! Eu cavei isto aqui!',
    'DIREITA! Agora eu tenho certeza! Direita!',
    'Esquerda! Confia em mim! Eu já errei duas, não dá para errar três!',
    'Direita! Quatro é o meu número da sorte!',
  ],
  wrongs: [
    'Tá. Não era essa. Desabou faz uns anos!',
    'Também não era essa!',
    'Dá para errar três!',
    'Eu não tenho número da sorte!',
  ],
  running: [
    'Fenda! PULA! {Aperta [jump]|Seta para cima}!',
    'O teto! Olha o TETO!',
    'Ela está COMENDO o túnel!',
    'Eu vou ter que cavar isso tudo de novo!',
  ],
  caught: ['TEM GENTE NA ENGRENAGEM.', 'QUASE CAVADO.', 'CAVAR MAIS RÁPIDO.'],
  end: [
    say(DORNA, 'Não tem saída.'),
    say(DORNA, 'Fui eu, {nome}. Eu larguei ela ligada. A pedra se encolheu, eu tive medo e subi.'),
    say(DORNA, 'Faz anos. E eu nunca desci para desligar.'),
    say(HERO, 'Onde fica o botão?'),
    say(DORNA, 'Ali. Mas ela chega antes.'),
    say(HERO, 'Vai devagar. Eu seguro.'),
  ],
  hold: '{Segure [act]|Segure a tela}!',
  slipping: 'Não solta! Eu estou quase!',
  goodnight: [say(DORNA, 'Você trabalhou direitinho. O turno acabou.')],
  off: [say(FORGE, 'TURNO... ACABOU. BOA NOITE... CHEFE.')],
};

/** O duelo. Ela joga igual ao jogador. */
export const duel = {
  heart: [
    say(DORNA, '{nome}... ele se mexeu. Isso não é pedra. É um peito.'),
    say(DORNA, 'E tem um pedaço da Estrela enfiado bem no meio. Coitado. Devia estar doendo.'),
  ],
  arrives: [
    say('???', 'Obrigada por abrir a porta. Eu detesto barulho de broca.'),
    say(VESPER, 'Vésper. Não precisa decorar. A Deusa também não decorou.'),
    say(VESPER, 'Ela acordou você numa sala bonita, não foi? "Escolha quem você quer ser."'),
    say(VESPER, 'Eu escolhi antes de você. E eu quero esse pedaço.'),
  ],
  again: [say(VESPER, 'Levantou? Ótimo. Eu estava ficando com pena.')],
  guard: [
    'Só isso? Bate, bate, bate. Eu também fazia assim.',
    'Você não olha. Espera eu atacar e sai na hora.',
  ],
  broken: 'Agora sim.',
  half: 'Tá. Agora eu vou de verdade.',
  won: [say(VESPER, 'Rá!'), say(VESPER, 'Fazia tempo que ninguém me cortava. Vai ficar marca.')],
  hammer: [say(DORNA, 'LARGA {nome}!')],
  lost: [say(VESPER, 'Ai. Um martelo. Sério?'), say(VESPER, 'Vai ficar marca. Volta para casa.')],
  leaves: [say(VESPER, 'Pergunte à Deusa quantos vieram antes de você.')],
  after: [
    say(DORNA, 'Levou o pedaço! Na nossa cara!'),
    say(DORNA, 'Mas olha o coração. Está batendo mais devagar. Sem a farpa, ele descansou.'),
    say(DORNA, 'Sobe comigo quando quiser. O sultão precisa saber em cima do que ele mora.'),
  ],
};

/** Uma tarde à toa. Nenhuma tristeza aqui. */
export const afternoon = {
  invites: [
    say(NAYA, 'Você não falou nada desde que chegou. Nem um "oi, Naya, que mapa torto".'),
    say(HERO, '...'),
    say(NAYA, 'Tá bom. Não precisa. Vem comigo.'),
  ],
  pepperAsks: say(ZURI, 'Essa aqui fez um orc chorar. Quem prova primeiro?'),
  pepperAnswers: ['Provar.', 'A Naya primeiro.'],
  pepperHero: [
    say('', 'Você viu o seu avô. Você nem sabia que tinha um avô.'),
    say(NAYA, 'Está saindo fumaça da sua orelha! Das DUAS!'),
  ],
  pepperNaya: [
    say(NAYA, 'Pff. Eu sou cartógrafa. Eu já comi mapa.'),
    say('', 'Naya não fala por quarenta segundos. É o recorde dela.'),
  ],
  race: [
    say(NURI, 'Corrida de tapete! Até a estátua! Quem perder carrega água!'),
    say(NAYA, 'Ele tem sete anos. A gente ganha fácil.'),
  ],
  raceLost: [
    say('', 'Vocês perderam. Por muito.'),
    say(NURI, 'Amanhã de manhã! Dois baldes cada!'),
  ],
  farah: [
    say(FARAH, 'Bem-vindos! Podem olhar à vontade. É só não encostar no manequ...'),
    say(NAYA, 'Desculpa! Ele olhou para mim! Eu achei que fosse gente!'),
    say(FARAH, 'FORA! Os dois! FORA!'),
  ],
  tea: [
    {
      ...say('', 'Enquanto o chá não vem, você assobia. As mesmas quatro notas.'),
      sound: 'whistle',
    },
    say('', 'Samir para com o bule no ar. O chá transborda.'),
    say(SAMIR, 'Onde foi que você aprendeu isso?'),
    say(HERO, 'Isso o quê?'),
    say(SAMIR, '...Nada. Coisa de velho. Quem quer açúcar?'),
    say(NAYA, 'Quem é Cláudio?'),
    say(HERO, 'Uma pedra.'),
    say(NAYA, 'Ele quer chá?'),
    say('', 'Velho Samir serve três xícaras, uma delas para a pedra.'),
    say(SAMIR, 'Conhecem a do camelo que entrou na padaria? Pediu um pão... e era uma duna!'),
    say(NAYA, 'Eu não entendi.'),
    say(SAMIR, 'Nem eu. Cem anos, e nem eu.'),
  ],
  napkin: [
    say('', 'Naya desenha a mesa no guardanapo, com um peixinho no canto. E dá para você.'),
    say(NAYA, 'Para você lembrar onde fica. Eu desenhei errado, mas dá para achar.'),
  ],
  letter: [
    say(NURI, 'Chegou um papel! Cheira a bolo! Tem o seu nome, {nome}!'),
    say(NAYA, '"Um convite para jantar." Assinado com uma letra só. G. Jantar! Vamos! VAMOS!'),
  ],
  samirAsks: say(SAMIR, 'E o chá?'),
};
