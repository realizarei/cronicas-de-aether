// Vitrália: #1F3B3A, #7CC6B8 e #E3F6F0, mais o que o vitral deixa passar. Do claro ao escuro.
export const GLASS = ['#e3f6f0', '#b4e3d8', '#7cc6b8', '#54998f', '#356662', '#1f3b3a'];
export const DEEP = ['#2f5f63', '#234a50', '#1a383f', '#132a32', '#0e1f27'];
export const VIOLET = ['#e0d0f6', '#a98fd8', '#6f58a4', '#43366f'];
export const ROSE = ['#fad4de', '#d8839f', '#94496c', '#552f4c'];
export const BLUE = ['#cbe4fb', '#79a8e0', '#456db0', '#2c4776'];
export const STAINS = [VIOLET, ROSE, BLUE];
export const PORCELAIN = ['#ffffff', '#eef0ee', '#cfd6d8', '#9fb0b6', '#6d8088'];
export const LINE = '#10232a';

export const fill = (canvas, x0, y0, x1, y1, color) => {
  for (let y = Math.floor(y0); y < y1; y++)
    for (let x = Math.floor(x0); x < x1; x++) {
      const paint = typeof color === 'function' ? color(x, y) : color;
      if (paint) canvas.set(x, y, paint);
    }
};
