import { artOf } from '../systems/loadSheets';

export const MASK_COLORS = [0xfdf6f6, 0xdcd0dc, 0xcc4c70, 0x694680];
export const WINE = 0xcc4c70;
export const PORCELAIN = 0xfdf6f6;

/** As medidas são as de tools/art/umbravel. */
export const { key: umbravelArt, load: loadUmbravelArt } = artOf('umbravel', {
  tree: [128, 168],
  'tree-bent': [128, 168],
  crawler: [52, 48],
  plates: [20, 12],
  door: [36, 150],
  rubble: [34, 30],
  morvan: [196, 175],
  'hold-vesper': [190, 230],
});
