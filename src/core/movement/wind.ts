import type { Point } from './ellipse';

export const WIND = { calmMs: 5200, warnMs: 1500, gustMs: 2700, push: 128 };
const CYCLE = WIND.calmMs + WIND.warnMs + WIND.gustMs;
const RISE_MS = 260;
const LEE = { from: 6, to: 96, half: 32 };

export interface Wind {
  phase: 'calm' | 'warn' | 'gust';
  /** 1 sopra para a direita e -1 para a esquerda. Troca a cada rajada. */
  direction: 1 | -1;
  /** De 0 a 1. */
  force: number;
}

/** O vento em cada instante: calmaria, aviso e rajada, sempre nesta ordem. */
export function windAt(timeMs: number): Wind {
  const direction = Math.floor(timeMs / CYCLE) % 2 ? -1 : 1;
  const now = timeMs % CYCLE;
  if (now < WIND.calmMs) return { phase: 'calm', direction, force: 0 };
  const gust = now - WIND.calmMs - WIND.warnMs;
  if (gust < 0) return { phase: 'warn', direction, force: 0 };
  const force = Math.min(1, gust / RISE_MS, (WIND.gustMs - gust) / RISE_MS);
  return { phase: 'gust', direction, force };
}

/** Centro da área protegida atrás de um pilar. */
export const leeOf = ({ x, y }: Point, direction: 1 | -1): Point => ({
  x: x + ((LEE.from + LEE.to) / 2) * direction,
  y,
});

/** Se o ponto está atrás de um pilar, onde o vento não chega. */
export const inLee = (point: Point, shelters: readonly Point[], direction: 1 | -1): boolean =>
  shelters.some(({ x, y }) => {
    const behind = (point.x - x) * direction;
    return behind > LEE.from && behind < LEE.to && Math.abs(point.y - y) < LEE.half;
  });
