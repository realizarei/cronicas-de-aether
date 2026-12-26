import type { DialogueLine } from '@/core/dialogue/types';

/** O guia escolhido pelo jogador. A cena troca pelo nome dele. */
export const GUIDE = '@guia';
/** O próprio jogador. */
export const HERO = '@heroi';
const [IVO, DUDA, MAELIS, BRAM, MERCHANT] = [
  'Mestre Ivo',
  'Duda',
  'Anciã Maelis',
  'Bram',
  'O Mercador',
];
const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });

/** As duas respostas de toda promessa. As duas valem. */
export const PROMISE = ['Eu volto.', 'Não sei se dá.'] as const;

export const guideArrives: readonly DialogueLine[] = [
  say('Deusa', 'Este é o seu guia. Ele conhece todos os caminhos de Aether.'),
  say(GUIDE, 'Todos? Eu falei "alguns".'),
  say('Deusa', 'Ele fica com você até o primeiro grande perigo. Depois, volta para mim.'),
  say(GUIDE, 'Combinado. Bora? Para que lado é a porta?'),
];

/** A luta que cai em cima da mesa de comida. */
export const partyFight = {
  crash: [say(IVO, 'GOSMA NA MESA! GOSMA NA MESA! {nome}! Lembra do treino? É AGORA!')],
  start: [
    say(IVO, 'Igual aos bonecos! Só que esses mordem! {Segura [attack]|Segura o botão grandão}!'),
    say(GUIDE, 'Eu cuido das que estão embaixo da mesa!'),
  ],
  roll: [say(IVO, 'Rola! ROLA! Isso! Não, para o outro lado!')],
  firstKill: [
    say(GUIDE, 'Três pontos para mim.'),
    say(HERO, 'Você estava embaixo da mesa.'),
    say(GUIDE, 'Dando cobertura.'),
  ],
  second: [
    say(
      IVO,
      'Tem mais! E tem uma AZUL! Usa o golpe da sua classe! {Aperta [skill]|Toca na faísca}!',
    ),
  ],
  combo: [say(IVO, 'O terceiro golpe seguido é o que dói! Um, dois e... TOMA!')],
  end: [
    say(IVO, 'Isso! Postura horrível. Resultado ótimo. Pode ficar para a festa.'),
    say(GUIDE, 'Eu ganhei, né? Conta aí. Eu ganhei.'),
  ],
};

export const party = {
  duda: [
    say(DUDA, 'Você vai lutar com o Rei Gosma? Eu estou fazendo uma peça disso!'),
    say(DUDA, 'Só que ainda não sei o final.'),
  ],
  dudaAsks: say(DUDA, 'Você vem ver? Quando ficar pronta?'),
  dudaYes: [say(DUDA, 'Eba! Eu guardo uma cadeira. A da frente!')],
  dudaNo: [say(DUDA, 'Tá. Se der, vem. Eu guardo uma cadeira mesmo assim.')],
  dudaLater: [say(DUDA, 'Ainda não está pronta! Não olha! É surpresa.')],
  danceAsks: say(GUIDE, 'Bora dançar? Eu sou péssimo. Vai ser lindo.'),
  dance: [
    say(GUIDE, 'Isso aí foi um passo ou você tropeçou?'),
    say(HERO, 'Tropecei.'),
    say(GUIDE, 'Ficou bom! Tropeça de novo!'),
  ],
  hammerAsks: say(BRAM, 'O martelo? Ninguém ergueu até hoje. Quer passar vergonha também?'),
  hammer: [
    ['O martelo não se mexe. Nem um pouquinho.'],
    ['O martelo se mexe! Não. Foi você que escorregou.'],
    ['Você puxa com tudo. O martelo continua onde está. Uma galinha está olhando.'],
  ],
  hammerEnd: [
    say(BRAM, 'Hum. Durou mais que o último. O último chorou.'),
    say(GUIDE, 'Eu quase consegui daqui. Com o olhar.'),
  ],
  cupsAsks: say(MERCHANT, 'Três copos, uma bolinha. Onde ela está?'),
  cups: ['No da esquerda.', 'No do meio.', 'No da direita.'],
  cupsLost: [
    say(MERCHANT, 'Ah, que pena. Quase.'),
    say(GUIDE, 'Eu vi! A bolinha está na manga dele!'),
    say(MERCHANT, 'Que manga?'),
  ],
  cupsAgain: [
    say(MERCHANT, 'Que pena de novo. Sabe, eu gosto de você. Perde com educação.'),
    say(GUIDE, 'Eu vou morder ele. Me deixa morder ele.'),
  ],
};

/** Maelis entrega o bolo. É a cena mais importante do capítulo, e ninguém percebe. */
export const cake = {
  ah: [
    // As mesmas quatro notas do irmão dela, há cem anos.
    {
      ...say('', 'Você espera a sua vez assobiando. Quatro notas. Nem percebe.'),
      sound: 'whistle',
    },
    say('', 'A colher da Maelis cai no chão.'),
    say(MAELIS, 'Ah.'),
    say(GUIDE, 'Tudo bem, moça?'),
    say(MAELIS, 'Tudo. Achei que era outra pessoa. Quer bolo?'),
    say(GUIDE, 'Está queimado embaixo.'),
    say(MAELIS, 'É casquinha crocante.'),
  ],
  slice: [
    say('', 'Sobra uma fatia no prato. Ela embrulha num pano.'),
    say(MAELIS, 'Leva esta. Eu sempre faço uma a mais.'),
    say(HERO, 'Para quem?'),
    say(MAELIS, 'Para o meu irmão. Ele está atrasado.'),
  ],
  after: [
    say(IVO, 'Festa boa. Agora escuta: gosma não invade vila por vontade própria. Alguém mandou.'),
    say(IVO, 'O Rei delas está na Floresta Sussurrante, ao sul. Vou abrir o portão.'),
    say(GUIDE, 'Um rei! Isso vale quantos pontos?'),
  ],
};

export const forestWalk = {
  start: [
    {
      ...say('', 'Você bate duas vezes no bolso antes de sair. Não tem nada nele.'),
      sound: 'pocket',
    },
    say(GUIDE, 'Eu conheço essa floresta. É só seguir reto. Eu acho. Reto.'),
    say(GUIDE, 'Não está escuro. Quem falou que está escuro? Eu não falei nada.'),
  ],
  stone: [
    say(GUIDE, 'Olha! Olha essa pedra! Que pedra!'),
    say(HERO, 'É uma pedra normal.'),
    say(GUIDE, 'Ela se chama Cláudio. Vou guardar.'),
  ],
  lost: [
    say(HERO, 'A gente já passou aqui.'),
    say(GUIDE, 'Não passou.'),
    say(HERO, 'Você pegou uma pedra bem ali. É o Cláudio.'),
  ],
  lostAsks: say(GUIDE, '...É um primo do Cláudio.'),
  lostAnswers: ['Rir', 'Você não era guia?', 'Era melhor ter vindo sem você.'],
  laugh: [say(GUIDE, 'O que foi? Eles são parecidos! É de família!')],
  complain: [say(GUIDE, 'Sou! De alguns caminhos. Eu avisei. Na frente da Deusa, inclusive.')],
  hurt: [say(GUIDE, '...'), say(GUIDE, 'O caminho é por ali.')],
};

export const campfire = {
  night: [
    say('', 'A noite fica mais funda. Vocês param e acendem uma fogueira.'),
    say(GUIDE, 'Eu nunca guiei ninguém. Você é a primeira pessoa.'),
    say(GUIDE, 'Eu falei para a Deusa que já tinha experiência.'),
    say(HERO, 'Dá para perceber.'),
    say(GUIDE, 'Dá, né?'),
    say('', 'Os dois riem. Alto demais para uma floresta à noite.'),
    say(GUIDE, 'Deixa a fogueira acesa? É por causa do frio.'),
    say('', 'Não está frio.'),
    say(HERO, 'Já volto.'),
    say(GUIDE, 'Aonde você vai?'),
    say(HERO, 'Lugar nenhum. Não sei por que eu falei isso.'),
  ],
  rest: [say('', 'O fogo estala. As feridas fecham devagar.')],
  /** Depois que a música foi embora. */
  restInSilence: [
    say('', 'O fogo estala. As feridas fecham devagar.'),
    say('', 'Tinha uma música que tocava aqui. Você tenta lembrar. Não vem nada.'),
  ],
};

export const kingFight = {
  inside: 'Bate na luz! Eu estou aqui! Bate na luz!',
  outside: 'Eu já estava entrando! Eu ia te buscar! Estava escuro, mas eu ia!',
  twins: 'São dois! Derruba os dois juntos, senão um cura o outro!',
  points: [
    say(GUIDE, 'Um rei inteiro! Isso vale o quê, cem pontos?'),
    say(HERO, 'Para mim.'),
    say(GUIDE, 'A gente divide. Cinquenta e um para mim.'),
  ],
};

/** A Deusa chama o guia de volta. */
/** O herói cai depois de pegar a Estrela, e só o guia está ali para acudir. */
export const wakeUp = {
  calling: [
    say(GUIDE, 'Ei. Ei! {nome}! Acorda!'),
    say(GUIDE, 'Não faz isso comigo. Eu não sei voltar sozinho.'),
  ],
  after: [
    say(GUIDE, 'Pão? Você cai duro no chão e acorda falando de PÃO?'),
    say(HERO, 'Tinha um padeiro. E uma luz falando com ele.'),
    say(GUIDE, 'Sei. E o pão, prestava?'),
  ],
};

export const heStays = {
  light: [
    say('', 'Uma luz desce do céu. O perigo passou, e o trabalho dele acabou.'),
    say(GUIDE, 'É. Então. Era isso.'),
  ],
  back: [
    say(GUIDE, 'Falei para ela que tenho compromisso.'),
    say(HERO, 'Que compromisso?'),
    say(GUIDE, 'O placar está muito apertado.'),
  ],
  home: [
    say(GUIDE, 'Agora vamos voltar para Aurora! O povo precisa saber que o Rei caiu.'),
    say(GUIDE, 'É só subir por onde a gente veio. Vai seguindo a setinha!'),
  ],
};

/** O último minuto do capítulo. */
export const lastMinute = {
  walking: [
    say(GUIDE, 'Cinquenta e um é mais que quarenta e nove. É matemática.'),
    say(HERO, 'Eu matei o Rei.'),
    say(GUIDE, 'Com o meu apoio mor...'),
  ],
  after: [
    say(HERO, 'O que... foi isso?'),
    say(GUIDE, 'Não sei. E eu sempre sei. Ou finjo.'),
    say(HERO, 'Tinha luzes no peito. E ele olhou para mim.'),
    say(HERO, 'A sua setinha apontou para ele.'),
    say(GUIDE, 'Não fui eu que fiz isso.'),
    say(GUIDE, 'Vamos para Aurora? Agora? Correndo?'),
  ],
  home: [
    say('', 'Vocês correm até Aurora. Ninguém fala do placar.'),
    say(GUIDE, 'Era uma árvore. Né? Uma árvore que anda. Existe isso.'),
    say(HERO, 'Árvore não vira a cabeça.'),
    say(GUIDE, '...'),
  ],
};

/** Em casa, para onde ir depois. */
export const nextTrip = [
  say(GUIDE, 'Ei, lembrei! Quando o Rei caiu, nasceu um cogumelo GIGANTE lá na clareira dele.'),
  say(HERO, 'E daí?'),
  say(GUIDE, 'E daí que a gente precisa voltar lá e pisar nele! Ele joga a gente para o alto!'),
  say(GUIDE, 'É pelo portão do sul, atravessando a floresta. Vai seguindo a setinha!'),
];

/** A peça da Duda, para quem volta. */
export const dudaPlay = {
  invite: [
    say(DUDA, 'Você VEIO! Senta! Senta na da frente!'),
    say('', 'Três caixotes e um lençol verde. Duda faz o Rei Gosma, o herói e a plateia.'),
    say(DUDA, 'EU SOU O REI! EU COMO TODO MUNDO! Aí o herói falou... falou...'),
  ],
  asks: say(DUDA, 'Esqueci. O que o herói falou?'),
  answers: ['Solta o meu amigo!', 'Você está com mau hálito.', 'Eu não tenho medo de você.'],
  end: [
    say(DUDA, 'ISSO! E aí o Rei explodiu! PLOFT! Fim!'),
    say('', 'Ela se curva para uma plateia de uma pessoa, um guia e duas galinhas.'),
    say(DUDA, 'Você foi a melhor plateia que eu já tive. E a primeira.'),
  ],
  after: [say(DUDA, 'Já estou escrevendo a parte dois! Tem um dragão. Talvez dois.')],
};

export const ivoTalks: readonly (readonly DialogueLine[])[] = [
  [
    say(IVO, 'Se é de perto que você luta, não fique colado. Bata três vezes, saia e volte.'),
    say(IVO, 'E role NA HORA do golpe, não antes. Quem rola na hora certa bate dobrado depois.'),
  ],
  [
    say(
      IVO,
      'Treinei os guardiões da Estrela. Doze. Partiram faz tempo. Eu ainda deixo o portão destrancado.',
    ),
  ],
];

/** O que o guia solta durante as lutas comuns. */
export const banter = {
  steals: [
    'Encostei nela! Vale!',
    'Essa foi minha. Você só terminou.',
    'Dois pontos. Um foi pelo susto que eu dei.',
    'Eu amaciei!',
    'Contou para mim. Confia.',
  ],
  heroAhead: ['Quem está contando? Eu não estou contando.', 'Isso é empate técnico.'],
};
