import { describe, expect, it } from 'vitest';
import { parseSave, type SaveData } from './save';

const save: SaveData = {
  version: 1,
  name: 'Kael',
  race: 'elfo',
  job: 'mago',
  blessing: 'vento',
  level: 3,
  xp: 12,
  area: 'Forest',
  progress: {
    training: 'finished',
    lesson: 3,
    trainingHits: 8,
    enteredForest: true,
    king: 'met',
    raizalta: 'descending',
    roots: ['bulbo-1', 'elva'],
    puppeteer: 'met',
    song: 'searching',
    verses: ['lume'],
    mother: 'asleep',
    ambarra: 'heard',
    mine: 'switched',
    oasis: 'asked',
    treasures: ['sino'],
    gula: 'met',
    caravan: 'arrived',
    azhar: 'climbing',
    splinters: ['mao'],
    maraveu: 'adrift',
    coral: 'asked',
    knots: ['raiz'],
    memories: ['hunger'],
    guide: 'gato',
  },
};

describe('parseSave', () => {
  it('lê de volta o que foi salvo', () => {
    expect(parseSave(JSON.stringify(save))).toEqual(save);
  });

  it('aceita salvamentos de antes de Raizalta', () => {
    const { training, trainingHits, enteredForest, king } = save.progress;
    const progress = { training, trainingHits, enteredForest, king };
    expect(parseSave(JSON.stringify({ ...save, progress }))?.progress).toEqual({
      ...progress,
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
    });
  });

  it('recusa nada, texto estragado e dados inválidos', () => {
    expect(parseSave(null)).toBeNull();
    expect(parseSave('{"version":1')).toBeNull();
    expect(parseSave('null')).toBeNull();
    expect(parseSave(JSON.stringify({ ...save, level: 0 }))).toBeNull();
    expect(parseSave(JSON.stringify({ ...save, area: 'Lua' }))).toBeNull();
    expect(parseSave(JSON.stringify({ ...save, progress: {} }))).toBeNull();
  });
});
