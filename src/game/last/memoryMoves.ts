import { DEVOURER } from '@/content/devourer';
import type { Point } from '@/core/movement/ellipse';
import { headingTo } from '@/core/movement/heading';
import type { Danger } from './Dangers';

/** De quem é o golpe, para a sombra dele aparecer atrás. */
export interface Ghost {
  id: string;
  name: string;
  file: string;
  frame: readonly [number, number];
  /** O quadro do golpe na folha dele. */
  pose: number;
}

export interface MemoryMove {
  ghost: Ghost;
  /** Quanto o golpe inteiro dura, para emendar o próximo. */
  ms: number;
  make: (boss: Point, hero: Point) => Danger[];
}

const { heavy, light } = DEVOURER.damage;
const turn = Math.PI * 2;
const disc = (
  at: Point,
  radius: number,
  waitMs: number,
  warnMs: number,
  color: number,
  damage = light,
): Danger => ({
  kind: 'disc',
  at,
  radius,
  waitMs,
  warnMs,
  color,
  damage,
});
const around = (center: Point, count: number, far: number, lean = 0): Point[] =>
  Array.from({ length: count }, (_, i) => ({
    x: center.x + Math.cos(lean + (i / count) * turn) * far,
    y: center.y + Math.sin(lean + (i / count) * turn) * far * 0.72,
  }));

/** Um golpe de cada chefe que o jogador já venceu, na ordem da viagem. */
export const MEMORY_MOVES: readonly MemoryMove[] = [
  {
    ghost: { id: 'king', name: 'Rei Gosma', file: 'king/king', frame: [144, 112], pose: 6 },
    ms: 1500,
    make: (_boss, hero) => [disc(hero, 54, 0, 1050, 0x9ccc58, heavy)],
  },
  {
    ghost: { id: 'slag', name: 'Rei Escória', file: 'brasa/slag', frame: [180, 170], pose: 1 },
    ms: 1900,
    make: (_boss, hero) => [
      disc(hero, 28, 0, 850, 0xf27b35),
      ...around(hero, 4, 62, 0.4).map((at, i) => disc(at, 28, 180 + i * 130, 850, 0xf27b35)),
    ],
  },
  {
    ghost: { id: 'dragon', name: 'Tempestade', file: 'sky/dragon', frame: [152, 112], pose: 1 },
    ms: 1700,
    make: (_boss, hero) =>
      [-70, 0, 70].map((gap, i) => ({
        kind: 'lane',
        at: { x: hero.x + gap, y: 110 },
        heading: { x: 0, y: 1 },
        long: 340,
        half: 19,
        waitMs: i * 220,
        warnMs: 850,
        color: 0x8fb8de,
        damage: light,
      })),
  },
  {
    ghost: {
      id: 'nightmare',
      name: 'O Pesadelo',
      file: 'dream/nightmare',
      frame: [216, 184],
      pose: 4,
    },
    ms: 1900,
    make: (boss, hero) => {
      const { x, y } = headingTo(boss, hero);
      return Array.from({ length: 6 }, (_, i) =>
        disc(
          { x: boss.x + x * (40 + i * 46), y: boss.y + y * (40 + i * 46) },
          27,
          i * 130,
          800,
          0xb57edc,
        ),
      );
    },
  },
  {
    ghost: {
      id: 'eraser',
      name: 'A Borracha',
      file: 'paginara/eraser',
      frame: [192, 168],
      pose: 5,
    },
    ms: 1700,
    make: (boss, hero) => {
      const heading = headingTo(boss, hero);
      const lane = {
        kind: 'lane',
        at: boss,
        heading,
        long: 380,
        half: 30,
        color: 0xe3aaa0,
        damage: heavy,
      } as const;
      return [{ ...lane, waitMs: 0, warnMs: 900 }];
    },
  },
  {
    ghost: {
      id: 'relicario',
      name: 'Relicário',
      file: 'vitralia/boss',
      frame: [184, 192],
      pose: 4,
    },
    ms: 2300,
    make: (_boss, hero) => [
      ...around(hero, 6, 68).map((at) => disc(at, 27, 0, 1050, 0x7cc6b8)),
      disc(hero, 30, 900, 850, 0x7cc6b8, heavy),
    ],
  },
  {
    ghost: {
      id: 'reaper',
      name: 'A Morte Atrasada',
      file: 'ossalia/reaper',
      frame: [188, 196],
      pose: 4,
    },
    ms: 1900,
    make: (boss, hero) => {
      const { x, y } = headingTo(boss, hero);
      const base = Math.atan2(y, x);
      return [-0.42, 0.42].map((lean, i) => ({
        kind: 'lane',
        at: boss,
        heading: { x: Math.cos(base + lean), y: Math.sin(base + lean) },
        long: 380,
        half: 25,
        waitMs: i * 420,
        warnMs: 850,
        color: 0xe0457b,
        damage: light,
      }));
    },
  },
  {
    ghost: {
      id: 'dorso',
      name: 'General Dorso',
      file: 'trincalia/dorso',
      frame: [180, 159],
      pose: 5,
    },
    ms: 2000,
    make: (boss) => [
      { kind: 'ring', at: { ...boss }, waitMs: 0, warnMs: 800, color: 0xcc6a50, damage: light },
    ],
  },
  {
    ghost: { id: 'morvan', name: 'Morvan', file: 'umbravel/morvan', frame: [196, 175], pose: 6 },
    ms: 2300,
    make: (_boss, hero) =>
      [0, 1, 2].map((i) =>
        disc(
          { x: hero.x + (i - 1) * 30, y: hero.y + (i % 2 ? 14 : -10) },
          38,
          i * 560,
          700,
          0xcc4c70,
        ),
      ),
  },
  {
    ghost: {
      id: 'seraph',
      name: 'Serafim Primeiro',
      file: 'lumen/seraph',
      frame: [204, 204],
      pose: 5,
    },
    ms: 1900,
    make: (_boss, hero) => [
      {
        kind: 'lane',
        at: { x: 40, y: hero.y },
        heading: { x: 1, y: 0 },
        long: 540,
        half: 24,
        waitMs: 0,
        warnMs: 900,
        color: 0xdce3f0,
        damage: light,
      },
      disc(hero, 36, 620, 800, 0xdce3f0, heavy),
    ],
  },
];

/** Quais golpes vêm em cada rodada: sempre diferentes, passando por todos. */
export function comboAt(round: number): MemoryMove[] {
  const size = round < 2 ? 2 : 3;
  const from = round < 2 ? round * 2 : 4 + (round - 2) * 3;
  return Array.from(
    { length: size },
    (_, i) => MEMORY_MOVES[(from + i) % MEMORY_MOVES.length],
  ).filter((move) => move !== undefined);
}
