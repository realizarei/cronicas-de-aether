import { describe, expect, it } from 'vitest';
import { MIRRORS, SUN_BEAM } from '@/content/maps/ambarra';
import { type Mirror, traceBeam } from './beam';

const run = (mirrors: readonly Mirror[]) =>
  traceBeam(SUN_BEAM.lens, SUN_BEAM.direction, mirrors, SUN_BEAM.door, 400);

describe('espelhos de Ameth', () => {
  it('começam errados e têm uma única solução', () => {
    expect(run(MIRRORS).arrived).toBe(false);
    const solutions = Array.from({ length: 2 ** MIRRORS.length }, (_, bits) =>
      MIRRORS.map((mirror, i): Mirror => ({ ...mirror, tilt: (bits >> i) & 1 ? '/' : '\\' })),
    ).filter((mirrors) => run(mirrors).arrived);
    expect(solutions.map((mirrors) => mirrors.map(({ tilt }) => tilt).join(''))).toEqual([
      '\\//\\\\',
    ]);
  });
});
