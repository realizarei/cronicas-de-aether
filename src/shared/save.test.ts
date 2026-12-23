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
    naya: 'friend',
    aurora: 'whole',
    gone: [],
    brasa: 'unseen',
    altoraio: 'unseen',
    horava: 'unseen',
    cristalys: 'unseen',
    beira: 'whole',
    hydra: 'unseen',
    forgotten: [],
    hurtByForgetting: [],
    oasis: 'asked',
    treasures: ['sino'],
    gula: 'met',
    caravan: 'arrived',
    azhar: 'climbing',
    splinters: ['mao'],
    fallenHouses: 0,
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

  it('abre salvamentos da primeira versão publicada, em qualquer ponto da história', () => {
    const published = {
      training: 'finished',
      lesson: 3,
      trainingHits: 8,
      enteredForest: true,
      king: 'defeated',
      raizalta: 'saved',
      roots: ['elva'],
      puppeteer: 'defeated',
      song: 'told',
      verses: ['lume'],
      mother: 'farewell',
      ambarra: 'finished',
      oasis: 'finished',
      treasures: ['sino'],
      caravan: 'arrived',
      splinters: ['mao', 'ombro'],
      maraveu: 'unseen',
      coral: 'unseen',
      knots: [],
      memories: ['hunger'],
      guide: 'gato',
    };
    const stale = { ...published, training: 'done', mine: 'told', gula: 'told', azhar: 'told' };
    const old = parseSave(JSON.stringify({ ...save, area: 'Ambarra', progress: stale }));
    expect(old?.progress.training).toBe('finished');
    for (const mine of ['switched', 'met', 'defeated', 'told'])
      for (const gula of ['unseen', 'met', 'told'])
        for (const azhar of ['asleep', 'climbing', 'calm', 'told']) {
          const progress = { ...published, mine, gula, azhar };
          const loaded = parseSave(JSON.stringify({ ...save, area: 'Ambarra', progress }));
          expect(loaded?.progress).toMatchObject({ ...progress, forgotten: [], fallenHouses: 0 });
        }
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
