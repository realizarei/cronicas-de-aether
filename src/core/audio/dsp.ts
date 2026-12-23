/** Peças pequenas para fabricar som: ondas, filtros e ruído. Nada aqui conhece o navegador. */

const TURN = Math.PI * 2;

export function createNoise(seed: number): () => number {
  let state = seed * 7919 + 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2147483648 - 1;
  };
}

/** Onda dente de serra sem o chiado digital das quinas. */
export function createSaw(rate: number, start: number): (hz: number) => number {
  let phase = start;
  return (hz) => {
    const step = hz / rate;
    phase += step;
    if (phase >= 1) phase -= 1;
    let value = phase * 2 - 1;
    if (phase < step) {
      const t = phase / step;
      value -= t + t - t * t - 1;
    } else if (phase > 1 - step) {
      const t = (phase - 1) / step;
      value -= t * t + t + t + 1;
    }
    return value;
  };
}

/** Deixa passar só o que está perto de `hz`. */
export function createBand(rate: number, hz: number, q: number): (input: number) => number {
  const angle = (TURN * Math.min(hz, rate * 0.45)) / rate;
  const alpha = Math.sin(angle) / (2 * q);
  const scale = 1 / (1 + alpha);
  const [b, a1, a2] = [alpha * scale, -2 * Math.cos(angle) * scale, (1 - alpha) * scale];
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  return (input) => {
    const output = b * (input - x2) - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = input;
    y2 = y1;
    y1 = output;
    return output;
  };
}

/** Abafa o que passa de `hz`. O corte pode mudar a cada amostra. */
export function createLow(rate: number): (input: number, hz: number) => number {
  let [first, second] = [0, 0];
  return (input, hz) => {
    const k = 1 - Math.exp((-TURN * Math.min(hz, rate * 0.45)) / rate);
    first += (input - first) * k;
    second += (first - second) * k;
    return second;
  };
}

/** Soma de senos que morrem cada um no seu tempo: cordas batidas, sinos e madeira. */
export function ring(
  out: Float32Array,
  rate: number,
  partials: readonly { hz: number; gain: number; decay: number }[],
): void {
  for (const { hz, gain, decay } of partials) {
    if (hz > rate * 0.45) continue;
    const turn = 2 * Math.cos((TURN * hz) / rate);
    const fade = Math.exp(-1 / (decay * rate));
    let [before, now] = [0, Math.sin((TURN * hz) / rate)];
    let level = gain;
    for (let i = 0; i < out.length && level > 0.00004; i++) {
      out[i] = (out[i] ?? 0) + before * level;
      const next = turn * now - before;
      before = now;
      now = next;
      level *= fade;
    }
  }
}

/** Deixa todos os instrumentos com o mesmo volume. */
export function level(out: Float32Array, isHeld: boolean): Float32Array {
  let [peak, power] = [0, 0];
  for (const value of out) {
    peak = Math.max(peak, Math.abs(value));
    power += value * value;
  }
  const loud = Math.sqrt(power / out.length) || 1;
  const scale = isHeld ? Math.min(0.16 / loud, 0.95 / (peak || 1)) : 0.6 / (peak || 1);
  for (let i = 0; i < out.length; i++) out[i] = (out[i] ?? 0) * scale;
  // O fim apaga em curva, para nunca estalar.
  const tail = Math.min(600, out.length);
  for (let i = 0; i < tail; i++) {
    const at = out.length - 1 - i;
    out[at] = ((out[at] ?? 0) * i) / tail;
  }
  return out;
}
