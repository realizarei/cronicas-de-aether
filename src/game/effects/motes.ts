import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';

interface MoteOptions {
  colors: readonly number[];
  count: number;
  depth: number;
  /** `dust` sobe devagar, `page` cai girando e `glint` pisca parado. */
  look?: 'dust' | 'page' | 'glint';
}

/** Coisinhas soltas no ar, para o lugar nunca ficar parado. */
export function addMotes(
  scene: Phaser.Scene,
  { width, height }: { width: number; height: number },
  { colors, count, depth, look = 'dust' }: MoteOptions,
): void {
  for (let i = 0; i < count; i++) {
    const [w, h] = look === 'page' ? [7, 5] : i % 4 ? [1, 1] : [2, 2];
    const color = colors[i % colors.length];
    const mote = scene.add.rectangle(0, 0, w, h, color).setDepth(depth).setAlpha(0);
    const place = () => mote.setPosition(Math.random() * width, Math.random() * height);
    place();
    const isPage = look === 'page';
    scene.tweens.add({
      targets: mote,
      alpha: { from: 0, to: isPage ? 0.8 : 0.75 },
      ...(look === 'glint' ? {} : { y: isPage ? '+=70' : '-=46', x: i % 2 ? '+=26' : '-=26' }),
      ...(isPage ? { angle: i % 2 ? 200 : -200, scaleY: { from: 1, to: 0.3 } } : {}),
      duration: look === 'glint' ? 700 + Math.random() * 900 : 3200 + Math.random() * 3000,
      delay: Math.random() * 4000,
      yoyo: look === 'glint',
      repeat: -1,
      repeatDelay: Math.random() * 1400,
      onRepeat: () => {
        if (look === 'glint') place();
      },
    });
  }
}

/** Quem é grande demais fica transparente quando o herói passa por trás. */
export function seeThrough(
  sprite: Phaser.GameObjects.Sprite,
  feet: Point,
  halfWidth: number,
  tall: number,
): void {
  const isBehind =
    Math.abs(feet.x - sprite.x) < halfWidth && feet.y < sprite.y - 4 && feet.y > sprite.y - tall;
  const goal = isBehind ? 0.5 : 1;
  sprite.setAlpha(sprite.alpha + (goal - sprite.alpha) * 0.15);
}
