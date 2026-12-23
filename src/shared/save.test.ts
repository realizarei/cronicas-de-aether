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
    prologue: 'camped',
    lesson: 3,
    practice: 2,
    items: ['bolo'],
    promised: ['duda'],
    kept: [],
    guidePoints: 7,
    heroPoints: 2,
    isSulking: false,
    cravings: 0,
    hasHeardVoice: false,
    training: 'finished',
    enteredForest: true,
    king: 'met',
    raizalta: 'descending',
    roots: ['bulbo-1', 'elva'],
    puppeteer: 'met',
    song: 'searching',
    verses: ['lume'],
    mother: 'asleep',
    night: 'before',
    ambarra: 'heard',
    mine: 'switched',
    tea: 'before',
    forgotten: [],
    hurtByForgetting: [],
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

  const old = (change: object) =>
    parseSave(JSON.stringify({ ...save, progress: { enteredForest: true, ...change } }))?.progress;

  it('quem já venceu o Rei continua de onde estava', () => {
    const progress = old({ training: 'finished', king: 'defeated' });
    expect(progress).toMatchObject({
      prologue: 'done',
      raizalta: 'unseen',
      items: [],
      coral: 'unseen',
    });
  });

  it('quem parou antes do Rei entra no começo novo', () => {
    expect(old({ training: 'active', king: 'sealed' })).toMatchObject({
      prologue: 'day',
      training: 'new',
    });
    expect(old({ training: 'finished', king: 'met' })).toMatchObject({
      prologue: 'leaving',
      items: ['bolo'],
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
