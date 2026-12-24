import { artOf } from '../systems/loadSheets';

export const PETAL_COLORS = [0xf2749c, 0xe0457b, 0x3fb8af, 0xf59a58];
export const BONE_COLORS = [0xfff6e6, 0xead8c8, 0x74d8cc, 0x3fb8af];

/** As medidas são as de tools/art/ossalia. */
export const { key: ossaliaArt, load: loadOssaliaArt } = artOf('ossalia', {
  reaper: [188, 196],
  fountain: [128, 118],
  flags: [16, 16],
  chain: [40, 64],
});
