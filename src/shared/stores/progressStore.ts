import { createStore } from 'zustand/vanilla';
import { SKILL_LESSON } from '@/content/dialogues/ivoTraining';
import { TREASURES } from '@/content/maps/oasis';

export interface ProgressState {
  /** Treino do Mestre Ivo: ainda não pedido, em andamento, cumprido ou entregue. */
  training: 'new' | 'active' | 'done' | 'finished';
  /** Lição do treino em andamento, na ordem de dialogues/ivoTraining.ts. */
  lesson: number;
  /** Quantas vezes já se cumpriu a lição atual. */
  trainingHits: number;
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
  /** Âmbarra: não visitada, na travessia, à espera do sultão, atrás dos espelhos, abençoado ou à espera da mina. */
  ambarra: 'unseen' | 'crossing' | 'arrived' | 'heard' | 'prayed' | 'finished';
  /** Mina do Coração: fechada, aberta, com o trilho virado, com a Forja já enfrentada, desligada ou já contada ao sultão. */
  mine: 'sealed' | 'open' | 'switched' | 'met' | 'defeated' | 'told';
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
  /** Maravéu: não visitado, náufrago no recife, à espera da capitã, atrás de Maresia, abençoado ou à espera do barco. */
  maraveu: 'unseen' | 'adrift' | 'arrived' | 'heard' | 'prayed' | 'finished';
  /** Vila de Coral: não visitada, à espera de Madrepérola, atrás dos nós, com a casa solta ou com Nácar bem. */
  coral: 'unseen' | 'arrived' | 'asked' | 'open' | 'told';
  /** Nós de coral já quebrados, pelo id. */
  knots: readonly string[];
  /** Lembranças do Viajante que já voltaram, pelo id. */
  memories: readonly string[];
  /** Quem a deusa mandou junto, pelo id. Vai embora depois do Rei Gosma. */
  guide: string | null;
}

/** O que o jogador já fez na história. Escrita pelo jogo e lida pela interface. */
export const progressStore = createStore<ProgressState>()(() => ({
  training: 'new',
  lesson: 0,
  trainingHits: 0,
  enteredForest: false,
  king: 'sealed',
  raizalta: 'unseen',
  roots: [],
  puppeteer: 'unseen',
  song: 'unseen',
  verses: [],
  mother: 'asleep',
  ambarra: 'unseen',
  mine: 'sealed',
  oasis: 'unseen',
  treasures: [],
  gula: 'unseen',
  caravan: 'unseen',
  azhar: 'asleep',
  splinters: [],
  maraveu: 'unseen',
  coral: 'unseen',
  knots: [],
  memories: [],
  guide: null,
}));

/** A habilidade da classe vem na última lição do Mestre Ivo. */
export const knowsClassSkill = ({ training, lesson }: ProgressState) =>
  training === 'finished' || (training !== 'new' && lesson >= SKILL_LESSON);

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
