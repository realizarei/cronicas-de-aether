import { artOf } from '../systems/loadSheets';

export const ASH_COLORS = [0xdedede, 0xacacac, 0x8a8a8a, 0x6a6a6a];

/** As medidas são as de tools/art/oca. */
export const { key: ocaArt, load: loadOcaArt } = artOf('oca', { rest: [208, 176] });
