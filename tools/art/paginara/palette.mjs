// Páginara: tinta #2E2620, papel velho #C9B28F e página #F6EEDC. Do claro ao escuro.
export const PAPER = ['#f6eedc', '#e4d4b4', '#c9b28f', '#a48d70', '#7b6753'];
export const WOOD = ['#a8805a', '#805c42', '#604333', '#452f29', '#2e2620'];
export const INK = ['#6a5a5c', '#4a3d45', '#2e2630', '#211b26'];
export const RED = ['#c9756a', '#a04c4c', '#743540', '#4f2734'];
export const BLUE = ['#a9b7c4', '#7f93a8', '#566a86', '#3b4862'];
export const GREEN = ['#b9c49a', '#8fa080', '#647a68', '#485b54'];
export const FIRE = ['#fff6c8', '#ffd9a0', '#f29a45', '#c8552f'];
export const RUBBER = ['#f0cfc6', '#d39c96', '#a96a72', '#784656', '#4d2f40', '#33202f'];
export const SPINES = [
  ['#b8645a', '#8a4448'],
  ['#6f8a78', '#4c635c'],
  ['#b08a5c', '#7f6044'],
  ['#6d7a9c', '#4c5576'],
  ['#96708c', '#6c4e68'],
  ['#c9b28f', '#8f7a62'],
];
export const LINE = '#1d1614';

/** Letras de 3 por 5, para as sombras feitas de texto. */
const GLYPHS = [
  '010101111101101',
  '110101110101110',
  '011100100100011',
  '111100110100111',
  '101101111101101',
  '111010010010111',
  '100100100100111',
  '010101101101010',
  '110101110110101',
  '111010010010010',
];

export function glyph(canvas, x, y, index, color) {
  const bits = GLYPHS[Math.abs(index) % GLYPHS.length];
  for (let i = 0; i < 15; i++)
    if (bits[i] === '1') canvas.set(x + (i % 3), y + Math.floor(i / 3), color);
}

export const fill = (canvas, x0, y0, x1, y1, color) => {
  for (let y = Math.floor(y0); y < y1; y++)
    for (let x = Math.floor(x0); x < x1; x++) {
      const paint = typeof color === 'function' ? color(x, y) : color;
      if (paint) canvas.set(x, y, paint);
    }
};
