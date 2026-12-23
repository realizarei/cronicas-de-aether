const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "C#4" vira hertz. */
export function hertz(note: string): number {
  const [, name = 'A', sharp, octave = '4'] = /^([A-G])(#?)(\d)$/.exec(note) ?? [];
  const semitone = (SEMITONES[name] ?? 9) + (sharp ? 1 : 0) + (Number(octave) - 4) * 12 - 9;
  return 440 * 2 ** (semitone / 12);
}
