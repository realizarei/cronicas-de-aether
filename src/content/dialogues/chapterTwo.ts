import type { DialogueLine } from '@/core/dialogue/types';
import { GUIDE, HERO } from './chapterOne';

const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const [NAYA, YSOLDE, TOREN, DARA, MASTER, MOTHER] = [
  'Naya',
  'Rainha Ysolde',
  'Capitão Toren',
  'Dara',
  'Titereiro',
  'Árvore-mãe',
];

/** A chegada: Naya cai de um cogumelo em cima do guia. */
export const nayaFalls = {
  landing: [say(GUIDE, 'Viu esse pouso? Perfeito. Nem despenteou.')],
  crash: [
    say(NAYA, 'Desculpa! Desculpa! Eu mirei no cogumelo!'),
    say(GUIDE, 'Eu pareço um cogumelo?'),
    say(NAYA, 'De cima? Muito.'),
    say(NAYA, 'Eu sou a Naya! Estou desenhando o mapa de Aether inteiro.'),
    say(NAYA, 'Hoje eu só me perdi quatro vezes.'),
    say(HERO, 'E ainda é cedo.'),
    say(NAYA, 'Né? Dia bom! A rainha fica lá em cima, no pé da árvore. É só ir pulando.'),
  ],
};

/** A lenda, contada pela primeira vez. É a mentira que todo mundo repete. */
export const legend = [
  say(
    YSOLDE,
    'Então os cogumelos trouxeram alguém. Eu sou Ysolde, e esta cidade é tudo o que restou do meu povo.',
  ),
  say(YSOLDE, 'Vejo um pedaço da Estrela em você. Brilha mais do que deveria.'),
  say(
    YSOLDE,
    'Há cem anos, alguém com a sua luz passou por aqui. O Viajante. Juntou todos os pedaços da Estrela.',
  ),
  say(
    YSOLDE,
    'E o Devorador o matou por causa deles. É o que acontece com quem brilha demais, {nome}.',
  ),
  say(GUIDE, 'Grande, escuro, com luzes no peito?'),
  say(YSOLDE, 'Vocês o viram?'),
  say(GUIDE, 'Não. Imagina. Perguntei por perguntar.'),
  say(YSOLDE, 'Outro pedaço caiu aqui. A terra o engoliu, e a árvore-mãe não dorme desde então.'),
  say(YSOLDE, 'Vá ao templo de Mirwen, a oeste, e reze. Em Raizalta, só ouvimos quem ela ouviu.'),
];

/** Toren conta os que ficaram, e o jogador escolhe o que dizer. */
export const torenPromise = {
  tells: [
    say(TOREN, 'A rainha deixou? Então está decidido.'),
    say(TOREN, 'Desci com seis. Fui o único a subir. Não contei para ninguém. Tenho vergonha.'),
    say(TOREN, 'Cinco dos meus ainda estão lá: Elva, Runo, Pico, Sanna e Dara.'),
  ],
  asks: say(TOREN, 'Você traz os cinco?'),
  answers: ['Eu trago os cinco.', 'Não sei se dá.'],
  yes: [
    say(TOREN, 'Não diga isso só para me consolar.'),
    say(GUIDE, 'A gente não consola ninguém. A gente é péssimo nisso.'),
    say(TOREN, 'O poço é todo seu. É fundo, mas a seiva amortece.'),
  ],
  no: [
    say(TOREN, 'Obrigado por não mentir.'),
    say(TOREN, 'O poço é todo seu. É fundo, mas a seiva amortece.'),
  ],
  kept: [
    say(TOREN, 'Contei duas vezes para ter certeza. Cinco.'),
    say(TOREN, 'Você disse que trazia, {nome}. E trouxe. Eu nunca vou esquecer disso.'),
  ],
  missing: [
    say(TOREN, 'Contei duas vezes para ter certeza. Falta gente.'),
    say(TOREN, 'O poço continua aberto, {nome}. Se ainda houver tempo.'),
  ],
};

/** Naya e o guia procuram Cantiga. Os três se perdem juntos. */
export const wrongWay = {
  asks: [
    say(NAYA, 'Vocês sabem onde fica Cantiga?'),
    say(GUIDE, 'Claro. Eu sou guia.'),
    say(NAYA, 'Ah, ótimo. Eu sou cartógrafa.'),
  ],
  temple: [
    say(HERO, 'Isto aqui é o templo.'),
    say(GUIDE, 'Eu sei. Era para ver a vista.'),
    say(NAYA, 'No meu mapa isto aqui é um lago.'),
  ],
  market: [
    say(HERO, 'Isto aqui é a feira.'),
    say(NAYA, 'A gente está andando para trás? Dá para se perder para trás?'),
    say(GUIDE, 'Com a gente dá.'),
  ],
  fish: [
    say(GUIDE, 'Por que tem um peixinho no canto do mapa?'),
    say(NAYA, 'Não sei. Eu desenho em todos. Mapa sem peixe fica triste.'),
    say(
      NAYA,
      'Olha! O cipó estava do nosso lado o tempo todo. Vão descendo, eu vou desenhar isto!',
    ),
  ],
};

/** O guia tem medo do escuro, e nega. */
export const guideInRoots = {
  enter: [
    say(GUIDE, 'Escuro, né? Eu não ligo para o escuro.'),
    say(GUIDE, 'Só estou perto assim porque está frio.'),
  ],
  firstGuard: [say(GUIDE, 'Um! Faltam... os outros! Eu conto muito bem!')],
  lastGuard: [
    say(GUIDE, 'Só falta a Dara. Você está ouvindo palmas? Lá embaixo? Eu não estou. Não mesmo.'),
  ],
};

export const guideInTheater = [
  say(GUIDE, 'Quem monta um teatro debaixo da terra?'),
  say(GUIDE, 'E por que está todo mundo de costas? Oi? Moço?'),
];

export const guideInCantiga = [
  say(GUIDE, 'Agora sim! Água, vaga-lume, gente cantando. Este lugar gosta de mim.'),
];

/** A luta com Dara nos fios. */
export const daraStrung = {
  out: [
    say(DARA, 'Quem... Cuidado! Os braços não são meus!'),
    say(MASTER, 'Senhoras, senhores e tocos: a substituta! Ela ensaiou a semana inteira.'),
    say(GUIDE, 'Não bate nela! É gente! Usa as tesouras! Faz ela correr nas TESOURAS!'),
  ],
  hurt: ['Ai! Sou eu! Não é ele, sou eu!', 'Para! Dói em mim!', 'As tesouras! Me leva até elas!'],
  cut: ['Um braço de volta!', 'Mais um! Continua!', 'Falta só um fio!'],
  free: [
    say(DARA, 'Acabou? Os braços... são meus de novo?'),
    say(DARA, 'Eu vi tudo lá de dentro. Obrigada por não me bater.'),
  ],
  bruised: [
    say(DARA, 'Acabou? Os braços... são meus de novo?'),
    say(DARA, 'Você bate forte. Eu vou... precisar de um tempo sem lutar.'),
  ],
};

export const strungHero = {
  recast: [
    say(MASTER, 'Tsc. Duas atrizes em uma noite. E a casa cheia.'),
    say(MASTER, 'Mas toda companhia tem substituto, {nome}.'),
    say(MASTER, 'Abra os braços. Os fios fazem o resto.'),
  ],
  hint: [say(GUIDE, 'Ele amarrou VOCÊ! As tesouras! Vai até as tesouras! Não, para o outro lado!')],
  potion: [
    say(
      GUIDE,
      'Pega a poção! Ela vira o que está virado! Dura dez segundos! Corre para a tesoura!',
    ),
  ],
  finale: [
    say(MASTER, 'Basta! Plateia! Mostrem o que acham desse herói!'),
    say(GUIDE, 'Os fios DELE! Olha lá, pendurados! Puxa os fios DELE!'),
  ],
};

/** A árvore-mãe não tem vida para perder. Só tem sono. */
export const insomnia = {
  touch: [
    say('', 'A casca está quente. Lá dentro, bem fundo, alguma coisa brilha e dói.'),
    say(GUIDE, 'Ela respirou. Árvore respira? Assim? Alto?'),
  ],
  wake: [
    say(MOTHER, 'Luz...'),
    say(MOTHER, 'Você trouxe... mais luz.'),
    say(MOTHER, 'EU NÃO CONSIGO DORMIR.'),
  ],
  rules: [
    say(YSOLDE, '{nome}! Não bata nela! Ela não está com raiva. Ela está com insônia!'),
    say(YSOLDE, 'Existem três corações, um em cada tronco. Fique parado perto deles e cante!'),
  ],
  again: [say(MOTHER, 'Ainda... tão claro...')],
  hearts: ['Um coração se acalmou!', 'Dois! Continua cantando!'],
  turn: [
    say(MOTHER, 'CEM ANOS DE OLHOS FECHADOS.'),
    say(MOTHER, 'E EU OUVI CADA UM DE VOCÊS PISANDO EM MIM.'),
  ],
  guards: [say(TOREN, 'Guarda de Raizalta! Segurem esses galhos! {nome} precisa cantar!')],
  noGuards: [say(TOREN, 'Eu desci. Sou só eu. Canta, {nome}, que eu seguro o que der!')],
  choir: [
    say('Vovó Olma', 'Eu lembrei, {nome}! Ela precisa dormir porque sonha com a gente!'),
    say('Vovó Olma', 'E o sonho é bom.'),
    say(YSOLDE, 'Raizalta inteira desceu. A gente canta com você.'),
  ],
  silence: [say('', 'Todos se calam ao mesmo tempo.')],
  known: [
    say(MOTHER, '...'),
    say(MOTHER, 'Você prometeu que voltava.'),
    say(HERO, 'Acho que você está me confundindo.'),
    say(MOTHER, 'Não. Demorou tanto... que você esqueceu o seu rosto.'),
  ],
  sleep: [say(MOTHER, 'Desta vez... cante até o fim.')],
};
