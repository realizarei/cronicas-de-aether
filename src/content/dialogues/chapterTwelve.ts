import type { DialogueLine } from '@/core/dialogue/types';
import type { CaseId } from '../maps/vitralia';
import { HERO } from './chapterOne';

/** Capítulo 12, Vitrália. O roteiro é o de docs/historia.md. */
const hero = (text: string): DialogueLine => ({ speaker: HERO, text });
const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const note = (text: string): DialogueLine => ({ speaker: '', text });

export const vitraliaLabels = {
  door: 'Entrar no museu',
  open: 'Abrir sem fazer barulho',
  turn: 'Girar o trinco',
  deeper: 'Ir à sala mais funda',
  tag: 'Ler a etiqueta',
};

export const arrivalLines: readonly DialogueLine[] = [
  note('Tudo aqui é de vidro: as casas, as pontes, as árvores.'),
  note('Ninguém fala alto. Um grito quebra uma rua.'),
  note('Na entrada, um cesto de meias. Calçar é a regra.'),
  say('Vésper', '(baixinho) Chegamos antes e esperamos. Faz dois dias que não espirro.'),
  say('Naya', '(baixinho) O Carvão pegou quatro. Uma em cada pata.'),
  say('Carvão', '...'),
  note('Carvão odeia.'),
];

/** O povo conversa por gestos. */
export const cityTalks: Record<string, readonly DialogueLine[]> = {
  alva: [
    say('Dona Alva', '(Um dedo nos lábios. Depois aponta o museu, no alto da rua.)'),
    say('Dona Alva', '(Mostra quatro dedos e faz o gesto de fechar uma portinha.)'),
  ],
  lino: [
    say('Seu Lino', '(Aponta os seus pés e levanta o polegar. Meias aprovadas.)'),
    say('Seu Lino', '(Desenha no ar um homem alto, de luvas. E balança a cabeça, devagar.)'),
  ],
  naya: [say('Naya', '(baixinho) Quando ele fala manso assim, é quando mais dá medo.')],
  vesper: [say('Vésper', '(baixinho) Vá na frente. A gente não deixa a porta fechar.')],
  shh: [say('Dona Alva', '(Faz “shh” com o corpo inteiro. O vidro da rua ainda está zunindo.)')],
  after: [
    say('Dona Alva', '(Aponta a rua: tem gente nova aprendendo os gestos.)'),
    say('Seu Lino', '(Dois polegares. Sem meias, só de alegria, e logo calça de novo.)'),
  ],
};

export const meetLines: readonly DialogueLine[] = [
  note('Um homem alto abre a porta antes da batida. Luvas brancas, nenhum grão de pó.'),
  say('Relicário', 'Seja bem-vindo. Peço só que limpe os pés e não toque nos vidros.'),
  note('Você dá dois passos. Ele escuta os seus pés. O sorriso some.'),
  say('Relicário', 'Esse jeito de pisar... Patrão? ...Não. O patrão não usa meias.'),
  hero('Você prende gente aí dentro.'),
  say('Relicário', 'Eu não prendo ninguém. Eu salvo. O senhor já viu o que o tempo faz?'),
  say(
    'Relicário',
    'Fique mais um pouco. Só mais um pouco. E não faça barulho. Eu detesto barulho.',
  ),
  note('As luvas se fecham. Ele some no fundo do museu.'),
];

export const museumLines: readonly DialogueLine[] = [
  note('Gente em vitrines, como peças. Nenhuma envelheceu um dia.'),
  note('Ande devagar. O piso fino canta, e golpe ou rolada fazem barulho.'),
  note('No trinco, gire quando o anel apertar.'),
];

/** Cada um acorda no meio de uma frase de anos atrás. */
export const wakeLines: Record<CaseId, readonly DialogueLine[]> = {
  noiva: [
    say('A noiva', '...atrasada? Eu estou atrasada?'),
    hero('(baixinho) Um pouco.'),
    say(
      'A noiva',
      'Ele disse que o dia mais bonito não devia acabar. Então vamos acabar logo com ele.',
    ),
  ],
  padeiro: [
    say('O padeiro', '...e se o pão passar do ponto, a culpa é sua!'),
    say('O padeiro', '(olha em volta) ...Passou do ponto, não passou?'),
  ],
  menino: [
    say('O menino', '...noventa e nove, cem! Prontos ou não, lá vou eu!'),
    say('O menino', '(baixinho) Cadê todo mundo? Eles se esconderam muito bem.'),
  ],
  carteira: [
    say('A carteira', '...é só assinar aqui, por favor.'),
    say('A carteira', 'Esta carta ainda está fechada. Vou entregar. Nem que seja tarde.'),
  ],
};

/** O que dizem depois, se o herói voltar a falar. */
export const freedTalks: Record<CaseId, readonly DialogueLine[]> = {
  noiva: [say('A noiva', '(baixinho) Será que o meu vestido saiu de moda?')],
  padeiro: [say('O padeiro', '(baixinho) Primeira coisa lá fora: fermento novo.')],
  menino: [say('O menino', '(baixinho) Não conta onde eu estou.')],
  carteira: [say('A carteira', '(baixinho) O endereço mudou. A carta, não.')],
};

export const heardLines = {
  heard: [say('Relicário', 'Shh.')],
  back: [note('Uma mão de luva leva você de volta à entrada, com todo o cuidado.')],
};

export const relicaryLines = {
  enters: [
    say('Relicário', 'O senhor fez barulho na minha casa. Levou quatro peças.'),
    say('Relicário', 'Vou precisar de outras. Os seus amigos estão em ótimo estado.'),
    say('Vésper', 'Cuidado com o chão. É vidro fino: golpe pesado abre buraco. Nele também.'),
  ] as readonly DialogueLine[],
  turn: [
    say('Relicário', 'Chega. Algumas coisas só se conservam bem guardadas.'),
    note('Duas vitrines sobem do chão e se fecham sobre Naya e Vésper. A areia começa a cair.'),
    say('Vésper', '(a voz abafada) Não bate de qualquer jeito! Quebrando uma, a outra racha!'),
    say('Naya', '(a voz abafada) No ponto de luz. Devagar. A gente aguenta.'),
  ] as readonly DialogueLine[],
  shout: [
    note('As vitrines se abrem. As pessoas soltas estão todas à porta.'),
    say('A noiva', '(respira fundo)'),
  ] as readonly DialogueLine[],
  cry: 'TODAS AS VOZES: “A GENTE QUER ENVELHECER!”',
  falls: [
    say('Relicário', 'Não. Não, não, não. Os meus vidros.'),
    say('Relicário', 'O patrão me ensinou! Quem a gente solta não volta! NÃO VOLTA!'),
    note('O museu inteiro vem abaixo. Ele corre. Vá atrás!'),
  ] as readonly DialogueLine[],
  /** Ele não pede desculpas. */
  closes: [
    'Relicário alisa as luvas. Não pede desculpas.',
    'Entra na própria vitrine e fecha a porta.',
  ],
};

export const tagLines: readonly DialogueLine[] = [
  note('Na sala mais funda há uma vitrine vazia, com o nome do Viajante.'),
  note('Na etiqueta, com letra caprichada:'),
  note('“Peça incompleta. Falta a outra metade.”'),
  note('Um caco de vitrine se solta e pousa no seu braço, como um escudo.'),
];

export const vitraliaNotices = {
  noise: { title: 'Silêncio', text: 'Quando a barra enche, ele escuta.' },
  floor: { title: 'Vidro fino', text: 'Golpe pesado abre buracos. Escolha quando fazer barulho.' },
  sand: { title: 'As vitrines', text: 'Fique do lado da luz e bata. Sem pressa.' },
  chase: { title: 'Correndo!', text: 'Desvie dos cacos e alcance o Relicário.' },
  overflow: { title: 'A areia transbordou', text: 'Respire. Espere a luz acender.' },
  prize: { title: 'Escudo de vidro', text: 'Devolve o primeiro golpe de cada luta.' },
};
