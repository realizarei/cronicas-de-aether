import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { addGlow } from '../effects/light';

const COLORS = [0xffb45c, 0xff8a5c, 0xffd98a, 0xff9a7a];
/** Altura da ponta do poste até o chão. */
const POST = 62;
const SAG = 16;
const EVERY = 34;

/** Varal de lanternas de papel entre dois postes: corda, lanternas balançando e luz no chão. Devolve as luzes. */
export function hangGarland(
  scene: Phaser.Scene,
  from: Point,
  to: Point,
  front: number,
): Phaser.GameObjects.Image[] {
  const lights: Phaser.GameObjects.Image[] = [];
  const span = Math.hypot(to.x - from.x, to.y - from.y);
  const at = (t: number): Point => ({
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t - POST + Math.sin(Math.PI * t) * SAG,
  });
  const depth = front - 3;
  const rope = scene.add.graphics().setDepth(depth).fillStyle(0x2a1e30);
  for (let i = 0; i <= span; i += 1) {
    const { x, y } = at(i / span);
    rope.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  const count = Math.max(2, Math.floor(span / EVERY));
  for (let i = 1; i < count; i++) {
    const { x, y } = at(i / count);
    const [px, py] = [Math.round(x), Math.round(y)];
    const color = COLORS[(i + Math.round(from.x)) % COLORS.length] ?? 0xffb45c;
    const paper = scene.add.graphics({ x: px, y: py }).setDepth(depth + 0.1);
    paper
      .fillStyle(0x2a1424)
      .fillRect(-4, 2, 9, 11)
      .fillRect(-2, 0, 5, 15)
      .fillStyle(color)
      .fillRect(-3, 3, 7, 9)
      .fillStyle(0xfff3cf)
      .fillRect(-1, 5, 3, 5)
      .fillStyle(0x7a3038)
      .fillRect(-2, 1, 5, 1)
      .fillRect(-2, 13, 5, 1);
    scene.tweens.add({
      targets: paper,
      angle: { from: -7, to: 7 },
      duration: 1500 + ((i * 137) % 500),
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    lights.push(addGlow(scene, px, py + 8, { radius: 18, alpha: 0.5, depth: depth + 0.2, color }));
    // A luz que chega ao chão, embaixo da lanterna.
    lights.push(addGlow(scene, px, py + POST, { radius: 26, alpha: 0.16, depth: 1, color }));
  }
  return lights;
}
