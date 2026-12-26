import type { DialogueLine } from '@/core/dialogue/types';
import { GUIDE, HERO } from './chapterOne';

/** Capítulo 10, Soníria. O roteiro é o de docs/historia.md. */
const hero = (text: string): DialogueLine => ({ speaker: HERO, text });
const guide = (text: string): DialogueLine => ({ speaker: GUIDE, text });
const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const note = (text: string): DialogueLine => ({ speaker: '', text });

export const dreamLabels = {
  sleep: 'Dormir na barraca',
  travel: 'Dormir e viajar',
  gate: 'Ver o portão',
  table: 'Ver a mesa',
  open: 'Abrir a porta',
};

export const sleeping = {
  asks: hero('Só quero dormir.'),
  answers: ['Deitar', 'Ainda não'],
  captions: [
    'Depois do que lembrou em Cristalys, você só quer dormir.',
    'O reino dos sonhos deixa.',
  ],
};

export const dreamTalks = {
  welcome: [guide('Até que enfim! Eu estou ganhando!')],
  /** Conversas de verdade: o guia da noite em que ainda não tinha acontecido nada. */
  chats: [
    [
      guide('Daqui de cima dá para ver tudo. A fumaça do pão, o Ivo bravo, as galinhas ganhando.'),
      hero('Você escolheu um telhado mesmo.'),
      guide('Eu avisei. O Cláudio fica com a janela.'),
    ],
    [
      guide('Sabe o que eu gosto aqui? Ninguém precisa de herói.'),
      hero('E o que eu faço, então?'),
      guide('Come. Perde no copo. Me escuta falar. É um trabalhão.'),
    ],
    [
      guide('Achei uma pedra hoje. A melhor que eu já vi.'),
      hero('Você disse isso das outras trinta.'),
      guide('E era verdade todas as vezes.'),
    ],
  ] as readonly (readonly DialogueLine[])[],
  asks: ['Conversar', 'Perguntar do placar', 'Agora não'],
  truth: [
    hero('Quanto vale encostar no inimigo?'),
    guide('Nada, ué. Tem que derrotar.'),
    hero('...Eu preciso ir.'),
    guide('Eu sei. Fica só até o jantar?'),
  ],
  supper: ['Ficar para o jantar', 'Ir agora'],
  table: [note('Pão quente, ensopado, bolo. Ninguém come sozinho aqui.')],
  gate: [note('Fechado. Não há floresta do outro lado. Não há nada marcado para sair.')],
  dinner: [
    say('Bram', 'Senta. O fogo espera.'),
    say('Mestre Ivo', 'Na minha mesa ninguém segura o garfo como espada. Nem você.'),
    say('Maelis', 'Guardei um lugar! Do lado do telhado não dá, então é do meu.'),
    guide('Viu? É só ficar.'),
    hero('Está muito bom.'),
    note('Alguém bate à porta. Só você escuta.'),
  ],
};

/** O que cada morador diz no sonho. */
export const dreamVillagers: Record<string, readonly (readonly string[])[]> = {
  bram: [
    ['Cheguei cedo na forja. Meu filho ainda está dormindo, deixei.'],
    ['O fogo não espera. Mas hoje ele está com paciência.'],
  ],
  ivo: [
    ['Treino sem suar, comida sem pagar, galinha na minha sala. Ninguém respeita nada.'],
    ['Reclamar é o meu descanso. Não estrague.'],
  ],
  'maelis-menina': [
    ['Me ajuda! Aquela pintada roubou a minha fita.'],
    ['Quando eu for velha vou ter uma casa bem grande. E a porta nunca vai ficar trancada.'],
  ],
  mercador: [['Ora, ora... hoje até eu jogo limpo. Não espalhe.']],
  duda: [['Na minha peça, o herói volta para casa e o pano cai. Acabou a peça.']],
};

export const dreamGames = {
  cupsAsks: say('O Mercador', 'Uma partidinha? Onde está a bolinha?'),
  cups: ['Esquerda', 'Meio', 'Direita'],
  won: [say('O Mercador', 'Achou. Está vendo? Aqui ela está mesmo num copo.')],
  lost: [say('O Mercador', 'Neste não. Mas está em um dos outros, juro.')],
  hammerAsks: say('Bram', 'Quer tentar o martelo?'),
  hammer: ['Puxar o martelo', 'Melhor não.'],
  heavy: [note('O martelo não sai do lugar.'), say('Bram', 'De novo. Com as pernas.')],
  lifted: [note('O martelo sobe.'), say('Bram', 'Hum. Meu filho ia gostar de ver.')],
  after: [say('Bram', 'Já levantou. Não fica se exibindo.')],
};

export const nightmareLines = {
  enters: [note('A casa vira do avesso.'), say('???', 'Foi você quem escolheu.')],
  rooms: [
    { title: 'A lenha', text: 'Ele só se fere dentro da luz. Leve lenha ao fogo.' },
    { title: 'A fonte', text: 'Bata nas mãos antes que alcancem a fonte.' },
    { title: 'Quem ficou', text: 'Fique perto de quem ficou para trás. Só assim ele se fere.' },
  ],
  wood: say('???', 'Vem comigo?'),
  fountain: say('???', 'Só uma podia ficar com a luz.'),
  left: say('???', 'Não deu tempo.'),
  shrinks: [note('Os móveis viram montanhas. As suas mãos são de criança.')],
  door: [note('Uma porta fechada. Alguém bate do outro lado.')],
  yard: ['Não há monstro nenhum.', 'Só o quintal, a mesa e o prato vazio.'],
};

export const vesperLines = {
  wakes: [note('Você acorda fraco. As luzes sumiram.')],
  cries: [
    say('Vésper', 'Eu li sobre o Viajante. Eu sei o que essa luz faz com quem junta demais.'),
    say('Vésper', 'Eu não vou ver acontecer com você.'),
  ],
  hollow: [note('Nada responde.')],
  tryIt: '{Aperte [skill]|Toque na faísca}',
  prize: { title: 'Prato vazio', text: 'Dormindo em qualquer cama, você viaja.' },
};

/** Para onde as camas levam. */
export const travel = {
  asks: note('Fechar os olhos e acordar onde?'),
  places: [
    { scene: 'Eve', name: 'Aurora' },
    { scene: 'Lumen', name: 'Lúmen' },
    { scene: 'Oca', name: 'Oca' },
    { scene: 'Umbravel', name: 'Umbravel' },
    { scene: 'Trincalia', name: 'Trincália' },
    { scene: 'Ossalia', name: 'Ossália' },
    { scene: 'Vitralia', name: 'Vitrália' },
    { scene: 'Library', name: 'Páginara' },
    { scene: 'Arena', name: 'Arenária' },
    { scene: 'Cristalys', name: 'Cristalys' },
    { scene: 'Brasaforte', name: 'Brasaforte' },
    { scene: 'Ambarra', name: 'Âmbarra' },
    { scene: 'Raizalta', name: 'Raizalta' },
    { scene: 'Horava', name: 'Horavã' },
    { scene: 'Coral', name: 'Vila de Coral' },
    { scene: 'Ashes', name: 'Aurora' },
  ],
  more: 'Mais longe…',
  stay: 'Ficar acordado',
};
