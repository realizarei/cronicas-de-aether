import type { KNOTS } from '../maps/coralVillage';

export const HOUSE = 'Casa fechada';

export const madreperolaTalks = {
  arrived: [
    'Visita! Entre, entre. Aqui ninguém bate na porta, porque ninguém tem porta.',
    'Eu sou Madrepérola. Nesta vila as casas crescem sozinhas, do jeito de quem mora nelas. Gente contente ganha varanda. Gente curiosa ganha janela.',
    'E gente triste... Está vendo aquela cinza, lá embaixo? É a casa do Nácar. Ela se fechou faz doze dias.',
    'Eu perguntei se estava tudo bem. Ele disse que sim, lá de dentro. Mas casa de coral não sabe mentir.',
    'Três nós duros prendem as paredes. Espada não corta. Só casca de ouriço quebra. Dê uma pancada num ouriço, e ele sai rolando.',
    'Eles gostam, viu? Pode bater sem dó. Um deles até pede.',
  ],
  asked: [
    'Bata no ouriço e faça ele rolar até o nó. As anêmonas jogam ele de volta com mais força.',
    'Na maré cheia, ele desliza muito mais longe. Se ele se perder, não se preocupe: ouriço sempre volta para casa.',
  ],
  open: ['Os nós se foram! Vá até ele. Eu fico aqui. Se for todo mundo junto, ele fecha de novo.'],
  told: [
    'Olhe só para aquela varanda. Doze dias de silêncio, e bastou uma frase.',
    'Está crescendo uma casinha ali na praça, sabia? Ninguém plantou. É sua, {nome}.',
  ],
} as const;

/** O que cada nó guardava: uma mentirinha que Nácar contou. */
export const knotWhispers: Record<(typeof KNOTS)[number]['id'], string> = {
  raiz: '"Não é nada. Só entrou areia no meu olho."',
  jardim: '"Pode ir brincar sem mim. Eu gosto de ficar só."',
  fundo: '"Está tudo bem."',
};

export const knotLines = [
  'Um nó de coral, duro feito pedra. Tem uma luzinha vermelha batendo lá dentro.',
  'Só casca de ouriço quebra isto.',
];

export const houseLines = {
  shut: ['...', 'Está tudo bem! Pode ir! Não precisa se preocupar!'],
  open: [
    'A casa abriu. Eu não mandei abrir. Que casa fofoqueira.',
    'Minha irmã foi ao Farol buscar óleo, quando a maré endoidou. Era para voltar no mesmo dia. Faz doze.',
    'Todo mundo perguntava se estava tudo bem. Se eu dissesse que não, iam ficar com medo também. Aí eu disse que sim.',
    'Disse tantas vezes que a parede engrossou.',
  ],
  hug: 'Ô, menino. A gente já estava com medo. Só estava com medo longe de você.',
  truth: [
    'Não está tudo bem. Eu estou com saudade dela. E com medo.',
    'Pronto. Falei. Nossa. Pesa menos.',
  ],
  ask: ['E você, {nome}? Veio de tão longe, ajudando todo mundo. Você está bem?'],
  after: [
    'Você me assustou! Mas falou a verdade. A minha casa até cresceu mais um pouquinho.',
    'Toma. É o caminho velho até o Farol, que a minha irmã desenhou. Passa pelo fundo, onde a correnteza dorme.',
    'Se encontrar a Lia, diz que eu não estou bem. Mas que vou ficar.',
  ],
};

export const sproutLines = [
  'Uma casinha do tamanho de um balde. Tem uma janela só, e nenhuma porta.',
  'Ela cresce um pouquinho quando você chega perto.',
];

export const coralLabels = {
  travel: 'Seguir as boias até a Vila de Coral',
  knot: 'Examinar o nó de coral',
  house: 'Falar com quem está na casa',
  sprout: 'Olhar a casinha',
};

export const urchinTip = {
  title: 'Ouriço rolando!',
  text: 'Bata nele e mire no nó de coral.',
};
