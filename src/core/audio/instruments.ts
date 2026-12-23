import { createBand, createLow, createNoise, createSaw, level, ring } from './dsp';

/** Amostras por segundo dos instrumentos. O navegador ajusta para a placa de som. */
export const SAMPLE_RATE = 32000;

export interface Instrument {
  /** Segundos de som fabricado. */
  seconds: number;
  /** Nota sustentada: dura o que a partitura mandar. As outras morrem sozinhas. */
  isHeld?: boolean;
  /** Tempo para crescer e para sumir. */
  attack: number;
  release: number;
  /** Quanto vai para o eco da sala. */
  wet: number;
  /** Percussão: ignora a altura. */
  isDrum?: boolean;
  make: (out: Float32Array, hz: number, rate: number) => void;
}

const TURN = Math.PI * 2;
const series = (count: number) => Array.from({ length: count }, (_, i) => i + 1);

/** Uma seção de arcos: várias pessoas quase na mesma nota. */
function section(players: number, spread: number, bright: number, vibrato: number) {
  return (out: Float32Array, hz: number, rate: number): void => {
    const saws = series(players).map((n) => ({
      next: createSaw(rate, (n * 0.37) % 1),
      detune: 1 + ((n - 0.5) / players - 0.5) * spread,
      speed: 4.4 + ((n * 0.61) % 1) * 1.3,
      phase: n * 1.7,
    }));
    const low = createLow(rate);
    const cut = Math.min(3600, 500 + hz * bright);
    for (let i = 0; i < out.length; i++) {
      const t = i / rate;
      const deep = vibrato * Math.min(1, t / 0.9);
      let sum = 0;
      for (const { next, detune, speed, phase } of saws)
        sum += next(hz * detune * (1 + Math.sin(t * speed * TURN + phase) * deep));
      out[i] = low(sum / players, cut * (0.72 + 0.28 * Math.min(1, t / 0.7)));
    }
  };
}

/** Um arco sozinho, com o corpo de madeira ressoando. */
function bowed(body: readonly (readonly [number, number])[], cut: number) {
  return (out: Float32Array, hz: number, rate: number): void => {
    const saw = createSaw(rate, 0.2);
    const noise = createNoise(3);
    const low = createLow(rate);
    const bands = body.map(([at, gain]) => ({ next: createBand(rate, at, 2.2), gain }));
    for (let i = 0; i < out.length; i++) {
      const t = i / rate;
      const vibrato = Math.sin(t * 5.3 * TURN) * 0.0055 * Math.min(1, Math.max(0, t - 0.22) / 0.5);
      const scratch = noise() * (0.05 + 0.25 * Math.exp(-t * 26));
      const string = low(saw(hz * (1 + vibrato)) + scratch, cut);
      let sum = string * 0.45;
      for (const { next, gain } of bands) sum += next(string) * gain;
      out[i] = sum * (0.94 + 0.06 * Math.sin(t * 5.3 * TURN + 1));
    }
  };
}

function choir(out: Float32Array, hz: number, rate: number): void {
  const voices = series(6).map((n) => ({
    next: createSaw(rate, (n * 0.29) % 1),
    detune: 1 + (((n * 0.618) % 1) - 0.5) * 0.013,
    speed: 4.8 + ((n * 0.43) % 1) * 1.1,
    phase: n * 2.1,
  }));
  const noise = createNoise(11);
  // Boca quase fechada, num "u" que abre um pouco.
  const mouth = [
    { next: createBand(rate, 340, 4), gain: 1 },
    { next: createBand(rate, 780, 6), gain: 0.55 },
    { next: createBand(rate, 2500, 7), gain: 0.1 },
  ];
  const soft = createLow(rate);
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    let sum = 0;
    for (const { next, detune, speed, phase } of voices)
      sum += next(hz * detune * (1 + Math.sin(t * speed * TURN + phase) * 0.0045));
    sum = sum / voices.length + noise() * 0.03;
    let sung = soft(sum, 420) * 0.35;
    for (const { next, gain } of mouth) sung += next(sum) * gain;
    out[i] = sung;
  }
}

function flute(out: Float32Array, hz: number, rate: number): void {
  const noise = createNoise(5);
  const air = createBand(rate, Math.min(5200, hz * 2.1), 1.4);
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    const wave = Math.sin(t * 4.9 * TURN) * Math.min(1, Math.max(0, t - 0.25) / 0.6);
    phase += (hz * (1 + wave * 0.004)) / rate;
    const turn = phase * TURN;
    const tone =
      Math.sin(turn) +
      Math.sin(turn * 2) * 0.24 +
      Math.sin(turn * 3) * 0.12 +
      Math.sin(turn * 4) * 0.03;
    const puff = 0.16 + 0.5 * Math.exp(-t * 24);
    out[i] = tone * (1 + wave * 0.1) + air(noise()) * puff * 1.6;
  }
}

function brass(out: Float32Array, hz: number, rate: number): void {
  const saws = [0.996, 1, 1.005].map((detune, i) => ({ next: createSaw(rate, i * 0.31), detune }));
  const low = createLow(rate);
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    let sum = 0;
    for (const { next, detune } of saws) sum += next(hz * detune);
    const open = Math.min(1, t / 0.07) * (0.55 + 0.45 * Math.exp(-t * 2.4));
    out[i] = Math.tanh(low(sum / 2, hz * 1.5 + open * hz * 7) * 1.6);
  }
}

/** Arco curto e seco, para empurrar a luta. */
function stab(out: Float32Array, hz: number, rate: number): void {
  section(4, 0.011, 9, 0)(out, hz, rate);
  const noise = createNoise(8);
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    out[i] = ((out[i] ?? 0) + noise() * 0.12 * Math.exp(-t * 90)) * Math.exp(-t * 11);
  }
}

/** Um chão grave que respira. */
function drone(out: Float32Array, hz: number, rate: number): void {
  const saws = [0.994, 1, 1.0065].map((detune, i) => ({ next: createSaw(rate, i * 0.4), detune }));
  const noise = createNoise(21);
  const [low, wind] = [createLow(rate), createBand(rate, hz * 6, 3)];
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    let sum = 0;
    for (const { next, detune } of saws) sum += next(hz * detune);
    const breath = 0.6 + 0.4 * Math.sin(t * 0.31 * TURN);
    out[i] =
      low(sum / 3, hz * (2 + breath * 3)) +
      Math.sin(t * hz * TURN) * 0.4 +
      wind(noise()) * 0.5 * breath;
  }
}

function piano(out: Float32Array, hz: number, rate: number): void {
  const long = 2.6 * (220 / hz) ** 0.45;
  ring(
    out,
    rate,
    series(11).flatMap((n) => {
      const at = hz * n * Math.sqrt(1 + 0.0005 * n * n);
      const gain = 1 / n ** 1.75;
      const decay = long / n ** 0.75;
      // Duas cordas por tecla, quase iguais, para o som girar.
      return [
        { hz: at, gain, decay },
        { hz: at * 1.0011, gain: gain * 0.7, decay: decay * 1.3 },
      ];
    }),
  );
  const [noise, felt] = [createNoise(2), createLow(rate)];
  for (let i = 0; i < rate * 0.09; i++)
    out[i] = (out[i] ?? 0) + felt(noise(), 520) * 1.1 * Math.exp((-i / rate) * 55);
}

function harp(out: Float32Array, hz: number, rate: number): void {
  const long = 1.5 * (330 / hz) ** 0.4;
  ring(
    out,
    rate,
    series(13).map((n) => ({
      hz: hz * n * (1 + 0.00012 * n * n),
      gain: Math.abs(Math.sin(n * Math.PI * 0.23)) / n ** 1.15,
      decay: long / n ** 0.85,
    })),
  );
}

const struck =
  (partials: readonly (readonly [number, number, number])[]) =>
  (out: Float32Array, hz: number, rate: number): void =>
    ring(
      out,
      rate,
      partials.map(([ratio, gain, decay]) => ({ hz: hz * ratio, gain, decay })),
    );

/** Pele de tambor: a altura cai logo depois da batida. */
function skin(from: number, to: number, decay: number, slap: number, cut: number) {
  return (out: Float32Array, _hz: number, rate: number): void => {
    const [noise, low] = [createNoise(31), createLow(rate)];
    let phase = 0;
    for (let i = 0; i < out.length; i++) {
      const t = i / rate;
      phase += (to + (from - to) * Math.exp(-t * 32)) / rate;
      const body = Math.sin(phase * TURN) + Math.sin(phase * TURN * 1.59) * 0.3 * Math.exp(-t * 14);
      out[i] =
        Math.tanh(body * 1.4) * Math.exp(-t / decay) + low(noise(), cut) * slap * Math.exp(-t * 34);
    }
  };
}

function shaker(out: Float32Array, _hz: number, rate: number): void {
  const [noise, band] = [createNoise(41), createBand(rate, 6400, 1.2)];
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    out[i] = band(noise()) * Math.min(1, t / 0.012) * Math.exp(-t * 38);
  }
}

function snap(out: Float32Array, _hz: number, rate: number): void {
  const [noise, band] = [createNoise(51), createBand(rate, 1500, 0.9)];
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    out[i] = band(noise()) * Math.exp(-t * 20) + Math.sin(t * 190 * TURN) * 0.3 * Math.exp(-t * 28);
  }
}

/** Duas batidas de um coração grande demais. */
function heart(out: Float32Array, hz: number, rate: number): void {
  const beat = new Float32Array(Math.floor(out.length * 0.6));
  skin(74, 38, 0.13, 0.05, 200)(beat, hz, rate);
  const second = Math.floor(rate * 0.27);
  for (let i = 0; i < beat.length; i++) {
    out[i] = (out[i] ?? 0) + (beat[i] ?? 0);
    if (i + second < out.length) out[i + second] = (out[i + second] ?? 0) + (beat[i] ?? 0) * 0.7;
  }
}

const HELD = { isHeld: true, seconds: 5.5 };

/** A orquestra do jogo. Cada instrumento é fabricado na hora, sem baixar nada. */
export const instruments = {
  strings: { ...HELD, attack: 0.5, release: 0.9, wet: 0.5, make: section(7, 0.012, 5, 0.004) },
  choir: { ...HELD, attack: 0.7, release: 1.1, wet: 0.7, make: choir },
  cello: {
    ...HELD,
    attack: 0.09,
    release: 0.35,
    wet: 0.4,
    make: bowed(
      [
        [240, 1],
        [480, 0.7],
        [1150, 0.35],
      ],
      2300,
    ),
  },
  fiddle: {
    ...HELD,
    attack: 0.035,
    release: 0.14,
    wet: 0.26,
    make: bowed(
      [
        [480, 0.8],
        [1050, 0.8],
        [2700, 0.45],
      ],
      4600,
    ),
  },
  flute: { ...HELD, attack: 0.06, release: 0.22, wet: 0.45, make: flute },
  brass: { ...HELD, attack: 0.03, release: 0.18, wet: 0.35, make: brass },
  drone: { ...HELD, seconds: 9, attack: 1.4, release: 1.8, wet: 0.35, make: drone },
  piano: { seconds: 5, attack: 0.002, release: 0.9, wet: 0.35, make: piano },
  harp: { seconds: 3.2, attack: 0.002, release: 1.2, wet: 0.34, make: harp },
  musicbox: {
    seconds: 3.4,
    attack: 0.002,
    release: 2,
    wet: 0.55,
    make: struck([
      [1, 1, 0.95],
      [3.01, 0.24, 0.4],
      [5.42, 0.12, 0.2],
      [8.93, 0.05, 0.08],
    ]),
  },
  marimba: {
    seconds: 1.3,
    attack: 0.002,
    release: 0.8,
    wet: 0.42,
    make: struck([
      [1, 1, 0.24],
      [3.93, 0.26, 0.07],
      [9.2, 0.08, 0.025],
    ]),
  },
  bass: {
    seconds: 1.8,
    attack: 0.004,
    release: 0.4,
    wet: 0.12,
    make: struck([
      [1, 1, 0.55],
      [2, 0.5, 0.36],
      [3, 0.24, 0.2],
      [4, 0.1, 0.12],
      [5, 0.05, 0.08],
    ]),
  },
  stabs: { seconds: 0.5, attack: 0.002, release: 0.2, wet: 0.24, make: stab },
  taiko: {
    seconds: 1.5,
    attack: 0.001,
    release: 1,
    wet: 0.4,
    isDrum: true,
    make: skin(128, 52, 0.34, 0.8, 900),
  },
  drum: {
    seconds: 0.5,
    attack: 0.001,
    release: 0.4,
    wet: 0.22,
    isDrum: true,
    make: skin(210, 118, 0.1, 0.9, 2600),
  },
  shaker: { seconds: 0.2, attack: 0.001, release: 0.2, wet: 0.12, isDrum: true, make: shaker },
  snap: { seconds: 0.4, attack: 0.001, release: 0.3, wet: 0.3, isDrum: true, make: snap },
  heart: { seconds: 1.1, attack: 0.001, release: 1, wet: 0.25, isDrum: true, make: heart },
} satisfies Record<string, Instrument>;

export type Voice = keyof typeof instruments;

/** Fabrica uma nota de um instrumento. */
export function makeSample(voice: Voice, hz: number): Float32Array<ArrayBuffer> {
  const { seconds, make, ...rest }: Instrument = instruments[voice];
  const out = new Float32Array(Math.floor(seconds * SAMPLE_RATE));
  make(out, hz, SAMPLE_RATE);
  level(out, rest.isHeld ?? false);
  return out;
}

/** O eco de um salão de pedra, um lado de cada vez. */
export function makeRoom(rate: number, seconds: number, side: number): Float32Array<ArrayBuffer> {
  const out = new Float32Array(Math.floor(rate * seconds));
  const [noise, low] = [createNoise(61 + side), createLow(rate)];
  const wait = Math.floor(rate * 0.018);
  for (let i = wait; i < out.length; i++) {
    const t = (i - wait) / rate;
    // As agudas morrem primeiro, como numa sala de verdade.
    out[i] = low(noise(), 5200 * Math.exp(-t * 1.5) + 500) * Math.exp((-t * 6.2) / seconds);
  }
  return out;
}
