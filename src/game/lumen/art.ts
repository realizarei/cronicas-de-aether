import { artOf } from '../systems/loadSheets';

export const WHITE_COLORS = [0xffffff, 0xdce3f0, 0xb9c4e0, 0xf6c9d6];

/** As medidas são as de tools/art/lumen. */
export const { key: lumenArt, load: loadLumenArt } = artOf('lumen', {
  fountain: [120, 96],
  bed: [76, 92],
  box: [30, 30],
  seraph: [204, 204],
});
