/** Como cada planta se mexe com o vento. */
export interface Sway {
  /** Quantos pixels a ponta anda para cada lado. */
  bend: number;
  /** Tremor das folhas, em pixels. */
  rustle: number;
}

const TREE: Sway = { bend: 3, rustle: 0.9 };
const BUSH: Sway = { bend: 1.7, rustle: 0.8 };
const GRASS: Sway = { bend: 3, rustle: 0.5 };
const DRY: Sway = { bend: 1.6, rustle: 0 };
const WATER: Sway = { bend: 3.6, rustle: 1.2 };

/** Pelo nome do desenho, sem a área. O que não está aqui fica parado. */
export const plants: Record<string, Sway> = {
  'tree-round': TREE,
  'tree-blossom': TREE,
  'tree-tall': TREE,
  'tree-pine': { bend: 3.4, rustle: 0.6 },
  'dark-pine': { bend: 3.4, rustle: 0.6 },
  'dark-oak': TREE,
  'teal-oak': TREE,
  tree: TREE,
  'dead-tree': DRY,
  'dead-tree-b': DRY,
  bush: BUSH,
  'bush-berry': BUSH,
  thicket: BUSH,
  thorns: BUSH,
  'flower-bed': { bend: 1.8, rustle: 0.6 },
  'flower-pot': { bend: 1.4, rustle: 0.4 },
  veggies: { bend: 1.2, rustle: 0.5 },
  fern: GRASS,
  reeds: GRASS,
  palm: { bend: 4, rustle: 0.9 },
  mushroom: { bend: 1.2, rustle: 0 },
  'mushroom-small': { bend: 1, rustle: 0 },
  kelp: WATER,
  seagrass: WATER,
  anemone: WATER,
  'fan-gold': { bend: 2.4, rustle: 0.6 },
  'fan-pink': { bend: 2.4, rustle: 0.6 },
  'fan-violet': { bend: 2.4, rustle: 0.6 },
};

/** Acha a planta pela chave da textura, que começa com o nome da área: `village-bush`. */
export const swayOf = (texture: string): [string, Sway] | undefined =>
  Object.entries(plants).find(([name]) => texture.slice(texture.indexOf('-') + 1) === name);
