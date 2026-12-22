/** Uma nota que desliza de uma altura a outra. */
export interface Tone {
  wave: OscillatorType;
  /** Altura no começo e no fim, em hertz. */
  from: number;
  to?: number;
  ms: number;
  gain: number;
  delay?: number;
  attack?: number;
}

/** Um chiado que passa por um filtro. */
export interface Hiss {
  /** Frequência do filtro no começo e no fim. */
  from: number;
  to: number;
  ms: number;
  gain: number;
  delay?: number;
  q?: number;
  filter?: BiquadFilterType;
  attack?: number;
}
