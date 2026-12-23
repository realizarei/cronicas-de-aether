export const guestLines = {
  vendedora: [
    'Que delícia. Que delícia. Você já provou o bolo? Eu vim com... eu vim sozinha. Acho.',
    'Eu tinha uma barraca. Ou era uma filha? Era alguma coisa que me esperava.',
  ],
  pai: ['Com licença. Tem uma criança chorando em algum lugar. Alguém devia ir ver de quem ela é.'],
  crianca: [
    'Ei... aquele ali é o meu pai. Eu chamei, e ele perguntou se eu estava perdida.',
    'Eu não comi nada. Eu não gosto de comida que brilha.',
  ],
};

export const gulaLines = {
  welcome: [
    'Um rosto novo. Em cima da minha mesa. Que falta de educação maravilhosa.',
    'Eu sou Gula. Eu cozinho, você come, e ninguém nunca mais vai embora com fome. Simples.',
    'Prove o doce de luz! Ele cura tudo, na hora. Custa um nome. Só um. Você conhece tanta gente.',
    'Não? Não vai comer? Ninguém... NINGUÉM recusa a minha comida.',
  ],
  again: ['Voltou. Eu guardei o seu lugar. Bem no meio do prato.'],
  swallow: ['Você ainda está com fome? Eu estou.', 'Este aqui já estava no ponto.'],
  spits: 'Cuspiu! A pessoa voltou para a cadeira.',
  fury: 'SEGUNDA RODADA!',
  tilt: ['Vocês comem tão devagar.', 'Deixa que eu ajudo a comida a chegar.'],
  spicy: ['QUENTE! QUENTE!', 'Quem pôs PIMENTA na minha mesa?!', 'ÁGUA! ALGUÉM!'],
  drops: [
    'Chega. Chega de correr.',
    'Olha para você. Mal para em pé. Eu não vou mais bater. Eu nunca quis bater.',
  ],
  offers: [
    ['Está doendo, não está? Está aqui. Só um. Ninguém vai saber.'],
    [
      'Eu também disse não, na primeira vez.',
      'Quem você está protegendo? Gente que nem sabe que você está aqui? Come. Só mais um pouco.',
    ],
    ['Por favor.', 'Se você não comer, eu cozinhei para quem?'],
  ],
  ateIt: [
    'Isso. Isso! Viu como é fácil? Quem era mesmo? Está vendo? Nem dói.',
    'Mais um nome. Eles ficam tão quietinhos aqui dentro.',
    'Bom apetite. Quem quer que você seja.',
  ],
  refused: ['Não?', 'Não... de novo?', '...'],
  tired: [
    'Ninguém nunca disse não três vezes.',
    'Sabe o que acontece com quem serve todo mundo? Ninguém senta para comer com ele.',
    'Eu provei um pedacinho de luz. Um só. Era tão doce que, depois, nada mais teve gosto.',
    'Mas, quando alguém comia e sorria, eu sentia. Um segundo, e passava. Então eu fui guardando os sorrisos. E os nomes.',
  ],
  share: [
    'Você desce até a beira da mesa, senta ao lado dele e parte um pão ao meio.',
    'É pão comum. Está queimado de um lado.',
  ],
  taste: [
    '...Está queimado.',
    'Está queimado, e está duro, e...',
    'Tem gosto. TEM GOSTO! É a primeira coisa que eu sinto em anos!',
  ],
  giveBack: [
    'Toma. Leva isto de dentro de mim. E leva de volta o que eu peguei deles. Tudo. Até a última receita.',
    'Mas escuta. O nosso patrão não janta com ninguém. Ele só devora. E ele vai sentir falta deste pedaço.',
    'Quando você olhou para o doce, eu vi a sua fome. É igualzinha à do patrão.',
  ],
  ate: [
    'Os nomes voltaram para você também. Mas quem foi esquecido sente, sabia? Mesmo de longe. Eles vão lembrar.',
  ],
  star: ['Mais um pedaço de mim. Este estava quente, {nome}. Estava com cheiro de cozinha.'],
  child: ['Pai?', 'PAI! VOCÊ LEMBROU!'],
};

/** O que os doces levam, nesta ordem: gente de Âmbarra que o herói já conhece. */
export const SWEET_NAMES: readonly {
  name: string;
  /** O que sobra na cabeça na hora em que o nome vai embora. */
  fades: string;
  /** O herói fala como quem fala com alguém estranho. */
  asks: string;
  answers: readonly string[];
  /** Depois, com o nome de volta. */
  distant: readonly string[];
}[] = [
  {
    name: 'Nuri',
    fades: 'O menino que carrega água. Ele ganhou de mim numa corrida. Como era o nome dele?',
    asks: 'Oi, menino. Você mora por aqui?',
    answers: ['...Sou eu. A gente correu de tapete!', 'Você está brincando comigo, né? Né?'],
    distant: ['Oi. Você sabe quem eu sou hoje?', 'Tá. Eu só queria ter certeza.'],
  },
  {
    name: 'Farah',
    fades: 'A moça dos tecidos. Ela gritou comigo. Eu ri. Como era o nome dela?',
    asks: 'Com licença. Esta loja é sua?',
    answers: [
      'Você derrubou o meu manequim. E agora finge que não me conhece?',
      'Engraçadinho. Fora.',
    ],
    distant: [
      'Eu costurei o seu nome por dentro de uma capa. Desmanchei ontem. Estou costurando de novo.',
    ],
  },
  {
    name: 'Zuri',
    fades: 'A pimenta. Alguém me deu uma pimenta. Quem era?',
    asks: 'Bom dia. Essa pimenta é forte?',
    answers: [
      'Forte? Você provou na minha frente, ontem! Eu guardei uma para você.',
      '...Deixa. Eu dou para outra pessoa.',
    ],
    distant: ['Quer pimenta? Eu ainda dou. Só não vou perguntar se você lembra da última.'],
  },
  {
    name: 'Mestra Dorna',
    fades: 'Um martelo, um túnel, alguém gritando o caminho errado. Quem correu comigo?',
    asks: 'A senhora trabalha aqui?',
    answers: ['A senhora?', 'Nós seguramos uma montanha com as costas. Você segurou. Eu vi.'],
    distant: ['Mestra Dorna. D, O, R, N, A. Estou só treinando você. Não ri.'],
  },
  {
    name: 'Velho Samir',
    fades: 'Três xícaras. Uma era para a pedra. Quem serviu o chá?',
    asks: 'Desculpa. Eu conheço o senhor?',
    answers: [
      '...Ah.',
      'Ele também me perguntou isso, quando voltou. Com essa mesma cara.',
      'Senta. Eu faço chá. Você não precisa saber o meu nome para tomar chá.',
    ],
    distant: ['Três colheres de açúcar. Está vendo? Um de nós precisa lembrar das coisas.'],
  },
];

export const treatChoice = ['Comer', 'Não'] as const;

export const reunionLines = {
  tonho: [
    'Ondina. Ondina! Eu pesquei uma coisa para você.',
    'É pequena. Mas eu acho que é a maior que eu já peguei.',
  ],
  ondina: [
    'É uma pedra de sal, seu velho bobo.',
    'É o peixe mais lindo do mundo. Vem. A sopa está quente.',
  ],
  gula: [
    'Bom dia! Eu vim a pé. Cheguei só com um avental e uma panela.',
    'A senhora Ondina disse que eu posso ajudar na sopa de pedra. Ela disse que o segredo é não morder a pedra!',
    'Eu vou cozinhar para uma pessoa de cada vez. E vou sentar junto.',
  ],
  salina: [
    'Um chefão descascando batata no meu convés. Eu já vi de tudo, {nome}. Agora, sim, eu vi de tudo.',
    'O chão anda tremendo de noite, lá para os lados da cidade. Não é medo. Parece alguém acordando.',
    'O Caravançará encostou na margem hoje cedo. É uma vila que anda, ali embaixo, perto do barco. Se alguém sabe de onde vem o tremor, são eles.',
  ],
};

export const banquetLabels = {
  enter: 'Entrar no reflexo',
  leave: 'Voltar pelo espelho',
  eat: 'Comer o doce (custa um nome)',
};
