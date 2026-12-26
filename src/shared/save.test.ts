import { describe, expect, it } from 'vitest';
import { MAX_NAME_LENGTH } from '@/core/character/name';
import { gainXp, MAX_LEVEL, xpToNext } from '@/core/combat/level';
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
    soniria: 'unseen',
    dream: null,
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
    paginara: 'unseen',
    sentence: '',
    camps: ['brasa'],
    arena: { step: 'entered', best: { 'rei:comum': 72 }, notes: { roll: 3, swing: 9, heavy: 1 } },
    beast: { seen: ['flor'], flores: 2, porta: 0, voltas: 0, piada: false },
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
  },
};

describe('parseSave', () => {
  it('lê de volta o que foi salvo', () => {
    expect(parseSave(JSON.stringify(save))).toEqual(save);
  });

  const old = (change: object) =>
    parseSave(JSON.stringify({ ...save, progress: { enteredForest: true, ...change } }))?.progress;

  it('guarda o ponto do sonho e o placar dele', () => {
    const progress = { ...save.progress, soniria: 'small', dream: { guide: 343, hero: 339 } };
    const dreaming = { ...save, area: 'Nightmare', progress };
    expect(parseSave(JSON.stringify(dreaming))).toEqual(dreaming);
    const broken = { ...dreaming, progress: { ...progress, dream: { guide: -1 } } };
    expect(parseSave(JSON.stringify(broken))).toBeNull();
  });

  it('guarda cada passo de Brasaforte', () => {
    for (const brasa of ['unseen', 'heard', 'dog', 'bells', 'ordered', 'met', 'defeated', 'told']) {
      const inside = { ...save, area: 'Brasaforte', progress: { ...save.progress, brasa } };
      expect(parseSave(JSON.stringify(inside)), brasa).toEqual(inside);
    }
  });

  it('guarda cada passo de Lúmen', () => {
    const steps = ['unseen', 'arrived', 'asked', 'below', 'goddess', 'seraph', 'calm', 'told'];
    for (const lumen of steps) {
      const inside = { ...save, area: 'Lumen', progress: { ...save.progress, lumen } };
      expect(parseSave(JSON.stringify(inside)), lumen).toEqual(inside);
    }
  });

  it('guarda a frase de Páginara e recusa uma frase estragada', () => {
    const progress = {
      ...save.progress,
      soniria: 'told',
      paginara: 'told',
      sentence: 'Eu volto sempre.',
      written: ['bridge', 'door', 'rain'],
      endings: ['knight'],
    };
    const written = { ...save, area: 'Library', progress };
    expect(parseSave(JSON.stringify(written))).toEqual(written);
    const long = { ...written, progress: { ...progress, sentence: 'a'.repeat(200) } };
    expect(parseSave(JSON.stringify(long))).toBeNull();
  });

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

  const load = (change: object) => parseSave(JSON.stringify({ ...save, ...change }));

  it('recusa números e nomes absurdos', () => {
    for (const change of [
      { level: 1, xp: 1e308 },
      { level: 999999999 },
      { level: MAX_LEVEL + 1 },
      { name: 'a'.repeat(3000) },
      { name: 'a'.repeat(MAX_NAME_LENGTH + 1) },
      { name: '' },
      { name: '   ' },
    ])
      expect(load(change)).toBeNull();
  });

  it('aceita até o limite do que o jogo grava', () => {
    const name = 'a'.repeat(MAX_NAME_LENGTH);
    const top = { name, level: MAX_LEVEL, xp: xpToNext(MAX_LEVEL) - 1 };
    expect(load(top)).toMatchObject(top);
    expect(gainXp(top, 1e9)).toEqual({ level: MAX_LEVEL, xp: top.xp });
  });

  it('joga fora uma aparência que não é uma ficha, sem recusar o salvamento', () => {
    for (const look of ['x'.repeat(3000), 7, null, [1, 2]]) expect(load({ look })).toEqual(save);
    expect(load({ look: { skin: 1 } })?.look).toEqual({ skin: 1 });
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
