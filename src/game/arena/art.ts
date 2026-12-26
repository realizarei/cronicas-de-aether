import { artOf } from '../systems/loadSheets';

export const SAND_COLORS = [0xf4d09a, 0xe2b078, 0xc88e5e, 0xfff4e0];
export const CONFETTI = [0xd0524c, 0x5a86b8, 0xf0c050, 0x6c9c60, 0xfff4e0];

/** As medidas são as de tools/art/arena.mjs. */
export const { key: arenaArt, load: loadArenaArt } = artOf('arena', {
  crowd: [320, 84],
  gate: [104, 92],
});
