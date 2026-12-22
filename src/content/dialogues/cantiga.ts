/** Os três versos lembrados, por quem os guarda, e o quarto, que ninguém sabe. */
export const LULLABY = {
  lume: 'Dorme, raiz, que a terra é funda,',
  joca: 'dorme, galho, que o céu é teu,',
  nere: 'quem te acorda não te abraça,',
  lost: 'quem te embala já adormeceu.',
} as const;

export type VerseId = 'lume' | 'joca' | 'nere';
export const VERSES: readonly VerseId[] = ['lume', 'joca', 'nere'];

export const lumeTalks = {
  ask: [
    'Ai, não, não, não! Meus vaga-lumes fugiram das lanternas!',
    'São cinco. Eles gostam de quem anda devagar. Pega eles para mim?',
    'Um verso? Eu sei um! A minha mãe cantava. Mas primeiro os vaga-lumes!',
  ],
  waiting: ['Eles brilham amarelinho. Um eu vi indo para a casa do Seu Joca!'],
  verse: [
    'Todos! Você achou todos! Olha como eles gostaram de você.',
    'Tá, o verso. A minha mãe cantava assim, bem baixinho:',
    LULLABY.lume,
    'Ela dizia que não era para eu dormir. Era para outra pessoa.',
  ],
  after: ['Hoje de noite eu vou soltar todas as lanternas. Todas!'],
};

export const jocaTalks = {
  ask: [
    'Shhh. Vai espantar os peixes.',
    'Verso? Sei um. Mas isso não se conta para quem está com pressa.',
    'Fica aqui do meu lado. Parado. Olha a água comigo um pouco.',
  ],
  waiting: ['Fica parado aqui do lado. O lago faz o resto.'],
  verse: [
    'Viu? Quem espera, vê.',
    'O meu pai pescava aqui e cantava para a água:',
    LULLABY.joca,
    'Nunca entendi por que cantar sobre galho num lago. Até ver o reflexo, numa noite sem vento.',
  ],
  after: ['Peixe não tem pressa. Por isso que vive no fundo.'],
};

export const nereTalks = {
  welcome: [
    'Chegue, criança. Eu sou Nerê. Aqui em Cantiga, tudo se resolve cantando.',
    'Ysolde mandou você atrás da canção de ninar? Então a árvore está se mexendo de novo.',
    'São quatro versos. Lume guarda um, Joca guarda outro, e eu guardo o terceiro.',
    'O meu está nestas flores. Escute a ordem em que elas cantam e pise na mesma ordem.',
  ],
  retry: ['Quer ouvir as flores de novo? Preste atenção na ordem.'],
  verse: [
    'Bom ouvido. As flores não cantam para qualquer um.',
    'Este é o meu:',
    LULLABY.nere,
    'E o quarto... o quarto se perdeu antes de eu nascer.',
  ],
  after: ['Junte os três versos e vá até a flor grande. A gente canta o que tem.'],
  sung: [
    'Minha bisavó contava que quem fez essa canção foi um viajante.',
    'Chegou sem nome, com uma luz em volta. Cantou para a árvore uma noite inteira, até ela dormir.',
    'Depois seguiu viagem. Prometeu voltar.',
    'Vá falar com Ysolde, {nome}. E cuide dessa luz.',
  ],
  told: ['Prometeu voltar... Que bobagem a minha. Já faz tanto tempo.', 'Cuide dessa luz, {nome}.'],
};

/** A noite da canção. O quarto verso é cantado pelo próprio jogador. */
export const nightOfSong = {
  gather: ['Está todo mundo aqui? Então apaguem as casas. Hoje só o lago ilumina.'],
  gap: ['...', 'É até aqui que a gente sabe. Sempre acaba neste silêncio.'],
  wonder: ['Esse verso... ninguém vivo conhece esse verso.', 'Quem ensinou isso a você, {nome}?'],
  answer: ['Você não sabe. A sua boca cantou sozinha.'],
  mirror: [
    'No reflexo do lago, a árvore-mãe abre os olhos. Ela não olha para a vila. Olha para você.',
  ],
  asleep: ['Devagar, ela volta a fechar os olhos. Desta vez.'],
};

export const SONG_GIFT = {
  name: 'Canção de Ninar',
  description: 'Quatro versos que fazem a árvore-mãe dormir.',
};
