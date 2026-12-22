// Desenha golpes, projéteis, habilidades, gosmas e a mira em public/assets/combat. Uso: node tools/art/combat.mjs
import { mkdirSync } from 'node:fs';
import { BURSTS, drawBurst } from './combat/bursts.mjs';
import { drawProjectile, PROJECTILES } from './combat/projectiles.mjs';
import { drawSlash, SLASHES } from './combat/slashes.mjs';
import { drawSlime, SLIMES } from './combat/slimes.mjs';
import { STAR_BURSTS } from './combat/starBursts.mjs';
import { Canvas } from './png.mjs';

const OUT = 'public/assets/combat';
mkdirSync(OUT, { recursive: true });

const saveAll = (prefix, table, draw) => {
  for (const [name, style] of Object.entries(table))
    draw(style).save(`${OUT}/${prefix}-${name}.png`);
};
saveAll('slash', SLASHES, drawSlash);
saveAll('shot', PROJECTILES, drawProjectile);
saveAll('burst', { ...BURSTS, ...STAR_BURSTS }, drawBurst);
for (const kind of SLIMES) drawSlime(kind).save(`${OUT}/${kind}.png`);

// Mira do mouse: quatro traços e um ponto.
const aim = new Canvas(15, 15);
for (let y = 0; y < 15; y++) {
  for (let x = 0; x < 15; x++) {
    const [a, b] = [Math.abs(x - 7), Math.abs(y - 7)];
    const [near, far] = [Math.min(a, b), Math.max(a, b)];
    if ((near === 0 && far >= 4 && far <= 6) || far === 0) aim.set(x, y, '#fff3cf');
    else if ((near <= 1 && far >= 3 && far <= 7) || far <= 1) aim.set(x, y, '#1a1033');
  }
}
aim.save(`${OUT}/aim.png`);
