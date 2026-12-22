import { describe, expect, it } from 'vitest';
import { bossSongs, type Song, sceneSongs, songs } from '@/content/songs';
import { hertz } from './music';
import { voiceOf } from './speak';

describe('músicas', () => {
  it('converte notas em hertz', () => {
    expect(hertz('A4')).toBeCloseTo(440);
    expect(hertz('C4')).toBeCloseTo(261.63, 1);
  });

  it('cada música tem notas válidas e compassos completos', () => {
    for (const [id, song] of Object.entries(songs) as [string, Song][]) {
      const note = /^[A-G]#?\d$/;
      for (const chord of song.chords)
        for (const name of chord.split(' ')) expect(name, id).toMatch(note);
      const patterns = [song.bass?.pattern, song.arp?.pattern, ...Object.values(song.drums ?? {})];
      for (const pattern of patterns) if (pattern) expect(pattern, id).toHaveLength(song.bar);
      if (!song.melody) continue;
      const notes = song.melody.notes.split(' ');
      expect(notes.length % song.bar, id).toBe(0);
      for (const name of notes) expect(name, id).toMatch(/^([A-G]#?\d|-|\.)$/);
    }
  });

  it('toda cena e toda luta apontam para uma música que existe', () => {
    for (const id of [...Object.values(sceneSongs), ...Object.values(bossSongs)])
      expect(songs[id]).toBeDefined();
  });

  it('dá a mesma voz ao mesmo nome e nenhuma à narração', () => {
    expect(voiceOf('Cado')).toEqual(voiceOf('Cado'));
    expect(voiceOf('Silêncio')).toBeUndefined();
  });
});
