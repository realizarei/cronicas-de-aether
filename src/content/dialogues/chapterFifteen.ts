import type { DialogueLine } from '@/core/dialogue/types';
import { HERO } from './chapterOne';

/** Capítulo 15, Umbravel. O roteiro é o de docs/historia.md. */
const hero = (text: string): DialogueLine => ({ speaker: HERO, text });
const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const note = (text: string): DialogueLine => ({ speaker: '', text });
const VESPER = 'Vésper';
const NAYA = 'Naya';
const MORVAN = 'Morvan';

export const umbravelLabels = {
  fire: 'Sentar na fogueira',
  castle: 'Entrar no castelo',
  hold: 'segurar',
};

export const roadLines = {
  starts: [
    note('Umbravel é uma estrada só. As árvores usam máscaras.'),
    say(NAYA, 'Vou na frente procurar lenha. Vocês dois, sem briga.'),
    say(VESPER, 'A gente não briga.'),
    say(NAYA, 'Então, sem silêncio.'),
  ] as readonly DialogueLine[],
  /** Contadas andando, em balão. */
  walk: [
    [
      say(VESPER, 'Eu também acordei no santuário, sabia? Antes de você.'),
      say(VESPER, 'Também ganhei um guia. Uma coruja. Ela roncava.'),
    ],
    [
      say(VESPER, 'O Devorador levou. Eu estava a dois passos.'),
      say(VESPER, 'A Deusa nunca mais falou comigo. Nem para brigar.'),
    ],
  ] as readonly (readonly DialogueLine[])[],
  masks: [
    say(VESPER, 'Para. Aquelas ali não são árvores.'),
    say(VESPER, 'E elas estão em cima dos meus cogumelos.'),
  ] as readonly DialogueLine[],
  picked: [say(VESPER, 'Nove. Eu contei nove. Isso vai dar uma sopa.')] as readonly DialogueLine[],
  cake: [
    say(VESPER, 'Você tem um bolo velho na mochila há meses. Joga isso fora.'),
    hero('Estou guardando para alguém.'),
    say(VESPER, 'Hm. Deve ser bom.'),
  ] as readonly DialogueLine[],
  offer: ['Oferecer metade', 'Guardar o bolo'],
  offered: [
    hero('Quer metade?'),
    say(VESPER, 'Não.'),
    say(VESPER, '...É sério?'),
    hero('É.'),
    say(VESPER, 'Não. ...É sério mesmo?'),
    note('Ela anda na frente, para você não ver a cara dela.'),
  ] as readonly DialogueLine[],
};

export const soupLines = {
  cooks: [
    note('Vésper insiste em cozinhar. A sopa sai cinza.'),
    note('Naya prova. Sorri.'),
    say(NAYA, 'É para comer ou para tapar goteira?'),
    say(VESPER, 'Eu lutei com nove monstros por esses cogumelos.'),
    say(NAYA, 'Eles venceram.'),
    note('Vésper ri alto, de verdade. E se assusta com o próprio riso.'),
    note('Os três comem tudo. Ninguém fala da Estrela a noite inteira.'),
    say(VESPER, 'Sessenta e dois dias.'),
    hero('Sem perder ninguém?'),
    say(VESPER, 'Fala baixo. ...É o meu recorde.'),
    say(VESPER, 'Aquele bolo. Se sobrar, guarda um pedaço para mim.'),
  ] as readonly DialogueLine[],
  answers: ['Guardo.', 'É para outra pessoa.'],
  kept: [say(VESPER, 'Eu vou cobrar.')] as readonly DialogueLine[],
  other: [say(VESPER, 'Justo. ...Sortuda, essa pessoa.')] as readonly DialogueLine[],
};

export const roadTalks = {
  naya: [say(NAYA, 'O castelo está com todas as luzes acesas. Eu não ouvi ninguém sair.')],
  vesper: [say(VESPER, 'Baile. Eu odeio baile. ...Eu nunca fui a um.')],
  after: [note('Dois pratos. Você não teve coragem de guardar o dela.')],
} satisfies Record<string, readonly DialogueLine[]>;

export const ballLines = {
  bows: [
    note('A música para.'),
    note('Todas as máscaras se viram para você. Todos se curvam.'),
    say(MORVAN, 'Bem-vindo de volta, senhor.'),
    hero('Eu não sou seu senhor. O seu senhor roubou o meu corpo.'),
    say(MORVAN, '...Ah. Foi isso que lhe contaram?'),
    note('Ele não explica. Ele tem pena.'),
    say(MORVAN, 'Então me conceda a última dança. No compasso, por favor.'),
  ] as readonly DialogueLine[],
  steals: [
    say(MORVAN, 'O senhor me dá licença? Isto aqui em cima. Sempre achei bonito.'),
    note('Morvan estende a mão e arranca a sua barra de vida.'),
  ] as readonly DialogueLine[],
  colors: [say(MORVAN, 'As cores também. O senhor não estava usando.')] as readonly DialogueLine[],
  icons: [say(MORVAN, 'E o que o senhor sabe fazer. Lembra de cor?')] as readonly DialogueLine[],
  dark: [
    say(MORVAN, 'Agora feche os olhos. Eu fecho por nós dois.'),
    say(VESPER, 'Ei! Aqui! Olha para a minha luz! Só para a minha luz!'),
  ] as readonly DialogueLine[],
  ends: [
    note('A espada cai. A sua vida volta para o lugar dela.'),
    say(MORVAN, 'Eu perdi todos, senhor. Eu devia ter dito “pare”. Eu disse “sim, senhor”.'),
    note('A parede do salão some.'),
    note('Não cai. Some.'),
  ] as readonly DialogueLine[],
  taken: [
    note('Os convidados viram luz, um a um. Ainda dançando.'),
    say(MORVAN, 'Obrigado pela dança.'),
    say(VESPER, 'Corre. CORRE!'),
  ] as readonly DialogueLine[],
};

export const fallLines = {
  runs: [say(VESPER, 'Eu abro! Você corre!')] as readonly DialogueLine[],
  middle: [say(VESPER, 'Não olha para trás! Eu já olhei por você!')] as readonly DialogueLine[],
  bridge: [say(VESPER, 'A ponte! Pula!')] as readonly DialogueLine[],
  /** Enquanto o jogador segura a tecla. */
  held: [
    { at: 0.06, speaker: '', text: 'A ponte cede com ela em cima. Você segura a mão dela.' },
    { at: 0.22, speaker: '', text: 'Embaixo, o escuro sobe.' },
    { at: 0.36, speaker: '', text: 'Vésper olha para baixo. Depois, para você.' },
    {
      at: 0.46,
      speaker: '',
      text: 'Ela põe na sua mão livre o pedaço da Estrela que roubou na mina.',
    },
    { at: 0.58, speaker: VESPER, text: 'Eu ia devolver.' },
    { at: 0.66, speaker: HERO, text: 'Não solta!' },
    { at: 0.74, speaker: VESPER, text: 'Lá em Aurora eu ouvi ele falar. Ele tem a sua voz.' },
    {
      at: 0.89,
      speaker: '',
      text: 'O chão embaixo de você racha. Se ela não soltar, caem os dois.',
    },
  ],
  lets: 'É ela quem abre os dedos.',
};

export const campLines: readonly DialogueLine[] = [
  note('No acampamento há dois pratos.'),
  note('Você pôs o dela sem pensar.'),
  note('Naya se senta ali e não diz nada.'),
  note('Depois de muito tempo, ela prova a sopa que sobrou.'),
  note('E faz a mesma careta de antes.'),
];
export const campTalks = {
  naya: [say(NAYA, '...'), say(NAYA, 'A coruja dela roncava. Ela me contou também.')],
} satisfies Record<string, readonly DialogueLine[]>;

export const umbravelNotices = {
  masks: { title: 'Máscaras', text: 'Elas só andam quando você vira as costas.' },
  waltz: { title: 'No compasso', text: 'Bata quando o anel dele acender. Fora disso, ele revida.' },
  sword: { title: 'A sua vida é a espada dele', text: 'Quanto mais você tem, mais longe ela vai.' },
  lantern: { title: 'Siga a lanterna', text: 'Onde a Vésper está, o golpe não chega.' },
  run: { title: 'Corra!', text: 'Pule os buracos. Não pare.' },
};
