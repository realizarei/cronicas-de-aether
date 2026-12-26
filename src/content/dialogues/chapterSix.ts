import type { DialogueLine } from '@/core/dialogue/types';
import { HERO } from './chapterOne';

const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const [NAYA, IGNEA, BELLS, FOLE] = ['Naya', 'Forjamestra Ígnea', 'Sineira Cinira', 'Seu Fole'];

export const igneaTalks = {
  arrive: [
    say(IGNEA, 'Visita! Entra, entra! Eu daria a mão, mas só tenho uma, e está ocupada!'),
    say(HERO, 'O que aconteceu com...'),
    say(IGNEA, 'O outro braço? EMPRESTEI! HA!'),
    say(IGNEA, 'Para um sujeito com essa sua luz. Ele não devolveu.'),
  ],
  /** Depois do silêncio em que ela não ri. */
  work: [
    say(IGNEA, '...ENFIM! Arma! Todo mundo que sobe aqui quer arma! Ninguém nunca quer um garfo!'),
    say(
      IGNEA,
      'Para furar sombra, só com o fogo da forja velha. Fica ali a oeste. Tem um porteiro.',
    ),
    say(IGNEA, 'Ele MORDE! Eu avisei! Com uma mão só, mas avisei! HA!'),
  ],
  heard: [
    say(IGNEA, 'A forja velha! A OESTE! E volta com os dois braços, que eu não tenho reserva! HA!'),
  ],
  dog: [
    say(IGNEA, 'Ele... ABANOU O RABO? Esse cachorro arrancou a bota de três prefeitos!'),
    say(
      IGNEA,
      'Antes de descer, passe em Cinzal, ali a leste. Escute os sinos. É o costume da casa.',
    ),
  ],
  bells: [
    say(IGNEA, 'O fogo velho sumiu da fornalha. Quem levou foi o Rei Escória, lá na cratera.'),
    say(
      IGNEA,
      'Ele veste tudo o que cai no chão. Armadura, panela, balde. Tudo o que perdeu o dono.',
    ),
    say(IGNEA, 'Arranque uma peça e pegue ANTES dele. O que ele veste, você também veste.'),
  ],
  told: [
    say(IGNEA, 'O golpe novo está afiado? ÓTIMO! Agora aponta para lá! LÁ! Eu só tenho esta mão!'),
  ],
};

/** O cão de pedra e brasa, que ataca todo mundo. */
export const houndLines = {
  gate: [say('', 'Há cem anos ele espera ali. Ninguém passou daquela porta.')],
  joins: [say(HERO, '...Oi?'), say('', 'Na coleira tem uma plaquinha gasta: “Carvão”.')],
  pet: [
    'Ele fecha os olhos. Faísca de alegria não queima.',
    'O rabo derruba tudo o que estiver perto.',
  ],
  lying: 'Carvão. Sai da frente. CARVÃO.',
};

/** No acampamento. */
export const campLines = {
  growl: [say('Carvão', 'Grrrrrr...')],
  hat: [say(NAYA, 'Acho que ele não gosta de chapéu.')],
  fole: [say(FOLE, 'Esse aí rosnava até para a chuva, menina! Liga não!')],
};

export const bellTalks = {
  first: [
    say(BELLS, 'Em Cinzal, cada morto tem um sino. De vidro, com as próprias cinzas dentro.'),
    say(
      BELLS,
      'Quando venta, eles contam como foi o dia. É um costume. Não precisa chorar. Pode, se quiser.',
    ),
    say(BELLS, 'Aquele ali, no fundo, nunca tocou. Está vazio. O nome é Téo.'),
    say(HERO, 'Téo?'),
    say(BELLS, 'O pai mandou fazer e foi embora para uma vila pequena. Um ferreiro. Bram.'),
    say(BELLS, 'Sino vazio é sino errado. Se não tem cinza, menino pode estar vivo.'),
  ],
  news: say(BELLS, 'Eu posso mandar um pássaro para esse Bram. O que eu escrevo?'),
  answers: ['Que o sino está vazio.', 'Nada, até ter certeza.'],
  sent: [say(BELLS, 'Vai chegar hoje mesmo. Pássaro de ferro voa rápido e não come nada.')],
  waits: [say(BELLS, 'Também é uma resposta. Esperança dói mais que martelo.')],
  gone: [
    say(HERO, 'Ele... não vai receber notícia nenhuma.'),
    say(
      BELLS,
      'Então eu penduro um sino para ele do lado. Vazio, vazio, os dois. Até alguém achar o menino.',
    ),
  ],
  after: [say(BELLS, 'Hoje eles estão alegres. Escuta.')],
};

export const slagLines = {
  enters: [say(IGNEA, 'Lá embaixo, {nome}! O que cair no chão é de quem pegar primeiro!')],
  flood: [say(IGNEA, 'A LAVA! O chão vai afundar! Olha onde pisa!')],
  bare: [say(IGNEA, 'Acabou a lata! Agora é só ele! CARVÃO, PEGA!')],
  names: [
    say(IGNEA, 'Este era do Rufo. Fazia careta para a comida e comia tudo.'),
    say(IGNEA, 'Tilda. Brasino. A Nena, que cantava martelando.'),
    say(IGNEA, 'Todo mundo aqui confiou num sujeito que disse: “Eu volto já.”'),
  ],
  arm: [
    say(IGNEA, 'Se um dia eu encontrar aquele sujeito, eu quero o braço de volta.'),
    say(HERO, 'E se ele pedisse desculpas?'),
    say(IGNEA, 'Aí eu ia querer o braço e a desculpa.'),
  ],
};

export const lodgeLines = {
  wakes: [say('Carvão', '...')],
  bed: [say('', 'A cama está arrumada. Esticada, sem uma dobra. Fria.')],
  bread: [say(NAYA, 'Acordei cedo!'), say(NAYA, 'Pão quente! Come, come. Eu já comi.')],
};

export const brasaTalks: Record<string, readonly (readonly string[])[]> = {
  fole: [
    [
      'Se a corrente range, está tudo bem. Se PARA de ranger, aí você corre.',
      'Eu sopro a forja faz trinta anos. O segredo é não rir com a boca cheia de ar.',
    ],
    ['Hoje está fresquinho. Só derreteu uma cadeira.'],
  ],
  fagulha: [
    [
      'Armas novas, quase sem uso! O dono desistiu de brigar no meio da briga.',
      'Esse martelo bate sozinho. Bate em qualquer um. Por isso o desconto.',
    ],
    ['Não encosta no balcão! Está quente. Tudo está quente. Eu estou quente.'],
  ],
  faisquinha: [
    [
      'Minha mãe diz que lá embaixo tem um rei que mora numa pilha de lata.',
      'Eu queria um cachorro que solta faísca. Você tem MUITA sorte.',
    ],
    ['Posso segurar o rabo dele? Só um pouquinho?'],
  ],
};

export const brasaLabels = {
  gate: 'Chegar perto da porta',
  teo: 'Olhar o sino vazio',
  bell: 'Escutar o sino',
  lift: 'Descer até a cratera',
  hound: 'Carvão',
  leave: 'Voltar para Aurora',
};
export const bellSounds = [
  '“Hoje eu acertei o ponto do pão.”',
  '“Alguém deu milho para as galinhas?”',
  '“Eu disse que a corrente aguentava.”',
  '“Boa noite. Apaga a luz.”',
  '“Foi um dia bom. Podia ter durado mais.”',
];
export const houndChoices = ['Fazer carinho', 'Jogar o osso'];
