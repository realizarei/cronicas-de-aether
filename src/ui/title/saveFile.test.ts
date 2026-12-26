import { describe, expect, it } from 'vitest';
import { blessings } from '@/content/blessings';
import { classes } from '@/content/classes';
import { races } from '@/content/races';
import type { SaveData } from '@/shared/save';
import { readSaveFile, saveFileName } from './saveFile';

const save: SaveData = {
  version: 1,
  name: 'João Ágil',
  race: races[0]?.id ?? '',
  job: classes[0]?.id ?? '',
  blessing: blessings[0]?.id ?? '',
  level: 7,
  xp: 3,
  area: 'Raizalta',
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
    king: 'defeated',
    raizalta: 'heard',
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
    soniria: 'unseen',
    dream: null,
    beira: 'whole',
    hydra: 'unseen',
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
    camps: [],
    arena: { step: 'entered', best: { 'rei:comum': 72 }, notes: { roll: 3, swing: 9, heavy: 1 } },
    beast: { seen: [], flores: 0, porta: 0, voltas: 0, piada: false },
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

describe('arquivo de salvamento', () => {
  it('volta igual depois de exportado', () => {
    expect(readSaveFile(JSON.stringify(save, null, 2))).toEqual(save);
    expect(saveFileName(save)).toBe('aether-joaoagil-nivel-7.json');
  });

  it('recusa outro arquivo qualquer e personagem que não existe', () => {
    expect(readSaveFile('uma foto')).toBeNull();
    expect(readSaveFile('{}')).toBeNull();
    expect(readSaveFile(JSON.stringify({ ...save, race: 'dinossauro' }))).toBeNull();
  });
});
