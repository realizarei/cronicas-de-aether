// Pinta a cutscene de abertura em public/assets/opening. Uso: node tools/art/opening.mjs [pasta das prévias]
import { mkdirSync } from 'node:fs';
import { baker, yard } from './opening/bakery.mjs';
import { holdLight, hugLight } from './opening/embrace.mjs';
import { girl, sheet, traveler } from './opening/figures.mjs';
import { faceShut, faceSmiling, fisher, pier } from './opening/pier.mjs';
import { dancer, rainCity } from './opening/rain.mjs';
import { clouds, gate, grass, hills, plain, sky } from './opening/scenery.mjs';

const OUT = 'public/assets/opening';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const art = {
  sky,
  hills,
  plain,
  grass,
  'hold-light': holdLight,
  'hug-light': hugLight,
  yard,
  baker: () => sheet(104, 112, 4, 1.15, baker),
  'rain-city': rainCity,
  dancer: () => sheet(60, 92, 8, 0.85, dancer),
  pier,
  fisher: () => sheet(76, 92, 3, 1.15, fisher),
  'face-shut': faceShut,
  'face-smiling': faceSmiling,
  gate,
  clouds,
  // Longe, perto e bem perto: cada tamanho é desenhado, e não esticado, para o pixel ficar inteiro.
  'traveler-far': () => sheet(92, 112, 8, 0.36, traveler),
  traveler: () => sheet(92, 112, 8, 1, traveler),
  girl: () => sheet(52, 76, 3, 1.9, girl),
};
for (const [name, draw] of Object.entries(art)) {
  const image = draw();
  image.save(`${OUT}/${name}.png`);
  if (preview)
    image.scaled(name === 'traveler-far' ? 3 : 2, '#4a3a8c').save(`${preview}/op-${name}.png`);
}
