import { artOf } from '../systems/loadSheets';

export const MUD_COLORS = [0xa3946f, 0x7a6f55, 0x5f5744, 0xc4c0b4];
export const NORTH = 0xa0b0b4;
export const SOUTH = 0xcc6a50;

/** As medidas são as de tools/art/trincalia. */
export const { key: trincaliaArt, load: loadTrincaliaArt } = artOf('trincalia', {
  lira: [150, 175],
  dorso: [180, 159],
  fire: [40, 44],
  runner: [36, 44],
});
