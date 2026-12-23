import type { Voice } from '@/core/audio/instruments';

/** O que um instrumento faz numa seção. Use só um de `tune`, `pattern`, `hold` e `hits`. */
export interface Part {
  voice: Voice;
  gain: number;
  /** De que lado da sala: -1 esquerda, 1 direita. */
  pan?: number;
  /** Melodia: uma nota ("D5"), `-` para segurar a anterior ou `.` para silêncio, a cada passo. */
  tune?: string;
  /** Notas do acorde por número. `r` é a mais grave e `f` a quinta. Pode durar vários compassos. */
  pattern?: string;
  /** Segura o acorde inteiro, ou só as notas destes números. */
  hold?: true | readonly number[];
  /** Percussão: `X` forte, `x` fraco. */
  hits?: string;
  octave?: number;
  /** Só toca quando a luta chega a este calor. */
  heat?: number;
  /** Some quando a luta passa deste calor. */
  until?: number;
}

export interface Section {
  /** Um acorde por compasso, separados por `|`. */
  chords: string;
  parts: readonly Part[];
}

/** Uma música em seções, tocadas na ordem de `form`. Cada passo é uma colcheia. */
export interface Score {
  bpm: number;
  /** Colcheias por compasso. */
  bar: number;
  form: string;
  sections: Record<string, Section>;
}
