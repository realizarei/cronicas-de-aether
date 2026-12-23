import type { Look } from '@/core/character/look';
import type { ProgressState } from './stores/progressStore';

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
const MINE_STEPS = ['sealed', 'open', 'switched', 'met', 'defeated', 'told'];
const MARAVEU_STEPS = ['unseen', 'adrift', 'arrived', 'heard', 'prayed', 'finished'];
const ADDED_LATER = {
  raizalta: 'unseen',
  roots: [],
  puppeteer: 'unseen',
  song: 'unseen',
  verses: [],
  mother: 'asleep',
  lesson: 0,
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
} as const;

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;
const isTextList = (value: unknown) =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');
const isOneOf = (value: unknown, options: readonly string[]) => options.includes(value as string);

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
  if (data?.progress) data.progress = { ...ADDED_LATER, ...data.progress };
  const progress = data?.progress;
  const valid =
    data?.version === 1 &&
    [data.name, data.race, data.job, data.blessing].every((value) => typeof value === 'string') &&
    isCount(data.level) &&
    data.level > 0 &&
    isCount(data.xp) &&
    isOneOf(data.area, SAVE_AREAS) &&
    isOneOf(progress?.training, ['new', 'active', 'done', 'finished']) &&
    isOneOf(progress?.king, ['sealed', 'awake', 'met', 'defeated']) &&
    isOneOf(progress?.raizalta, RAIZALTA_STEPS) &&
    isTextList(progress?.roots) &&
    isTextList(progress?.verses) &&
    isTextList(progress?.memories) &&
    isOneOf(progress?.song, ['unseen', 'searching', 'sung', 'told']) &&
    isOneOf(progress?.mother, ['asleep', 'open', 'met', 'lulled', 'farewell']) &&
    isOneOf(progress?.ambarra, AMBARRA_STEPS) &&
    isOneOf(progress?.mine, MINE_STEPS) &&
    isOneOf(progress?.oasis, ['unseen', 'arrived', 'asked', 'finished']) &&
    isTextList(progress?.treasures) &&
    isOneOf(progress?.gula, ['unseen', 'met', 'defeated', 'told']) &&
    isOneOf(progress?.caravan, ['unseen', 'arrived', 'asked', 'finished']) &&
    isOneOf(progress?.azhar, ['asleep', 'climbing', 'calm', 'told']) &&
    isTextList(progress?.splinters) &&
    isOneOf(progress?.maraveu, MARAVEU_STEPS) &&
    isOneOf(progress?.coral, ['unseen', 'arrived', 'asked', 'open', 'told']) &&
    isTextList(progress?.knots) &&
    isOneOf(progress?.puppeteer, ['unseen', 'met', 'defeated']) &&
    isCount(progress?.trainingHits) &&
    isCount(progress?.lesson) &&
    (progress?.guide === null || typeof progress?.guide === 'string') &&
    typeof progress?.enteredForest === 'boolean';
  return valid ? (data as SaveData) : null;
}
