import { artOf } from '../systems/loadSheets';

/** As medidas são as de tools/art/beast.mjs. */
export const { key: beastArt, load: loadBeastArt } = artOf('beast', {
  paw: [170, 190],
  flower: [34, 34],
  sleeper: [110, 70],
});
export const BEAST_ART = ['field', 'dirt', 'bakery', 'paw', 'flower', 'sleeper'] as const;
/** Onde ficam as três flores. */
export const FLOWERS = [
  { x: 132, y: 142 },
  { x: 250, y: 104 },
  { x: 352, y: 158 },
] as const;
export const SLEEPER = { x: 240, y: 146 };
/** Onde a mão agarra, entre a palma e os dedos, a partir do pé do desenho. */
export const PALM = 138;
