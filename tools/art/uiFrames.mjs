// Molduras da interface em 16x16, esticadas pelo CSS com border-image (cantos de 6 pixels).
import { Canvas } from './png.mjs';

const SIZE = 16;

function drawFrame(name, { border, borderLit, fill, top, bottom, gem }) {
  const canvas = new Canvas(SIZE, SIZE);
  const last = SIZE - 1;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const edge = Math.min(x, y, last - x, last - y);
      const corner = Math.min(x, last - x) + Math.min(y, last - y);
      if (corner < 2) continue;
      let color = fill;
      if (edge === 2) color = y === 2 ? top : y === last - 2 ? bottom : fill;
      if (edge === 1 || corner === 3) color = y < SIZE / 2 ? borderLit : border;
      if (edge === 0 || corner === 2) color = '#0d0a22';
      canvas.set(x, y, color);
    }
  }
  if (gem) {
    for (const cx of [4, last - 4]) {
      for (const cy of [4, last - 4]) canvas.set(cx, cy, gem);
    }
  }
  canvas.save(`public/assets/ui/${name}.png`);
}

drawFrame('button', {
  border: '#54489c',
  borderLit: '#8a7fd0',
  fill: '#2b2163',
  top: '#43378a',
  bottom: '#1e1748',
});
drawFrame('button-active', {
  border: '#c98a3c',
  borderLit: '#ffd98a',
  fill: '#4a3596',
  top: '#7a5fc8',
  bottom: '#33246c',
  gem: '#6ef3e0',
});
drawFrame('button-disabled', {
  border: '#2c2458',
  borderLit: '#3a3070',
  fill: '#1a1440',
  top: '#1f1850',
  bottom: '#151036',
});
drawFrame('panel', {
  border: '#c98a3c',
  borderLit: '#ffd98a',
  fill: '#1a1440',
  top: '#2b2163',
  bottom: '#120e2b',
  gem: '#6ef3e0',
});
