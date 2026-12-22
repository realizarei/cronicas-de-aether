import type { TreasureId } from '../maps/oasis';

export const barnabeTalks = {
  ask: [
    'Vela boa, vento bom e nenhuma gota de água. É assim que se navega por aqui.',
    'Quer ir ao Oásis de Sal, {nome}? Eu levo. Só não enjoe, que a areia balança mais que o mar.',
  ],
  back: ['Pronto para voltar a Âmbarra? O vento está de bom humor.'],
};

export const salinaTalks = {
  arrived: [
    'Bem-vinda a bordo, visita! Limpe os pés. O lago está seco, mas o convés, não.',
    'Eu sou a capitã Salina. E isto aqui é um porto. Só falta a água, que saiu faz cem anos e ainda não voltou.',
    'Hoje é a Festa da Cheia. Toda a vila sobe nos barcos, toca o sino e chama o lago pelo nome.',
    'Só que o sino sumiu. E a lanterna. E o leme! De manhã, só o reflexo deles estava no sal.',
    'Olhe bem para o espelho, {nome}. O que aparece nele sem ter nada em cima é o que a gente perdeu.',
  ],
  asked: [
    'Ande pelo espelho e olhe para baixo. Um reflexo sem dono não consegue se esconder.',
    'Faltam o sino, a lanterna e o leme. Sem eles, a Esperança é só madeira.',
  ],
  ready: [
    'O sino. A lanterna. O leme. Os três! Você pescou num lago seco, {nome}. O Tonho vai morrer de inveja.',
    'Chamem todo mundo! A festa começa agora.',
  ],
  finished: [
    'Um dedo de água. Um dedinho! Fazia cem anos que eu não lavava as botas no lago.',
    'Se você for a esse jantar, vá de barriga cheia. E lembre bem de quem você gosta antes de sentar.',
  ],
} as const;

export const treasureLines: Record<TreasureId, { name: string; lines: readonly string[] }> = {
  sino: {
    name: 'O sino da Esperança',
    lines: ['O reflexo se vira para cima, e o sino sai do sal como quem sai da água. Está gelado.'],
  },
  lanterna: {
    name: 'A lanterna de popa',
    lines: ['A lanterna sobe pingando. Pingando o quê, se não há água?'],
  },
  leme: {
    name: 'O leme',
    lines: ['O leme gira uma vez, sozinho, e para na sua mão.'],
  },
};

/** Ao pegar a última peça, o reflexo do herói demora a ir embora. */
export const reflectionLines = [
  'Você dá um passo para trás. O seu reflexo, não.',
  'Ele olha para o barco grande, como quem espera alguém descer.',
];

export const festivalLines = {
  gather: [
    'Povo do lago! Faz cem anos que a gente chama, e faz cem anos que ele não responde.',
    'E daí? Quem espera também pode fazer festa. No três!',
  ],
  call: 'LAGO! VOLTA PRA CASA!',
  hush: ['...'],
  mare: [
    'Capitã... o chão está molhado.',
    'O CHÃO ESTÁ MOLHADO!',
    'É assim? É assim que é? Ela faz cosquinha!',
  ],
  salina: [
    'Isso não é o lago. É um dedinho de água. Só um dedinho.',
    'Então por que é que eu estou chorando, hein?',
  ],
  ondina: ['Tonho! Tonho, você precisa ver! Meu velho, a água vol...'],
  tonho: [
    'Boa noite, moça. Que festa bonita. A senhora é daqui?',
    'Eu fui jantar. Comi tão bem. Acho que eu tinha vindo buscar alguém para ir comigo. Não lembro quem.',
  ],
  ondinaAfter: ['Sou eu, Tonho. Sou eu. Quarenta e dois anos, seu bobo... sou eu.'],
  invitation: [
    'Um convite igual ao seu. A mesma letra G. Ele não foi o primeiro a ir, e ninguém voltou inteiro.',
    'Descubra quem está servindo esse jantar, {nome}. E traga o Tonho de volta para a mulher dele.',
  ],
};

export const oasisLabels = {
  board: 'Embarcar no barco de areia',
  back: 'Voltar para Âmbarra',
  pick: 'Pegar o reflexo',
};
