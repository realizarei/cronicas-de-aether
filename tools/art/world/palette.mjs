// Cores da Vila de Aurora: luz quente de amanhecer e sombras arroxeadas. Do claro ao escuro.
export const INK = '#241b45';
export const GRASS = ['#c3df7c', '#9ccb68', '#77b364', '#569a61', '#3f7f5d', '#2f6456'];
export const DIRT = ['#f3d6a2', '#e3bb82', '#cc9c69', '#aa7a58', '#835a50'];
export const STONE = ['#efeaf6', '#cfc9e2', '#aba4c9', '#857da9', '#625a88', '#463f6b'];
export const WOOD = ['#d9a566', '#b57c4c', '#8b5a40', '#643f38', '#452c33'];
export const PLASTER = ['#fff6e2', '#f5e2c4', '#dfc2a6', '#b99a92', '#8d7382'];
export const GOLD = ['#fff3b0', '#ffd166', '#dd9a45', '#9c613c'];
export const AETHER = ['#ffffff', '#a6f4ee', '#6ef3e0', '#38b6cf', '#23648c'];
export const WATER = ['#d9fbff', '#8fe3ee', '#58c0dc', '#3b97c6', '#3273ab'];
export const LEAF = ['#dcec8a', '#a6d066', '#6fae58', '#47894f', '#2f684c', '#234d47'];
export const PINE = ['#a9d58c', '#66ad74', '#3f8a68', '#2c6a5e', '#235052', '#1c3b46'];
export const BLOSSOM = ['#fff0f6', '#ffcfe2', '#f9a3c6', '#d8759f', '#a5557f', '#6f3f68'];
export const FIRE = ['#fffbe0', '#ffe27a', '#ffab45', '#e8623a'];

const shades = new Map();
/** Cor sob a sombra de alguma coisa. */
export function shaded(hex) {
  let result = shades.get(hex);
  if (!result) {
    const value = Number.parseInt(hex.slice(1), 16);
    const mix = (shift, cool) => Math.round(((value >> shift) & 255) * 0.62 + cool * 0.22);
    result = `#${[mix(16, 50), mix(8, 45), mix(0, 125)].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
    shades.set(hex, result);
  }
  return result;
}
/** Tom da rampa para uma luz de 1 (clara) a 0 (escura). */
export const lightRamp = (ramp, light) =>
  ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((1 - light) * ramp.length)))];

// Floresta Sussurrante: verdes mais fundos e frios.
export const FOREST_GRASS = ['#a9cf70', '#7db35f', '#5a9457', '#447f58', '#336a54', '#265049'];
export const DEEP_LEAF = ['#9cc765', '#6da253', '#457f4d', '#2f6149', '#234a43', '#1a3638'];
export const TEAL_LEAF = ['#a6e8c0', '#63bd9c', '#3d9183', '#2c6c6d', '#234f58', '#1b3a47'];
export const DEEP_PINE = ['#83bd84', '#4a9069', '#2f6f5b', '#235450', '#1c4145', '#162f38'];
