import { artOf } from '../systems/loadSheets';

export const DARK_COLORS = [0x08060d, 0x1f1a30, 0x35304c, 0x6b5f9a];
export const STAR_COLORS = [0xfffbe0, 0xffe9a0, 0xffd166];

/** As medidas são as de tools/art/last. */
export const { key: lastArt, load: loadLastArt } = artOf('last', {
  door: [150, 190],
  hands: [300, 170],
  table: [104, 70],
  bed: [92, 72],
  cage: [52, 64],
});
