/** Vozes de quem ainda não tem nome na tela. */
export const TRAVELER = 'Viajante';
export const GIRL = 'Menina';
export const GODDESS = 'Deusa';
export const FISHER = 'Pescador';

/**
 * As lembranças do Viajante. A história dele volta aos poucos, uma por vez, e o herói só entende
 * de quem são na última batalha.
 */
export type MemoryId = 'farewell' | 'calling' | 'hunger' | 'water' | 'lie' | 'gate';

export const memoryLines = {
  /** A abertura do jogo: ele parte e promete voltar. */
  farewell: {
    when: 'Cem anos atrás',
    wait: 'Espera!',
    question: 'Você volta?',
    always: 'Eu sempre volto.',
    promise: 'Promete?',
    promised: 'Prometo. Guarda um pedaço de bolo para mim.',
  },
  /** Depois do Rei Gosma: ele era só um padeiro quando a luz caiu no quintal. */
  calling: {
    burnt: 'Queimou de novo!',
    crust: 'Não queimou. É casquinha crocante.',
    what: 'O que é isso?',
    anyone: 'Alguém me ouve?',
    closed: 'Moça, a padaria já fechou.',
    kind: 'Preciso de alguém gentil.',
    only: 'Gentil eu sou. Só não sei fazer mais nada.',
  },
  /** Depois da árvore-mãe: a primeira vez que ele não quis soltar a luz. */
  hunger: { more: 'Só mais um pouco...' },
  /** Depois de Azhar: o dia mais feliz da vida dele. */
  water: {
    shout: 'CHUVA! ESTÁ CHOVENDO!',
    statue: 'A gente vai fazer uma estátua sua!',
    nose: 'Capricha no nariz.',
    crying: 'Você está chorando?',
    rain: 'É a chuva, ué.',
    keep: 'Se desse para guardar um dia só, um, da vida inteira... eu guardava este.',
  },
  /** Na Vila de Coral: a primeira mentira, pequena, para não preocupar ninguém. */
  lie: {
    late: 'Ainda por aqui? A maré já vai virar.',
    view: 'Só vim ver o pôr do sol. Dizem que este é de graça.',
    eyes: 'Seus olhos estão inchados.',
    salt: 'É o sal.',
    ask: 'Ei. Está tudo bem?',
    lie: 'Está! Está tudo ótimo.',
    fine: 'Então está bem. Boa noite, meu amigo.',
    night: 'Boa noite.',
  },
  /** Na metade do jogo: a porta onde tudo termina. Corta antes de ela abrir. */
  gate: { here: 'É aqui.' },
} as const;

/** O que o herói diz antes de toda lembrança, logo antes de desmaiar. */
export const faintLines = ['Ah... minha cabeça dói...', 'Acho que eu vou...'] as const;

export interface Awakening {
  /** Quem está em volta quando ele acorda, pelo id do morador, e o que diz. Vazio, ele acorda sozinho. */
  helpers: readonly { id: string; text: string }[];
  /** O que o herói diz ao se levantar. */
  reply: readonly string[];
}

/** Como o herói acorda de cada lembrança. A abertura fica de fora: nela ele ainda nem existe. */
export const awakenings: Partial<Record<MemoryId, Awakening>> = {
  calling: {
    helpers: [],
    reply: [
      'Cheiro de pão queimado...',
      'Ei, você também viu is... Ah. É verdade. Não tem mais ninguém aqui.',
    ],
  },
  water: {
    helpers: [
      { id: 'nuri', text: 'Acordou! Acordou! Você caiu no meio da poça, {nome}!' },
      { id: 'kadir', text: 'Está tudo bem? Fale comigo. Quer chá? Alguém traga chá!' },
      {
        id: 'samir',
        text: 'Deixem respirar. Eu conheço essa cara. Já vi alguém chorar assim, nesta praça, nesta chuva.',
      },
    ],
    reply: [
      'Tinha gente dançando. Uma cidade inteira.',
      'Essa pessoa... era boa. Era boa de verdade. O que foi que aconteceu com ela?',
    ],
  },
  lie: {
    helpers: [
      {
        id: 'nacar',
        text: '{nome}! Abre o olho! Eu só fiz uma pergunta! Era só dizer sim ou não!',
      },
      {
        id: 'baiacu',
        text: 'Ninguém entra em pânico! EU NÃO ESTOU EM PÂNICO! Eu incho assim sempre!',
      },
      {
        id: 'madreperola',
        text: 'Respire devagar. Agora me diga, sem pressa. Está tudo bem?',
      },
    ],
    reply: [
      '...Não. Acho que não está.',
      'Alguém fez essa mesma pergunta, uma vez. E a pessoa sorriu. Eu conheço esse sorriso.',
      'Ela só precisava ter dito a verdade. Só isso.',
    ],
  },
  hunger: {
    helpers: [
      { id: 'tico', text: 'Abriu os olhos! {nome}! Está me ouvindo? Quantos dedos tem aqui?' },
      { id: 'ysolde', text: 'Devagar. Você caiu de repente, sem ninguém encostar. Está tudo bem?' },
      { id: 'olma', text: 'Isso não é doença, minha rainha. Isso é saudade.' },
    ],
    reply: [
      'Eu vi alguém... segurando uma luz. Não queria soltar.',
      'Parecia uma lembrança. Mas não é minha. Ou é?',
    ],
  },
};

/**
 * Lembranças pequenas, sem desmaio: uma frase do Viajante que atravessa a cabeça do herói e some.
 */
export const glimpses = {
  turtle: 'Devagar também chega, viu? Só não conta para ninguém que eu dormi no caminho.',
  bread: 'Não queimou. É casquinha crocante.',
  mirror: 'Volto com a chuva. Prometo. Eu sempre volto.',
  statue: 'Uma estátua? Minha? Olha só, fizeram o nariz torto!',
} as const;

export type GlimpseId = keyof typeof glimpses;
