import { NO_ARENA } from '@/content/arena';
import { INTERLUDES, NO_BEAST } from '@/content/dialogues/interludes';
import type { Look } from '@/core/character/look';
import { MAX_NAME_LENGTH } from '@/core/character/name';
import { MAX_LEVEL, xpToNext } from '@/core/combat/level';
import type { ProgressState } from './stores/progressStore';
import { MAX_SENTENCE_LENGTH } from './stores/sentencePromptStore';

export const SAVE_AREAS = [
  'Village',
  'Forest',
  'King',
  'Raizalta',
  'Roots',
  'Theater',
  'Cantiga',
  'Heartwood',
  'Dunes',
  'Ambarra',
  'Mine',
  'Forge',
  'Oasis',
  'Banquet',
  'Caravan',
  'Azhar',
  'Reef',
  'Maraveu',
  'Coral',
  'Woodlot',
  'Escape',
  'Voyage',
  'Hydra',
  'Shore',
  'Ashes',
  'Brasaforte',
  'Crater',
  'Lodge',
  'Altoraio',
  'Skyfall',
  'Beira',
  'Horava',
  'Mimic',
  'Midnight',
  'Attic',
  'Cristalys',
  'Prison',
  'Mirror',
  'Dream',
  'Nightmare',
  'Library',
  'Rascunho',
  'Eraser',
  'Vitralia',
  'Museum',
  'Reliquary',
  'Ossalia',
  'Reaper',
  'Trincalia',
  'Generals',
  'Umbravel',
  'Ballroom',
  'Collapse',
  'Oca',
  'Resto',
  'Lumen',
  'Beds',
  'Seraph',
  'Eve',
  'StarDoor',
  'Shadow',
  'ThatDay',
  'Traveler',
  'HomeWalk',
  'House',
  'DarkWalk',
  'Arena',
  'ArenaFinal',
] as const;
export type SaveArea = (typeof SAVE_AREAS)[number];

/** Tudo o que precisa sobreviver ao fechar o jogo. Raça, classe e bênção vão pelo id. */
export interface SaveData {
  version: 1;
  name: string;
  race: string;
  job: string;
  blessing: string;
  /** Salvamentos antigos não têm. Quem carrega conserta com `lookFrom`. */
  look?: Look;
  level: number;
  xp: number;
  area: SaveArea;
  progress: ProgressState;
}

const RAIZALTA_STEPS = ['unseen', 'arrived', 'heard', 'prayed', 'finished', 'descending', 'saved'];
const AMBARRA_STEPS = ['unseen', 'crossing', 'arrived', 'heard', 'prayed', 'finished'];
const MINE_STEPS = ['sealed', 'open', 'switched', 'met', 'quiet', 'defeated', 'told'];
const MARAVEU_STEPS = ['unseen', 'adrift', 'arrived', 'heard', 'prayed', 'finished'];
const CRISTALYS_STEPS = [
  'unseen',
  'statue',
  'inside',
  'guardian',
  'freed',
  'found',
  'mirror',
  'known',
  'told',
];
const HORAVA_STEPS = [
  'unseen',
  'first',
  'second',
  'third',
  'fourth',
  'mimic',
  'unmasked',
  'calm',
  'told',
];
const ALTORAIO_STEPS = ['unseen', 'judged', 'letters', 'met', 'defeated', 'told'];
const BRASA_STEPS = ['unseen', 'heard', 'dog', 'bells', 'ordered', 'met', 'defeated', 'told'];
const SONIRIA_STEPS = ['unseen', 'dream', 'rooms', 'small', 'door', 'woke', 'told'];
const PROLOGUE_STEPS = [
  'day',
  'training',
  'dusk',
  'fight',
  'party',
  'leaving',
  'camped',
  'shadow',
  'home',
  'done',
];
const PAGINARA_STEPS = [
  'unseen',
  'arrived',
  'quill',
  'village',
  'book',
  'eraser',
  'returned',
  'told',
];
const VITRALIA_STEPS = ['unseen', 'arrived', 'museum', 'freed', 'relicary', 'won', 'told'];
const OSSALIA_STEPS = ['unseen', 'arrived', 'news', 'jarl', 'death', 'spared', 'told'];
const TRINCALIA_STEPS = ['unseen', 'arrived', 'witness', 'generals', 'tired', 'answered', 'told'];
const UMBRAVEL_STEPS = ['unseen', 'road', 'soup', 'ball', 'falling', 'camp', 'told'];
const OCA_STEPS = ['unseen', 'arrived', 'answered', 'rest', 'quiet', 'told'];
const LUMEN_STEPS = ['unseen', 'arrived', 'asked', 'below', 'goddess', 'seraph', 'calm', 'told'];
const FINALE_STEPS = [
  'unseen',
  'eve',
  'door',
  'shadow',
  'day',
  'face',
  'choice',
  'home',
  'house',
  'peace',
];
const ADDED_LATER = {
  prologue: 'done',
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
  naya: 'friend',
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
  forgotten: [],
  hurtByForgetting: [],
  oasis: 'unseen',
  treasures: [],
  gula: 'unseen',
  caravan: 'unseen',
  azhar: 'asleep',
  splinters: [],
  fallenHouses: 0,
  maraveu: 'unseen',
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
} as const;

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;
const isScore = (value: unknown) => {
  if (value === null) return true;
  const { guide, hero } = (value ?? {}) as { guide?: unknown; hero?: unknown };
  return isCount(guide) && isCount(hero);
};
const isName = (value: unknown) =>
  typeof value === 'string' && value.trim() !== '' && value.length <= MAX_NAME_LENGTH;
const isTextList = (value: unknown) =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');
const isOneOf = (value: unknown, options: readonly string[]) => options.includes(value as string);
const isArena = (value: unknown) => {
  const { step, best, notes } = (value ?? {}) as Record<string, unknown>;
  const counts = (notes ?? {}) as Record<string, unknown>;
  return (
    isOneOf(step, ['unseen', 'entered', 'won']) &&
    typeof best === 'object' &&
    best !== null &&
    Object.values(best).every(isCount) &&
    [counts.roll, counts.swing, counts.heavy].every(isCount)
  );
};
const isBeast = (value: unknown) => {
  const { seen, flores, porta, voltas, piada } = (value ?? {}) as Record<string, unknown>;
  return (
    Array.isArray(seen) &&
    seen.every((id) => isOneOf(id, INTERLUDES)) &&
    [flores, porta, voltas].every(isCount) &&
    typeof piada === 'boolean'
  );
};

/** Quem parou no começo antigo, antes de vencer o Rei, continua no ponto equivalente do novo. */
function moveToNewStart(filled: ProgressState, saved: Partial<ProgressState>): ProgressState {
  // A luta já foi a primeira coisa do jogo. Sem treino, ela volta para a manhã.
  if (saved.prologue === 'fight' && filled.training === 'new')
    return { ...filled, prologue: 'day' };
  // `done` só existia na primeira versão. Quem já venceu o Rei terminou o treino.
  if (filled.king === 'defeated') return { ...filled, training: 'finished' };
  if (saved.prologue) return filled;
  if (filled.training !== 'finished') return { ...filled, prologue: 'day', training: 'new' };
  return { ...filled, prologue: 'leaving', items: ['bolo'] };
}

/** Lê um salvamento guardado. Devolve nulo se faltar algo ou o conteúdo estiver estragado. */
export function parseSave(text: string | null): SaveData | null {
  if (!text) return null;
  let data: Partial<SaveData> | null;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  // Salvamentos antigos não têm as partes da história que vieram depois.
  if (data?.progress)
    data.progress = moveToNewStart({ ...ADDED_LATER, ...data.progress }, data.progress);
  // Aparência que nem é uma ficha sai daqui. O que vier dentro, `lookFrom` conserta.
  const look: unknown = data?.look;
  if (data && (typeof look !== 'object' || look === null || Array.isArray(look))) delete data.look;
  const progress = data?.progress;
  const valid =
    data?.version === 1 &&
    isName(data.name) &&
    [data.race, data.job, data.blessing].every((value) => typeof value === 'string') &&
    isCount(data.level) &&
    data.level > 0 &&
    data.level <= MAX_LEVEL &&
    isCount(data.xp) &&
    data.xp <= xpToNext(MAX_LEVEL) &&
    isOneOf(data.area, SAVE_AREAS) &&
    isOneOf(progress?.training, ['new', 'active', 'finished']) &&
    isOneOf(progress?.king, ['sealed', 'awake', 'met', 'defeated']) &&
    isOneOf(progress?.raizalta, RAIZALTA_STEPS) &&
    isTextList(progress?.roots) &&
    isTextList(progress?.verses) &&
    isTextList(progress?.memories) &&
    isOneOf(progress?.song, ['unseen', 'searching', 'sung', 'told']) &&
    isOneOf(progress?.mother, ['asleep', 'open', 'met', 'lulled', 'farewell']) &&
    isOneOf(progress?.night, ['before', 'feast', 'together', 'alone', 'lost', 'after']) &&
    isOneOf(progress?.ambarra, AMBARRA_STEPS) &&
    isOneOf(progress?.mine, MINE_STEPS) &&
    isOneOf(progress?.tea, ['before', 'done']) &&
    isOneOf(progress?.aurora, ['whole', 'burning', 'besieged', 'mourning', 'ashes']) &&
    isTextList(progress?.gone) &&
    isOneOf(progress?.brasa, BRASA_STEPS) &&
    isOneOf(progress?.altoraio, ALTORAIO_STEPS) &&
    isOneOf(progress?.horava, HORAVA_STEPS) &&
    isOneOf(progress?.cristalys, CRISTALYS_STEPS) &&
    isOneOf(progress?.beira, ['whole', 'broken']) &&
    isOneOf(progress?.hydra, ['unseen', 'met', 'defeated', 'told']) &&
    isOneOf(progress?.soniria, SONIRIA_STEPS) &&
    isScore(progress?.dream) &&
    isOneOf(progress?.naya, ['friend', 'found', 'gone', 'saved']) &&
    isOneOf(progress?.oasis, ['unseen', 'arrived', 'asked', 'finished']) &&
    isTextList(progress?.treasures) &&
    isOneOf(progress?.gula, ['unseen', 'met', 'defeated', 'told']) &&
    isOneOf(progress?.caravan, ['unseen', 'arrived', 'asked', 'finished']) &&
    isOneOf(progress?.azhar, ['asleep', 'climbing', 'calm', 'told']) &&
    isTextList(progress?.splinters) &&
    isCount(progress?.fallenHouses) &&
    isOneOf(progress?.maraveu, MARAVEU_STEPS) &&
    isOneOf(progress?.coral, ['unseen', 'arrived', 'asked', 'open', 'told']) &&
    isTextList(progress?.knots) &&
    isOneOf(progress?.prologue, PROLOGUE_STEPS) &&
    isCount(progress?.lesson) &&
    isCount(progress?.practice) &&
    isTextList(progress?.items) &&
    isTextList(progress?.forgotten) &&
    isTextList(progress?.hurtByForgetting) &&
    isTextList(progress?.promised) &&
    isTextList(progress?.kept) &&
    isCount(progress?.guidePoints) &&
    isCount(progress?.heroPoints) &&
    isCount(progress?.cravings) &&
    typeof progress?.isSulking === 'boolean' &&
    typeof progress?.hasHeardVoice === 'boolean' &&
    isOneOf(progress?.puppeteer, ['unseen', 'met', 'defeated']) &&
    (progress?.guide === null || typeof progress?.guide === 'string') &&
    typeof progress?.enteredForest === 'boolean' &&
    isOneOf(progress?.paginara, PAGINARA_STEPS) &&
    isArena(progress?.arena) &&
    isBeast(progress?.beast) &&
    isTextList(progress?.camps) &&
    typeof progress?.sentence === 'string' &&
    progress.sentence.length <= MAX_SENTENCE_LENGTH &&
    isTextList(progress?.written) &&
    isTextList(progress?.endings) &&
    isOneOf(progress?.vitralia, VITRALIA_STEPS) &&
    isTextList(progress?.released) &&
    isOneOf(progress?.ossalia, OSSALIA_STEPS) &&
    isTextList(progress?.asked) &&
    isOneOf(progress?.trincalia, TRINCALIA_STEPS) &&
    isCount(progress?.errands) &&
    isOneOf(progress?.verdict, ['', 'good', 'monster', 'both']) &&
    isOneOf(progress?.supreme, ['', 'lira', 'dorso']) &&
    isOneOf(progress?.umbravel, UMBRAVEL_STEPS) &&
    isOneOf(progress?.oca, OCA_STEPS) &&
    typeof progress?.dust === 'string' &&
    progress.dust.length <= MAX_SENTENCE_LENGTH &&
    isOneOf(progress?.lumen, LUMEN_STEPS) &&
    isOneOf(progress?.keepsake, ['', 'pedra', 'flor']) &&
    isOneOf(progress?.finale, FINALE_STEPS) &&
    isOneOf(progress?.farewell, ['', 'always', 'maybe', 'silence']) &&
    isCount(progress?.stripped);
  return valid ? (data as SaveData) : null;
}
