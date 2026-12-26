import type { DialogueLine } from '@/core/dialogue/types';
import { HERO } from './chapterOne';

const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const [NAYA, COUNCIL, GIRL, RABIOLA, BIRUTA] = [
  'Naya',
  'Conselho',
  'Menina de Beira',
  'Dona Rabiola',
  'Capitão Biruta',
];

export const skyLabels = {
  leave: 'Descer para Brasaforte',
  climb: 'Subir na balsa de pipas até Altoraio',
  box: 'Abrir a caixa do Viajante',
  jump: 'Pular atrás do dragão',
  beira: 'Atravessar para Beira',
  back: 'Voltar para Altoraio',
  islet: 'Pegar o que o vento guardou',
};

/** Assim que o herói pisa no cais. */
export const arrest = [
  say(BIRUTA, 'Parado aí! Essa luz. Eu conheço essa luz.'),
  say(BIRUTA, 'Em nome do Conselho de Altoraio, você está preso.'),
  say(NAYA, 'Preso? A gente chegou faz dez segundos!'),
];

export const trial = {
  charge: [
    say(COUNCIL, 'A luz é a mesma. O senhor derrubou uma ilha.'),
    say(HERO, 'Eu nunca estive aqui.'),
    say(COUNCIL, 'Foi exatamente isso que o senhor disse da outra vez.'),
    say(COUNCIL, 'Há cem anos, um viajante prometeu segurar uma ilha que caía.'),
    say(COUNCIL, 'Pegou o pedaço da Estrela e foi embora. A ilha caiu com gente em cima.'),
    say(COUNCIL, 'Alguém fala pelo réu?'),
  ],
  steps: [say(NAYA, 'Eu falo. Hoje eu sou advogada. O chapéu ajuda.')],
  /** Ela é brilhante. E sabe coisas demais. */
  defense: [
    say(NAYA, 'Senhores do Conselho. Vamos voltar àquela manhã.'),
    say(NAYA, 'O vento vinha do sul. Forte. As pipas todas apontavam para o mesmo lado.'),
    say(NAYA, 'A corrente estalou três vezes antes de partir. Três. Dava tempo de correr.'),
    say(NAYA, 'E o homem que saiu andando usava um casaco azul, com um remendo no cotovelo.'),
    say(NAYA, 'Olhem para esta criatura aqui. Cadê o casaco? Cadê o remendo? Cadê os cem anos?'),
    say(NAYA, 'Os senhores não querem justiça. Querem que alguém finalmente olhe para trás.'),
  ],
  verdict: [
    say(COUNCIL, '...'),
    say(COUNCIL, 'O réu está livre. E a fiança dele já estava paga desde ontem.'),
    say(HERO, 'Ontem eu nem tinha chegado.'),
    say(COUNCIL, 'Quem pagou não quis deixar o nome. Deixou isto na mesa.'),
    say('', 'Uma pena de coruja.'),
    say(COUNCIL, 'Mas a caixa de cartas dele continua no Ninho de Pipa. Alguém devia ler.'),
  ],
  wins: [say(NAYA, 'Ganhei! Nunca ganhei nada! Quer dizer. Ganhei um peixinho dourado uma vez.')],
};

export const councilTalks = [
  say(COUNCIL, 'O senhor está livre. As cartas, não. Elas esperam no Ninho de Pipa, a oeste.'),
];
export const councilThanks = [
  say(COUNCIL, 'Cem anos de ata, e hoje eu escrevi uma linha nova: “Desta vez, ele olhou”.'),
];

export const rabiolaTalks = {
  first: [
    say(RABIOLA, 'Aqui as crianças mandam carta para quem foi embora. Amarram na pipa e soltam.'),
    say(RABIOLA, 'Quando ninguém recebe, a carta volta. A gente guarda.'),
    say(RABIOLA, 'Aquela caixa ali é só de um. Cem anos de cartas. Pode ler quantas quiser.'),
  ],
  after: [
    say(RABIOLA, 'As primeiras são bravas, não são? Depois a raiva cansa. A saudade, não.'),
    say(RABIOLA, 'Tem uma menina de Beira te esperando na ilha do leste. Ela viu alguma coisa.'),
  ],
  told: [
    say(RABIOLA, 'Hoje nenhuma pipa voltou. Nenhuma. Sabe há quanto tempo isso não acontece?'),
  ],
};

/** Da mais antiga para a mais nova. As primeiras são bravas. As últimas perguntam se ele está bem. */
export const LETTERS: readonly string[] = [
  'VOCÊ É UM MENTIROSO. Minha casa era do lado da corrente.',
  'Meu pai disse que você segurou por um minuto. Um minuto! E depois olhou para a luz.',
  'Eu te odeio. Desenhei você caindo. Ficou ruim porque eu não sei desenhar mão.',
  'Todo dia eu olho para baixo para ver se dá para ver a ilha. Não dá.',
  'Hoje fiz dez anos. Era para ter bolo na praça velha. Não tem mais praça velha.',
  'A professora disse que você deve ter tido um motivo. Qual?',
  'Minha avó era criança quando você passou. Ela diz que você contava piada.',
  'Ninguém mais escreve para esta caixa. Eu achei triste. Oi.',
  'Você tem frio aí onde você está? Aqui tem muito vento.',
  'ALGUÉM RESPONDEU! A letra é horrível. Só diz: “tem frio. tem muito frio.” A professora acha que é trote.',
  'Eu pus uma linha nova na pipa, mais comprida. Vai ver as outras eram curtas.',
  'Não precisa explicar nada. Só queria saber se você está bem.',
  'Se você voltar, bate na porta azul. A gente guarda um prato.',
];
export const letterChoice = {
  more: 'Ler mais uma',
  stop: 'Guardar as cartas',
  end: 'A caixa acabou. No fundo dela, alguém escreveu com giz: “aqui cabe mais uma”.',
};

export const girlTalks = {
  before: [
    say(GIRL, 'Você é o da caixa?'),
    say(GIRL, 'Eu moro em Beira. É o que sobrou da ilha que caiu. Cabe em cinco casas.'),
    say(GIRL, 'O dragão está roendo a nossa corrente. Ele não tem asa. Ele só cai, o tempo todo.'),
    say(GIRL, 'Para falar com ele, tem que cair junto.'),
  ],
  again: [say(GIRL, 'É por aqui. Não olha para baixo. Quer dizer. Olha. É só para baixo que tem.')],
  after: [
    say(GIRL, 'A minha avó vai fazer bolo. Fica para o bolo. Todo mundo sempre vai embora antes.'),
  ],
};

export const dragonLines = {
  enters: [say(NAYA, 'Você vai PULAR? Eu fico! Alguém tem que ficar com o mapa! CUIDADO!')],
  bolts: [
    say('', 'Os raios pulam de ilha em ilha. Vire o corpo para o dragão, e o raio vai junto.'),
  ],
  falls: [
    say(GIRL, 'A CORRENTE! BEIRA ESTÁ CAINDO!'),
    say('', 'De um lado, o pedaço da Estrela. Do outro, a vila.'),
  ],
  /** Foi pela vila primeiro: o dragão traz o pedaço. */
  curious: [
    say('', 'O dragão deu uma volta. Deu outra.'),
    say('', 'Encostou o focinho na sua mão e largou o pedaço da Estrela, com cuidado.'),
  ],
  late: [say('', 'Deu tempo. Por pouco. Duas casas não aguentaram, mas não tinha ninguém dentro.')],
};

/** Em Beira. Ninguém morre neste capítulo. */
export const beiraLines = {
  looked: [
    say(GIRL, 'Você olhou para trás.'),
    say(HERO, 'Olhei.'),
    say(GIRL, 'A minha avó disse que o outro não olhou.'),
  ],
  broken: [say(GIRL, 'A casa da Dona Lufa quebrou. Ela disse que a vista ficou melhor.')],
  letter: [
    say('', 'Uma carta caiu no seu colo. Papel velho, letra de criança.'),
    say('', '“Irmão, o bolo queimou de novo. Volta logo. M.”'),
    say(NAYA, 'De quem é?'),
    say(HERO, 'Não sei. Mas eu conheço essa letra.'),
  ],
  glide: {
    title: 'Planar',
    text: 'No ar, segure {[jump]|o botão de pular}: uma pipa segura você.',
  },
};

export const skyTalks: Record<string, readonly (readonly string[])[]> = {
  biruta: [
    ['Sem ressentimento, hein? Prender é o meu jeito de dar bom-dia.'],
    ['Cada corrente dessas tem um nome. Esta aqui é a Judite. Fala oi para a Judite.'],
  ],
  zefa: [
    ['Eu mandei uma pipa para o meu primo que mudou para a ilha do lado. Dá para ver ele daqui.'],
    ['Oi, primo! ...Ele acenou. Viu? Funciona.'],
  ],
  garoa: [
    ['Aqui ninguém pergunta se vai chover. A gente pergunta se vai chover PARA CIMA.'],
    ['Aquela ilhota solta, a nordeste? Só chega lá quem sabe cair devagar.'],
  ],
};

export const isletFind = 'Uma pipa velha, com um bilhete: “Para quem aprendeu a cair devagar”.';
