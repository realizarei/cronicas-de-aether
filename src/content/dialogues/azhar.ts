import type { DialogueLine } from '@/core/dialogue/types';

export const azharTalks = {
  rise: [
    'PEQUENO.',
    'ALGUÉM TIROU A LUZ DO MEU PEITO. FICOU A FARPA. FICARAM TRÊS.',
    'DÓI. QUANDO DÓI, EU MEXO. QUANDO EU MEXO, A CIDADE CAI.',
    'SOBE. TIRA. EU VOU TENTAR FICAR PARADO. NÃO VOU CONSEGUIR POR MUITO TEMPO.',
  ],
  again: ['AINDA DÓI, PEQUENO. SOBE.'],
  mao: ['A MÃO... JÁ NÃO ARDE. SEGURE FIRME. O VENTO AÍ EM CIMA NÃO GOSTA DE NINGUÉM.'],
  ombro: [
    'O OMBRO... EU TINHA ESQUECIDO COMO ERA MEXER O OMBRO.',
    'FALTA UMA. A PIOR. ESTÁ NO MEU OLHO.',
  ],
  testa: ['...', '...silêncio. Escuta. Faz cem anos que eu não ouvia o silêncio.'],
  recognize: [
    'Eu conheço esse pé.',
    'Pediu água para um povo com sede, e eu abri a mão. Pediu mais, e eu abri a outra. Depois pediu o sol.',
    'Eu disse não. Foi a única vez que eu disse não para alguém. Aí veio a luz no peito, e a noite comprida.',
    'Você já subiu em mim antes. O que quer pedir desta vez?',
  ],
  /** A resposta do herói. */
  answer: 'Nada.',
  nothing: ['Nada?', '...Nada.'],
  lieDown: [
    'Desce com cuidado, pequeno. Eu vou me deitar. Devagar, para ninguém derramar o chá.',
    'E diz para o povo da cidade que a mão está aberta de novo. Não precisa pedir.',
  ],
};

export const splinterNames = {
  mao: { title: 'A mão parou de tremer', text: 'O caminho para o braço se abriu.' },
  ombro: { title: 'O ombro relaxou', text: 'O caminho para o rosto se abriu.' },
  testa: { title: 'A última farpa', text: 'Azhar respira sem dor.' },
};

export const rainLines = {
  drop: ['Ei... caiu uma coisa no meu nariz.', 'É ÁGUA! VÓ, ESTÁ CHOVENDO ÁGUA!'],
  kadir: [
    'A cisterna encheu. O lago do Oásis encheu. As fontes do meu avô, que eu achava que eram enfeite, estão jorrando!',
    'Cem anos fingindo que não havia ninguém aí embaixo. A partir de hoje, Âmbarra diz bom dia para ele. Todos os dias.',
    '{nome}, esta cidade nunca diz não a um hóspede. Mas você deixou de ser hóspede. Você é de casa.',
  ],
  /** O tanto de casa que o jogador deixou cair. */
  homes: (fallen: number): string =>
    fallen === 0
      ? 'E nenhuma casa caiu. Nenhuma! Eu senti a cidade inteira prender a respiração, e você foi mais rápido.'
      : fallen === 1
        ? 'Uma casa caiu. Todo mundo saiu a tempo. A família está comigo, no palácio, e já quebrou dois vasos.'
        : `Caíram ${fallen} casas. Todo mundo saiu a tempo. Mas tem gente dormindo no meu salão esta noite, e eu ouvi cada uma cair.`,
  dance: [
    {
      speaker: 'Nuri',
      text: 'Dança! Dança comigo! Ninguém aqui sabe dançar na chuva, então não dá para errar!',
    },
    { speaker: 'Velho Samir', text: 'Eu sei. Só faz cem anos que não pratico.' },
  ],
  /** Na poça, tudo se mexe, menos quem devia. */
  shadow: '...Quantos vieram antes de mim?',
  after: [
    'Chove toda tarde, na hora do chá. Azhar é pontual.',
    'As conchas chegaram com a chuva. Conchas, no deserto! Dizem que vêm de Maravéu, onde a cidade sobe e desce com a maré.',
  ],
};

/** O que chega lá de cima quando ele treme. */
export const cityScreams: readonly DialogueLine[] = [
  { speaker: 'Nuri', text: 'VÓ! O CHÃO ESTÁ ANDANDO!' },
  { speaker: 'Farah', text: 'Segura o varal! Segura o VARAL!' },
  { speaker: 'Sultão Kadir', text: 'Para a praça! Todo mundo para a praça!' },
  { speaker: 'Mestra Dorna', text: 'As vigas não vão aguentar! Anda logo aí embaixo!' },
  { speaker: 'Zuri', text: 'Sai de perto da parede! SAI!' },
  { speaker: 'Velho Samir', text: 'Calma, meu velho. Calma. Já vai passar.' },
];
export const fallScreams: readonly DialogueLine[] = [
  { speaker: 'Farah', text: 'A CASA! A casa caiu! Tem alguém lá dentro?!' },
  { speaker: 'Sultão Kadir', text: 'Mais uma! Tirem as crianças daí!' },
  { speaker: 'Nuri', text: 'Era a casa do meu amigo...' },
  { speaker: 'Mestra Dorna', text: 'Perdemos outra! Eu tirei todo mundo! Continua!' },
  { speaker: 'Zuri', text: 'Não sobrou nada. Não sobrou nada em pé aqui.' },
  { speaker: 'Velho Samir', text: '...Ele está sofrendo, gente. Não é maldade. É dor.' },
];

export const azharLabels = { go: 'Descer até Azhar', drink: 'Beber da poça' };
