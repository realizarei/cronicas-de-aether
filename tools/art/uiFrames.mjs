// Molduras da interface em 16x16, esticadas pelo CSS com border-image (cantos de 6 pixels).
// Ferro escuro com um filete de osso. O dourado fica só para a Estrela.
import { Canvas } from './png.mjs';

const SIZE = 16;
const LAST = SIZE - 1;
const VOID = '#07060e';

/** Cantos cortados, filete duplo e um cravo em cada canto. */
function drawFrame(name, { rim, rimLit, line, fill, top, stud }) {
  const canvas = new Canvas(SIZE, SIZE);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const edge = Math.min(x, y, LAST - x, LAST - y);
      const corner = Math.min(x, LAST - x) + Math.min(y, LAST - y);
      if (corner < 3) continue;
      let color = fill;
      if (edge === 3 || corner === 6) color = line ?? fill;
      if (edge === 2) color = y === 2 ? top : fill;
      if (edge === 1 || corner === 4) color = y < SIZE / 2 ? rimLit : rim;
      if (edge === 0 || corner === 3) color = VOID;
      canvas.set(x, y, color);
    }
  if (stud)
    for (const cx of [3, LAST - 3]) for (const cy of [3, LAST - 3]) canvas.set(cx, cy, stud);
  canvas.save(`public/assets/ui/${name}.png`);
}

const BONE = { rim: '#4a4358', rimLit: '#8d8398' };
drawFrame('panel', { ...BONE, line: '#241f33', fill: '#100d1a', top: '#1d1929', stud: '#c9bda8' });
drawFrame('button', { rim: '#332d42', rimLit: '#5a5168', fill: '#191524', top: '#272135' });
drawFrame('button-active', {
  rim: '#a4483a',
  rimLit: '#f0a068',
  line: '#5c2a34',
  fill: '#3a1a2a',
  top: '#6a3038',
  stud: '#ffe0b8',
});
drawFrame('button-disabled', {
  rim: '#1f1b2b',
  rimLit: '#2c273a',
  fill: '#120f1b',
  top: '#171322',
});
drawFrame('slot', { rim: '#4a4358', rimLit: '#8d8398', fill: '#0d0a16', top: '#17121f' });
drawFrame('slot-ready', { rim: '#7a5a48', rimLit: '#e8c49c', fill: '#251826', top: '#3a2430' });

/** Moldura do retrato: losangos de osso nos quatro lados. */
const FACE = 44;
const face = new Canvas(FACE, FACE);
for (let y = 0; y < FACE; y++)
  for (let x = 0; x < FACE; x++) {
    const edge = Math.min(x, y, FACE - 1 - x, FACE - 1 - y);
    const corner = Math.min(x, FACE - 1 - x) + Math.min(y, FACE - 1 - y);
    if (corner < 9 && corner >= 6) face.set(x, y, corner === 7 ? '#a89cb0' : VOID);
    if (corner < 6) continue;
    if (edge === 2 && corner >= 9) face.set(x, y, y < FACE / 2 ? '#a89cb0' : '#5a5168');
    if ((edge === 1 || edge === 3) && corner >= 9) face.set(x, y, VOID);
  }
for (const [cx, cy] of [
  [FACE / 2, 2],
  [FACE / 2, FACE - 3],
  [2, FACE / 2],
  [FACE - 3, FACE / 2],
])
  for (let dy = -3; dy <= 3; dy++)
    for (let dx = -3; dx <= 3; dx++) {
      const reach = Math.abs(dx) + Math.abs(dy);
      if (reach < 4)
        face.set(cx + dx, cy + dy, reach === 3 ? VOID : dx + dy < 0 ? '#fff0dc' : '#b89c88');
    }
face.save('public/assets/ui/face-frame.png');
