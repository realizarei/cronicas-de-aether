/** Falas da Rainha Ysolde em cada etapa da história. */
export const ysoldeTalks = {
  arrived: [
    'Então os cogumelos trouxeram alguém. Eu sou Ysolde, e esta cidade é tudo o que restou do meu povo.',
    'Vejo um pedaço da Estrela em você, {nome}. Brilha mais do que deveria.',
    'Outro pedaço caiu aqui. A terra o engoliu, e desde então as raízes têm sede.',
    'Antes de falarmos disso, vá ao templo de Mirwen, a oeste, e reze. Em Raizalta, só ouvimos quem ela ouviu.',
  ],
  heard: ['O templo fica a oeste. Siga o cogumelo, deste mesmo tronco.'],
  prayed: [
    'Você também sentiu? O tronco inteiro tremeu.',
    'Mirwen respondeu a você. E alguma outra coisa ouviu junto.',
    'Está nas raízes, {nome}. A guarda desceu para procurar e não voltou.',
    'O Capitão Toren conhece o caminho. Ele está na praça, ao lado do poço de seiva.',
  ],
  finished: ['Fale com Toren, na praça. Diga que tem a minha permissão.'],
  descending: ['Traga os meus guardas de volta, {nome}. E volte também.'],
  defeated: [
    'Um titereiro... pendurado pelos próprios fios. E eles subiam?',
    'Debaixo de nós só há raízes. E todas elas são da mesma árvore.',
    'Minha avó dizia que a árvore-mãe sonha com a gente. Nunca perguntei o que acontece quando ela acorda.',
    'Havia uma canção para ela dormir. Vovó Olma cantava, e esqueceu. Mas em Cantiga ninguém esquece música.',
    'Desça pelo cipó, no mirante do leste, e aprenda essa canção. Não conte isso ao povo. Ainda não.',
  ],
  saved: [
    'Eu governo encostada nela, {nome}. Todos os dias. Vá a Cantiga. O cipó fica no mirante do leste.',
  ],
  sung: [
    'Você cantou... inteira? Até o verso perdido?',
    'Então foi por isso que o tronco parou de tremer ontem à noite.',
    'Parou. E depois começou de novo, mais forte. A canção segura o sono dela, mas o pedaço da Estrela a mantém acordada.',
    'Alguém vai ter que entrar na árvore-mãe e tirar a Estrela de dentro dela.',
    'Há uma porta atrás deste trono. Me dê um tempo para ter coragem de abrir.',
  ],
  opening: [
    'Tive coragem, {nome}. Ou perdi o medo, não sei a diferença.',
    'Mandei o povo para longe do tronco. A porta está aberta, atrás de mim.',
    'Ela é a nossa casa, a nossa avó e o nosso chão. Por favor... não a mate.',
  ],
  open: ['A porta está atrás do trono. Volte com ela dormindo, {nome}. E volte.'],
  farewell: [
    'Está sentindo? Nada. Nenhum tremor. É a primeira noite de paz desde que a Estrela caiu.',
    'Eu ouvi o que ela disse a você. \u201cVocê prometeu que voltava.\u201d',
    'Não vou perguntar. Mas alguém antes de você teve essa mesma luz, e o caminho dessa pessoa não acabou aqui.',
    'Os outros pedaços caíram longe. O mais perto está em \u00c2mbarra, depois das areias.',
    'Uma semente de vento brotou na entrada da cidade. Segure firme nela, que ela conhece o caminho.',
    'Raizalta vai lembrar do seu nome, {nome}. Mesmo se um dia você esquecer.',
  ],
  peace: ['Ela está sonhando com a gente. Dá para sentir daqui.'],
} as const;

/** O Capitão Toren abre o caminho das raízes. */
export const torenTalks = {
  finished: [
    'A rainha deixou? Então está decidido.',
    'A seiva deste poço baixou de um dia para o outro. Ficou um buraco que vai até as raízes.',
    'Desci com seis. Fui o único a subir, e não falei disso com ninguém. Tenho vergonha.',
    'Cinco dos meus ainda estão lá embaixo: Elva, Runo, Pico, Sanna e Dara. O poço é todo seu.',
  ],
  descending: ['Pule no poço quando estiver com fôlego. É fundo, mas a seiva amortece.'],
  defeated: [
    'Eles voltaram. Contei duas vezes para ter certeza.',
    'Eu devo a você mais do que uma capitania, {nome}.',
  ],
} as const;

/** O que Faelar lembra depois que a árvore volta a dormir. */
export const faelarMemory = [
  'Agora eu lembrei. Também cantaram, da outra vez.',
  'Também dormiu. Também foi uma festa.',
  'E também levaram a luz embora... e disseram que iam voltar.',
] as const;

export const mirwenPrayer = {
  hero: ['Você se ajoelha. As flores do arco se viram para você.'],
  goddess: [
    'Uma alma sem raiz. Faz tempo que uma dessas não vinha até mim.',
    'Eu já abençoei alguém com a sua luz. Dei raízes, e só cresceu fome.',
    'Que com você seja diferente, {nome}. Leve o fôlego da mata.',
  ],
  again: ['Mirwen está em silêncio. As flores continuam viradas para você.'],
} as const;

/** Presente de Mirwen a quem reza no templo. */
export const MIRWEN_GIFT = {
  name: 'Fôlego da Mata',
  description: 'Longe do perigo, sua vida volta aos poucos.',
};
