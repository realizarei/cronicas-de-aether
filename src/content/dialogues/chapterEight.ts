import type { DialogueLine } from '@/core/dialogue/types';
import { GUIDE, HERO } from './chapterOne';

const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const [NAYA, HORA, OTTO, MIMIC] = ['Naya', 'Regente Hora', 'Otto', 'Mímica'];

export const clockLabels = {
  climb: 'Seguir na balsa até Horavã',
  leave: 'Voltar para Altoraio',
  tower: 'Subir a torre',
  mimic: 'Encarar Mímica',
  breakfast: 'Tomar café com a Hora',
};

/** As manhãs. A cidade inteira esquece. */
export const mornings = {
  first: [
    say('', 'O sino da torre toca oito vezes.'),
    say(NAYA, 'Olha! Uma cidade que é um relógio! Será que ela atrasa?'),
  ],
  second: [
    say('', 'O sino da torre toca oito vezes.'),
    say(NAYA, 'Olha! Uma cidade que é um relógio! Será que ela atrasa?'),
    say(HERO, 'Naya. A gente já viveu este dia. O relojoeiro cai da torre no fim da tarde.'),
    say(NAYA, 'O quê? Sério? Eu não lembro de nada!'),
    say('', 'Na sua mochila há um curativo que não estava lá. E um bilhete, sem nome.'),
    say('', '“Você rola sempre para o mesmo lado. Vai morrer disso.”'),
  ],
  third: [
    say('', 'O sino da torre toca oito vezes.'),
    say(NAYA, 'Olha! Uma cidade que é um relógio! Será que ela a...'),
    say(HERO, 'Atrasa? Não. Ela repete. O nome dele é Otto. Ele morre toda tarde.'),
    say(NAYA, 'O quê? Sério? Eu não lembro de nada!'),
    say('', 'A escada da torre está fechada por caixas. Hoje, só pela ponte do leste.'),
  ],
};

export const ottoTalks = {
  first: [
    say(
      OTTO,
      'Oito e três! Você chegou às oito e três. Eu gosto de gente que chega em número ímpar.',
    ),
    say(OTTO, 'A minha filha governa a cidade. Tem sete anos. Governa melhor do que eu conserto.'),
    say(OTTO, 'No fim da tarde eu subo para dar corda no relógio grande. Venha ver!'),
  ],
  second: [
    say(HERO, 'Hoje não. Não suba na torre hoje.'),
    say(OTTO, 'Não subir? Mas a corda... Você está com uma cara muito séria.'),
    say(
      OTTO,
      'Está bem. Fico na loja. Tem um relógio de parede enorme aqui precisando de carinho.',
    ),
  ],
  third: [
    say(OTTO, 'Sentar no banco da praça? Longe da torre, longe da loja, longe de tudo?'),
    say(OTTO, 'Você é a segunda pessoa que me pede isso. A outra tinha sete anos.'),
  ],
  notYet: [say(OTTO, 'Um minuto! Estou no meio de um tique. Já, já faço o taque.')],
};

export const horaTalks = {
  first: [
    say(HORA, 'Eu sou a Regente. Pode falar normal, eu já sei fazer conta de vezes.'),
    say(HORA, 'Você tem uma luz igual à do meu relógio. Eu comparei. Noventa e nove por cento.'),
    say(HORA, 'Vá embora antes da meia-noite. É um conselho. De Regente.'),
  ],
  second: [
    say(HORA, 'Você lembra de mim. Está com cara de quem lembra.'),
    say(HORA, 'Se quiser tentar, tente. Ele está na loja.'),
  ],
  /** Depois do segundo dia. */
  tried: [
    say(
      HORA,
      'Não adianta. Eu já tentei de mil e duzentos jeitos. Aí eu parei de contar. Eu NUNCA paro de contar.',
    ),
    say(HORA, 'Quando dá certo, ele morre de outra coisa.'),
  ],
  /** Depois do terceiro. */
  confesses: [
    say(HORA, 'Fui eu que pedi.'),
    say(HORA, 'Um homem com uma luz passou aqui. Eu disse: não deixa amanhã chegar.'),
    say(
      HORA,
      'Ele prendeu o dia e deixou um pedaço da luz no meu pulso. Só quem carrega um lembra.',
    ),
    say(HORA, 'Mais ninguém nesta cidade tem ontem. Só eu. E agora você.'),
  ],
};

export const falls = {
  first: [
    say('', 'Cinco da tarde. Lá no alto, Otto se estica para alcançar a última corda.'),
    say(HORA, 'PAI!'),
  ],
  second: [
    say('', 'Cinco da tarde. Otto está na loja, longe da torre.'),
    say('', 'O relógio de parede se solta.'),
  ],
  /** Tudo deu certo. */
  third: [
    say(
      '',
      'Cinco da tarde. O carro não desceu a ladeira. A lâmpada não caiu. A torre está fechada.',
    ),
    say(OTTO, 'Cinco e um! Olha só. Eu nunca tinha visto como a praça fica bonita às cinco e um.'),
    say('', 'Ele sorri. Põe a mão no peito. E fecha os olhos, como quem cochila.'),
  ],
  late: [
    say('', 'Cinco da tarde. Não deu tempo de avisar todo mundo.'),
    say('', 'Desta vez foi o carro, na ladeira.'),
  ],
  midnight: say('', 'Meia-noite. Os ponteiros param. E começam a andar para trás.'),
};

/** O que cada um precisa ouvir no terceiro dia. */
export const warnings: Record<string, readonly DialogueLine[]> = {
  pendulo: [
    say(HERO, 'Calce a roda do seu carro. Agora.'),
    say('Seu Pêndulo', 'Ora, ela nunca... Opa. Está solta mesmo! Como você sabia?'),
  ],
  corda: [
    say(HERO, 'A lâmpada em cima do banco vai cair às cinco.'),
    say('Dona Corda', 'Aquela? Vou descer ela já. Você trabalha com lâmpada?'),
  ],
  ponteiro: [
    say(HERO, 'Ninguém sobe na torre hoje. Ordem da Regente.'),
    say('Guarda Ponteiro', 'Ordem da Regente é ordem. Mesmo quando ela pede sorvete no almoço.'),
  ],
};
export const townTalks: Record<string, readonly (readonly string[])[]> = {
  pendulo: [
    ['Bom dia! Primeira vez em Horavã?', 'Aqui todo dia é um bom dia. Sempre o mesmo, aliás.'],
  ],
  corda: [['Eu dou corda nas lâmpadas. Uma por uma. Nunca chego na última antes de escurecer.']],
  ponteiro: [['Passou das oito, não passou das nove. Está tudo em ordem.']],
};
export const newDayTalks: Record<string, readonly (readonly string[])[]> = {
  pendulo: [['Hoje choveu! Assim, do nada! Ninguém estava esperando! NINGUÉM ESTAVA ESPERANDO!']],
  corda: [['Eu cheguei na última lâmpada. Não sabia que ela era azul.']],
  ponteiro: [['Passou das nove. Eu não sei o que faço quando passa das nove. Estou adorando.']],
};

/** Ninguém ali tem ontem. */
export const slip = {
  line: say(NAYA, 'Vamos pela ponte? Ontem a escada estava bloqueada.'),
  answers: ['Ninguém aqui tem ontem.', 'Vamos.'],
  accused: [say(NAYA, '...')],
  notices: [say(NAYA, 'Ah. Eu falei “ontem”, não foi?')],
  drops: [say(NAYA, 'Que pena. Eu gostava de como você olhava para ela.')],
  truth: [
    say(HERO, 'Desde quando?'),
    say(MIMIC, 'Desde a praia. Você me contou onde ficava a fonte. Você foi tão gentil.'),
  ],
};

export const mimicLines = {
  again: [say(MIMIC, 'De novo? Quem você quer que eu seja desta vez?')],
  enters: [
    say(MIMIC, 'O patrão paga bem. Olha: um pedaço da Estrela, só meu.'),
    say(MIMIC, 'Era por isso que eu lembrava do ontem. Que bobagem a minha.'),
    say(
      MIMIC,
      'Fingir é fácil. Você diz que está tudo ótimo, e ninguém pergunta de novo. Aprendi com ele.',
    ),
  ],
  crowd: [say(MIMIC, 'Olha quanta gente com medo. Uma delas sou eu. Qual você machuca?')],
  wrong: [
    'Ai! Que maldade. Esse era de verdade.',
    'Obrigada. Eu estava cansada.',
    'Errou. Delícia.',
  ],
  guide: 'Você demorou... por que você não veio me buscar?',
  end: [say(MIMIC, 'Este eu não copiei de você.'), say(MIMIC, 'Copiei do patrão.')],
  /** Os rostos e as lições falsas. */
  lessons: ['Role!', 'Pule!', 'Ataque!', 'Agora!'],
};
/** O detalhe que o jogador conhece, e que ela esquece. */
export const details: Record<string, string> = {
  maelis: 'A Maelis nunca larga a lanterna.',
  bram: 'O Bram tem uma queimadura no braço.',
  duda: 'A Duda não tira a coroa de papel.',
};

export const midnightLines = {
  before: [
    say(HORA, 'Ela se foi. A moça dos rostos.'),
    say(HORA, 'Falta quem segura o dia. Mora lá em cima, no relógio. Fui eu que dei corda.'),
    say(HORA, 'Se você ganhar, amanhã chega. Se amanhã chegar...'),
    say(HORA, 'Vai logo. Antes que eu mande você não ir.'),
  ],
  rewinds: [
    'De novo.',
    'Outra vez.',
    'Eu ainda tenho tempo.',
    'Todo o tempo.',
    'Só mais um pouco.',
  ],
  last: 'Todas as voltas, ao mesmo tempo.',
};

/** Deixar ir. */
export const goodbye = {
  rope: [
    say('', 'Para o tempo andar, Hora precisa soltar a corda.'),
    say(OTTO, 'Foram cem anos de café da manhã, filha. Eu nem gosto tanto assim de café.'),
    say(HORA, 'Eu não quero.'),
    say(OTTO, 'Eu sei.'),
  ],
  morning: [
    say(HORA, 'Hoje eu faço oito.'),
    say(HORA, 'Amanhã tem café. Eu não sei fazer. Você vem?'),
  ],
  answers: ['Eu volto.', 'Não sei se dá.'],
  map: [
    say('', 'No bolso do casaco que Mímica usava há um mapa rabiscado, cheio de erros.'),
    say('', 'No canto, um peixinho. É da Naya. A de verdade.'),
    say('', '“Frio. Tem mais gente aqui embaixo. {nome}, é aqui.”'),
  ],
  prize: {
    title: 'Dois segundos',
    text: '{Aperte [rewind]|Toque no relógio} numa luta para voltar dois segundos. Uma vez por luta.',
  },
};
export const horaAfter = [say(HORA, 'Hoje eu já aprendi três coisas. Nenhuma delas é café.')];
export const breakfast = [
  say('', 'O café é um desastre. Ovo com casca, leite no chão.'),
  say(
    '',
    'Ela pôs três lugares e só percebe depois. Tira o terceiro prato, olha para ele e põe de volta.',
  ),
  say(HORA, 'Pode ser do Carvão.'),
];
export const mimicGuide = GUIDE;
