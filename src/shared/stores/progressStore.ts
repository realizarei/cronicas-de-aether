import { createStore } from 'zustand/vanilla';
import { type ArenaRecord, NO_ARENA } from '@/content/arena';
import { type Beast, NO_BEAST } from '@/content/dialogues/interludes';
import { TREASURES } from '@/content/maps/oasis';

export interface ProgressState {
  /** Capítulo 1: a chegada de dia, o treino, as lanternas acesas, a luta na festa, a festa, a saída, a fogueira, a volta com a sombra, a chegada ou tudo feito. */
  prologue:
    | 'day'
    | 'training'
    | 'dusk'
    | 'fight'
    | 'party'
    | 'leaving'
    | 'camped'
    | 'shadow'
    | 'home'
    | 'done';
  /** Lição do Mestre Ivo em andamento e quantas vezes ela já foi feita. */
  lesson: number;
  practice: number;
  /** Coisas da mochila, pelo id de content/items. */
  items: readonly string[];
  /** A quem o jogador disse "eu volto", e quem ele já foi ver. */
  promised: readonly string[];
  kept: readonly string[];
  /** O placar do guia. */
  guidePoints: number;
  heroPoints: number;
  /** O jogador magoou o guia: ele anda calado e o placar some. */
  isSulking: boolean;
  /** Quantas vezes o jogador apertou "Só mais um pouco". O jogo nunca mostra. */
  cravings: number;
  /** Já ouviu a explicação da tecla "Só mais um pouco". */
  hasHeardVoice: boolean;
  /** O que Mestre Ivo já ensinou: nada, o golpe da classe ou tudo. */
  training: 'new' | 'active' | 'finished';
  enteredForest: boolean;
  /** Rei Gosma: disfarçado de parede, acordado, já enfrentado ou vencido. */
  king: 'sealed' | 'awake' | 'met' | 'defeated';
  /** Raizalta: não visitada, à espera da rainha, a caminho do templo, abençoado, à procura de Toren, com o poço aberto ou salva do Titereiro. */
  raizalta: 'unseen' | 'arrived' | 'heard' | 'prayed' | 'finished' | 'descending' | 'saved';
  /** O que já foi feito nas raízes: bulbos estourados e guardas soltos, pelo id. */
  roots: readonly string[];
  puppeteer: 'unseen' | 'met' | 'defeated';
  /** Cantiga: não visitada, atrás dos versos, canção cantada ou já contada à rainha. */
  song: 'unseen' | 'searching' | 'sung' | 'told';
  /** Quem já ensinou o próprio verso, pelo id do morador. */
  verses: readonly string[];
  /** Árvore-mãe: dormindo, com a porta aberta, já enfrentada, ninada ou com a despedida feita. */
  mother: 'asleep' | 'open' | 'met' | 'lulled' | 'farewell';
  /**
   * A melhor noite de Raizalta: ainda não, na festa, buscando lenha com o guia ou depois dele, com
   * o guia levado ou na manhã seguinte.
   */
  night: 'before' | 'feast' | 'together' | 'alone' | 'lost' | 'after';
  /** Âmbarra: não visitada, na travessia, à espera do sultão, atrás dos espelhos, abençoado ou à espera da mina. */
  ambarra: 'unseen' | 'crossing' | 'arrived' | 'heard' | 'prayed' | 'finished';
  /** Mina do Coração: fechada, aberta, com o trilho virado, com a Forja já enfrentada, desligada ou já contada ao sultão. */
  mine: 'sealed' | 'open' | 'switched' | 'met' | 'quiet' | 'defeated' | 'told';
  /** A tarde com Naya e o chá do Samir. */
  tea: 'before' | 'done';
  /** Nomes que os doces de Gula levaram, e quem ainda lembra de ter sido esquecido. */
  forgotten: readonly string[];
  hurtByForgetting: readonly string[];
  /** Oásis de Sal: não visitado, à espera da capitã, atrás das peças da festa ou com a festa feita. */
  oasis: 'unseen' | 'arrived' | 'asked' | 'finished';
  /** Peças da festa já tiradas do espelho, pelo id. */
  treasures: readonly string[];
  /** Gula: não visto, já enfrentado, vencido ou com o reencontro do Oásis já visto. */
  gula: 'unseen' | 'met' | 'defeated' | 'told';
  /** Caravançará: não visitado, a bordo, com a tartaruga assustada ou parada diante de Azhar. */
  caravan: 'unseen' | 'arrived' | 'asked' | 'finished';
  /** Azhar: dormindo, de pé com as farpas, sem dor ou com a chuva já festejada. */
  azhar: 'asleep' | 'climbing' | 'calm' | 'told';
  /** Farpas já tiradas dele, pelo id. */
  splinters: readonly string[];
  /** Casas de Âmbarra que caíram enquanto o jogador subia. */
  fallenHouses: number;
  /** Maravéu: não visitado, náufrago no recife, à espera da capitã, atrás de Maresia, abençoado ou à espera do barco. */
  /** Antes do naufrágio, e depois que ela volta. */
  naya: 'friend' | 'found' | 'gone' | 'saved';
  maraveu: 'unseen' | 'adrift' | 'arrived' | 'heard' | 'prayed' | 'finished';
  /** Vila de Coral: não visitada, à espera de Madrepérola, atrás dos nós, com a casa solta ou com Nácar bem. */
  /** A noite do fogo e o que sobrou. */
  aurora: 'whole' | 'burning' | 'besieged' | 'mourning' | 'ashes';
  /** Quem não deu tempo de salvar. */
  gone: readonly string[];
  /** Brasaforte, o Carvão e o Rei Escória. */
  brasa: 'unseen' | 'heard' | 'dog' | 'bells' | 'ordered' | 'met' | 'defeated' | 'told';
  /** Altoraio: não visitado, julgado, com as cartas lidas, com o dragão já enfrentado, com ele manso ou depois da chuva de pipas. */
  altoraio: 'unseen' | 'judged' | 'letters' | 'met' | 'defeated' | 'told';
  /** Como Beira ficou depois da queda. */
  beira: 'whole' | 'broken';
  /** Horavã: não visitada, os quatro dias iguais, diante da Mímica, com a Meia-Noite por vencer, com ela vencida ou no dia novo. */
  horava:
    | 'unseen'
    | 'first'
    | 'second'
    | 'third'
    | 'fourth'
    | 'mimic'
    | 'unmasked'
    | 'calm'
    | 'told';
  /** Cristalys: não visitada, com a estátua por ver, com o portão aberto, diante do Guardião, com ele dispensado, com a Naya de volta, diante do Reflexo, sabendo a verdade ou depois do mapa a dois. */
  cristalys:
    | 'unseen'
    | 'statue'
    | 'inside'
    | 'guardian'
    | 'freed'
    | 'found'
    | 'mirror'
    | 'known'
    | 'told';
  hydra: 'unseen' | 'met' | 'defeated' | 'told';
  /**
   * Soníria: ainda não, na casa do sonho, nas três salas do Pesadelo, pequeno, diante da porta,
   * acordado sem as luzes ou depois de Vésper levar tudo.
   */
  soniria: 'unseen' | 'dream' | 'rooms' | 'small' | 'door' | 'woke' | 'told';
  /** O placar do sonho, que conta certo. O de verdade continua parado. */
  dream: { guide: number; hero: number } | null;
  coral: 'unseen' | 'arrived' | 'asked' | 'open' | 'told';
  /** Nós de coral já quebrados, pelo id. */
  knots: readonly string[];
  /** Lembranças do Viajante que já voltaram, pelo id. */
  memories: readonly string[];
  /** Quem a deusa mandou junto, pelo id. */
  guide: string | null;
  /** Capítulo 11, Páginara. */
  paginara: 'unseen' | 'arrived' | 'quill' | 'village' | 'book' | 'eraser' | 'returned' | 'told';
  /** A frase que o jogador escreveu sobre si. Os capítulos seguintes reaproveitam. */
  sentence: string;
  /** O que o jogador fez quando não sabia quem controlava. */
  /** Arenária: a chegada, os melhores tempos e o que Zuzu anotou. */
  arena: ArenaRecord;
  beast: Beast;
  /** Noites na estrada que já passaram, pelo id. */
  camps: readonly string[];
  /** O que a pena já escreveu de volta no mundo. */
  written: readonly string[];
  /** Personagens de Rascunho que ganharam um final. */
  endings: readonly string[];
  /** Capítulo 12, Vitrália. */
  vitralia: 'unseen' | 'arrived' | 'museum' | 'freed' | 'relicary' | 'won' | 'told';
  /** Quem já saiu das vitrines do museu, pelo id. */
  released: readonly string[];
  /** Capítulo 13, Ossália: não visitada, procurando os mortos, atrás da Jarl, diante da Morte, com ela convencida ou com o livro lido. */
  ossalia: 'unseen' | 'arrived' | 'news' | 'jarl' | 'death' | 'spared' | 'told';
  /** Com quem o herói já falou no carnaval, pelo id. */
  asked: readonly string[];
  /** Capítulo 14, Trincália: não visitada, levando recados, com a testemunha ouvida, na luta, com os dois cansados, com a resposta dada ou depois da despedida. */
  trincalia: 'unseen' | 'arrived' | 'witness' | 'generals' | 'tired' | 'answered' | 'told';
  /** Quantos recados já atravessaram a trincheira. */
  errands: number;
  /** O que o herói disse que foi. Só "os dois" acaba com a guerra na mesma noite. */
  verdict: '' | 'good' | 'monster' | 'both';
  /** O golpe supremo escolhido no fim de Trincália. */
  supreme: '' | 'lira' | 'dorso';
  /** Capítulo 15, Umbravel: não visitada, na estrada, depois da sopa, no baile, com o castelo caindo, no acampamento de dois pratos ou depois dele. */
  umbravel: 'unseen' | 'road' | 'soup' | 'ball' | 'falling' | 'camp' | 'told';
  /** Capítulo 16, Oca: não visitada, na rua, com a resposta escrita, diante do Resto, com o som de volta ou com as letras comparadas. */
  oca: 'unseen' | 'arrived' | 'answered' | 'rest' | 'quiet' | 'told';
  /** O que o jogador escreveu no pó para a menina. */
  dust: string;
  /** Capítulo 17, Lúmen: não visitada, na cidade, no andar de baixo, com a Deusa ouvida, diante do Serafim, com ele caído ou com a porta apontada. */
  lumen: 'unseen' | 'arrived' | 'asked' | 'below' | 'goddess' | 'seraph' | 'calm' | 'told';
  /** O que ficou na caixinha vazia da Vésper. */
  keepsake: '' | 'pedra' | 'flor';
  /** Capítulo 18: ainda não, na véspera, dentro da porta, na luta, naquele dia, diante do rosto, com a escolha na mão, voltando para casa, à mesa ou com a manhã. */
  finale:
    | 'unseen'
    | 'eve'
    | 'door'
    | 'shadow'
    | 'day'
    | 'face'
    | 'choice'
    | 'home'
    | 'house'
    | 'peace';
  /** O que o herói respondeu a Maelis na véspera. */
  farewell: '' | 'always' | 'maybe' | 'silence';
  /**
   * Quantos poderes já foram embora: o reflexo, o tempo, a palavra e o golpe do sol, planar e o
   * supremo, as duas últimas habilidades, as duas primeiras e, por fim, o ataque.
   */
  stripped: number;
}

/** O que o jogador já fez na história. Escrita pelo jogo e lida pela interface. */
export const progressStore = createStore<ProgressState>()(() => ({
  prologue: 'day',
  lesson: 0,
  practice: 0,
  items: [],
  promised: [],
  kept: [],
  guidePoints: 0,
  heroPoints: 0,
  isSulking: false,
  cravings: 0,
  hasHeardVoice: false,
  training: 'new',
  enteredForest: false,
  king: 'sealed',
  raizalta: 'unseen',
  roots: [],
  puppeteer: 'unseen',
  song: 'unseen',
  verses: [],
  mother: 'asleep',
  night: 'before',
  ambarra: 'unseen',
  mine: 'sealed',
  tea: 'before',
  forgotten: [],
  hurtByForgetting: [],
  oasis: 'unseen',
  treasures: [],
  gula: 'unseen',
  caravan: 'unseen',
  azhar: 'asleep',
  splinters: [],
  fallenHouses: 0,
  naya: 'friend',
  maraveu: 'unseen',
  aurora: 'whole',
  gone: [],
  brasa: 'unseen',
  altoraio: 'unseen',
  horava: 'unseen',
  cristalys: 'unseen',
  beira: 'whole',
  hydra: 'unseen',
  soniria: 'unseen',
  dream: null,
  coral: 'unseen',
  knots: [],
  memories: [],
  guide: null,
  paginara: 'unseen',
  sentence: '',
  arena: NO_ARENA,
  beast: NO_BEAST,
  camps: [],
  written: [],
  endings: [],
  vitralia: 'unseen',
  released: [],
  ossalia: 'unseen',
  asked: [],
  trincalia: 'unseen',
  errands: 0,
  verdict: '',
  supreme: '',
  umbravel: 'unseen',
  oca: 'unseen',
  dust: '',
  lumen: 'unseen',
  keepsake: '',
  finale: 'unseen',
  farewell: '',
  stripped: 0,
}));

/** Em que ordem os poderes vão embora, com o Serafim e na volta para casa. */
export const STRIP = {
  mirror: 1,
  rewind: 2,
  word: 3,
  glide: 4,
  late: 5,
  early: 6,
  attack: 7,
} as const;

/** Se este poder já foi embora. */
export const isStripped = ({ stripped }: ProgressState, what: keyof typeof STRIP): boolean =>
  stripped >= STRIP[what];

/** Vésper levou os pedaços: tudo o que vinha das luzes para de responder. */
export const lostLights = ({ soniria, paginara }: ProgressState) =>
  (soniria === 'woke' || soniria === 'told') && paginara !== 'returned' && paginara !== 'told';

/** O prêmio de Páginara: uma palavra por luta. */
export const canWrite = (progress: ProgressState) =>
  progress.paginara === 'told' && !isStripped(progress, 'word');

/** O prêmio de Trincália, enquanto ele não vai embora. */
export const hasSupreme = (progress: ProgressState) =>
  progress.supreme !== '' && !isStripped(progress, 'glide');

/** O prêmio de Oca: andar sem fazer som. Os inimigos demoram a perceber. */
export const walksInSilence = ({ oca }: ProgressState) => oca === 'told';

/** O prêmio de Ossália: levantar uma vez por luta depois de cair. */
export const canStandAgain = ({ ossalia, finale }: ProgressState) =>
  // Naquela última luta, os dois têm uma vida só.
  ossalia === 'told' && finale !== 'face';

/** Depois da ponte de Umbravel, ela não está mais em lugar nenhum. */
export const isVesperGone = ({ umbravel }: ProgressState) =>
  umbravel === 'camp' || umbravel === 'told';

/** O golpe da classe acorda na última lição do Mestre Ivo. */
export const knowsClassSkill = (progress: ProgressState) =>
  progress.training !== 'new' && !lostLights(progress) && !isStripped(progress, 'early');

/** A segunda vem do pedaço da Estrela que estava no Rei Gosma. */
export const knowsStarSkill = (progress: ProgressState) =>
  progress.king === 'defeated' && !lostLights(progress) && !isStripped(progress, 'early');

/** A terceira habilidade acorda na madrugada depois da melhor noite. */
export const knowsBondSkill = (progress: ProgressState) =>
  (progress.night === 'after' || progress.mother === 'farewell') &&
  !lostLights(progress) &&
  !isStripped(progress, 'late');

/** O golpe pesado ganha o segundo nível quando Azhar se deita: é o prêmio do capítulo 3. */
export const knowsSunBlow = (progress: ProgressState) =>
  (progress.azhar === 'calm' || progress.azhar === 'told') &&
  !lostLights(progress) &&
  !isStripped(progress, 'word');

/** A quarta habilidade, forjada com o fogo velho de Brasaforte. */
export const knowsForgeSkill = (progress: ProgressState) =>
  progress.brasa === 'told' && !lostLights(progress) && !isStripped(progress, 'late');

/** Prêmio de Cristalys: o próprio reflexo luta junto. */
export const hasReflection = (progress: ProgressState) =>
  progress.cristalys === 'told' && !lostLights(progress) && !isStripped(progress, 'mirror');

/** Prêmio de Horavã: voltar dois segundos, uma vez por luta. */
export const canRewind = (progress: ProgressState) =>
  progress.horava === 'told' && !lostLights(progress) && !isStripped(progress, 'rewind');

/** Prêmio de Altoraio: segurar o pulo para planar. */
export const canGlide = (progress: ProgressState) =>
  progress.altoraio === 'told' && !lostLights(progress) && !isStripped(progress, 'glide');

/** Prêmio da Hidra: rolar duas vezes seguidas e andar debaixo d'água. */
export const hasSeaBreath = (progress: ProgressState) =>
  (progress.hydra === 'defeated' || progress.hydra === 'told') && !lostLights(progress);

export function gainItem(id: string): void {
  const { items } = progressStore.getState();
  if (!items.includes(id)) progressStore.setState({ items: [...items, id] });
}

export function promise(id: string): void {
  const { promised } = progressStore.getState();
  if (!promised.includes(id)) progressStore.setState({ promised: [...promised, id] });
}

export function score(who: 'guide' | 'hero', points: number): void {
  progressStore.setState(({ guidePoints, heroPoints }) =>
    who === 'guide' ? { guidePoints: guidePoints + points } : { heroPoints: heroPoints + points },
  );
}

export function keep(id: string): void {
  const { kept } = progressStore.getState();
  if (!kept.includes(id)) progressStore.setState({ kept: [...kept, id] });
}

export function learnVerse(id: string): void {
  const { verses } = progressStore.getState();
  if (!verses.includes(id)) progressStore.setState({ verses: [...verses, id] });
}

export function keepMemory(id: string): void {
  const { memories } = progressStore.getState();
  if (!memories.includes(id)) progressStore.setState({ memories: [...memories, id] });
}

export function findTreasure(id: string): void {
  const { treasures } = progressStore.getState();
  if (!treasures.includes(id)) progressStore.setState({ treasures: [...treasures, id] });
}

export const hasAllTreasures = () =>
  TREASURES.every(({ id }) => progressStore.getState().treasures.includes(id));

export function pullSplinter(id: string): void {
  const { splinters } = progressStore.getState();
  if (!splinters.includes(id)) progressStore.setState({ splinters: [...splinters, id] });
}

export function breakKnot(id: string): void {
  const { knots } = progressStore.getState();
  if (!knots.includes(id)) progressStore.setState({ knots: [...knots, id] });
}

/** Terminou o capítulo 1 e ainda não pisou no cogumelo que leva a Raizalta. */
export const seeksMushroom = () => {
  const { prologue, king, raizalta } = progressStore.getState();
  return prologue === 'done' && king === 'defeated' && raizalta === 'unseen';
};

export const isBlessedByMaresia = () =>
  ['prayed', 'finished'].includes(progressStore.getState().maraveu);

export const isAzharCalm = () => ['calm', 'told'].includes(progressStore.getState().azhar);

export const isGulaBeaten = () => ['defeated', 'told'].includes(progressStore.getState().gula);

export const isBlessedByAmeth = () =>
  ['prayed', 'finished'].includes(progressStore.getState().ambarra);

export const isMineOpen = () => progressStore.getState().mine !== 'sealed';

export const isRailSwitched = () => !['sealed', 'open'].includes(progressStore.getState().mine);

export const isForgeAsleep = () => ['defeated', 'told'].includes(progressStore.getState().mine);

export const isMotherLulled = () =>
  ['lulled', 'farewell'].includes(progressStore.getState().mother);

export const isSongSung = () => ['sung', 'told'].includes(progressStore.getState().song);

export function markInRoots(id: string): void {
  const { roots } = progressStore.getState();
  if (!roots.includes(id)) progressStore.setState({ roots: [...roots, id] });
}

/** Quem rezou no templo tem a bênção de Mirwen para sempre. */
export const isBlessedByMirwen = () =>
  !['unseen', 'arrived', 'heard'].includes(progressStore.getState().raizalta);
