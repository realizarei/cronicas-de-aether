import { type Song, type SongId, songs } from '../songs';
import { chapterEight } from './chapterEight';
import { chapterEighteen } from './chapterEighteen';
import { chapterEleven } from './chapterEleven';
import { chapterFifteen } from './chapterFifteen';
import { chapterFive } from './chapterFive';
import { chapterFour } from './chapterFour';
import { chapterFourteen } from './chapterFourteen';
import { chapterNine } from './chapterNine';
import { chapterOne } from './chapterOne';
import { chapterSeven } from './chapterSeven';
import { chapterSeventeen } from './chapterSeventeen';
import { chapterSix } from './chapterSix';
import { chapterTen } from './chapterTen';
import { chapterThirteen } from './chapterThirteen';
import { chapterThree } from './chapterThree';
import { chapterTwelve } from './chapterTwelve';
import { chapterTwo } from './chapterTwo';
import type { Part, Score } from './types';

/** As músicas simples dos outros reinos, tocadas pela mesma orquestra. */
function orchestrate({ bpm, bar, chords, arp, bass, pad, melody, drums }: Song): Score {
  const parts: Part[] = [];
  if (pad) parts.push({ voice: 'strings', gain: Math.min(0.22, pad * 1.6), hold: true });
  if (bass) parts.push({ voice: 'bass', gain: bass.gain * 1.3, pattern: bass.pattern, octave: -1 });
  if (arp) {
    const voice = { pluck: 'harp', bell: 'musicbox', wood: 'marimba' } as const;
    parts.push({
      voice: voice[arp.voice],
      gain: Math.min(0.28, arp.gain * 2.4),
      pattern: arp.pattern,
      octave: arp.octave,
      pan: -0.3,
    });
  }
  if (melody) {
    const voice = { pluck: 'harp', bell: 'musicbox', flute: 'flute' } as const;
    parts.push({
      voice: voice[melody.voice],
      gain: melody.gain * 1.8,
      tune: melody.notes,
      pan: 0.15,
    });
  }
  if (drums?.kick) parts.push({ voice: 'taiko', gain: 0.42, hits: drums.kick });
  if (drums?.snare) parts.push({ voice: 'drum', gain: 0.26, hits: drums.snare });
  if (drums?.hat) parts.push({ voice: 'shaker', gain: 0.08, hits: drums.hat });
  // A melodia pode ser mais comprida que os acordes: a seção dura até a mais longa acabar.
  const bars = Math.max(chords.length, melody ? melody.notes.split(' ').length / bar : 0);
  const all = Array.from({ length: bars }, (_, i) => chords[i % chords.length] ?? '');
  return { bpm, bar, form: 'A', sections: { A: { chords: all.join(' | '), parts } } };
}

export const scores = {
  ...(Object.fromEntries(
    Object.entries(songs).map(([id, song]) => [id, orchestrate(song)]),
  ) as Record<keyof typeof songs, Score>),
  ...chapterOne,
  ...chapterTwo,
  ...chapterThree,
  ...chapterFour,
  ...chapterFive,
  ...chapterSix,
  ...chapterSeven,
  ...chapterEight,
  ...chapterNine,
  ...chapterTen,
  ...chapterEleven,
  ...chapterTwelve,
  ...chapterThirteen,
  ...chapterFourteen,
  ...chapterFifteen,
  ...chapterSeventeen,
  ...chapterEighteen,
} satisfies Record<SongId, Score>;
