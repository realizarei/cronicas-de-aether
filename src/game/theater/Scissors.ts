import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { playSparks } from '../combat/combatEffects';
import { addGlow } from '../effects/light';
import { rootArt } from '../roots/art';
import { STAGE, THREAD } from './show';

const SPOTS: readonly Point[] = [
  { x: STAGE.x - 126, y: STAGE.y + 6 },
  { x: STAGE.x + 126, y: STAGE.y + 6 },
];
const REACH = 38;
const REST_MS = 3000;

interface Pair {
  spot: Point;
  image: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  /** Tempo até abrir de novo. */
  rest: number;
}

/** As duas tesouras do cenário. Cortam qualquer fio que passe por elas, de quem for. */
export class Scissors {
  private readonly pairs: Pair[];
  private time = 0;

  constructor(private readonly scene: Phaser.Scene) {
    this.pairs = SPOTS.map((spot) => {
      const image = scene.add
        .image(spot.x, spot.y + 8, rootArt('scissors-open'))
        .setOrigin(0.5, 1)
        .setDepth(spot.y);
      scene.tweens.add({
        targets: image,
        scaleY: { from: 0, to: 1 },
        duration: 620,
        ease: 'Back.easeOut',
      });
      const glow = addGlow(scene, spot.x, spot.y - 46, {
        radius: 40,
        alpha: 0,
        depth: spot.y + 1,
        color: THREAD,
      });
      return { spot, image, glow, rest: 700 };
    });
  }

  update(deltaMs: number): void {
    this.time += deltaMs;
    for (const pair of this.pairs) {
      const wasResting = pair.rest > 0;
      pair.rest = Math.max(0, pair.rest - deltaMs);
      if (wasResting && pair.rest <= 0) pair.image.setTexture(rootArt('scissors-open'));
      pair.glow.setAlpha(pair.rest > 0 ? 0 : 0.4 + Math.sin(this.time / 210) * 0.18);
    }
  }

  /** Fecha a que estiver aberta e perto. Devolve falso se nenhuma alcança. */
  snapAt({ x, y }: Point): boolean {
    const pair = this.pairs.find(
      ({ spot, rest }) => rest <= 0 && Math.hypot(spot.x - x, (spot.y - y) * 1.35) < REACH,
    );
    if (!pair) return false;
    pair.rest = REST_MS;
    pair.image.setTexture(rootArt('scissors-shut'));
    playSound('critical');
    this.scene.cameras.main.shake(180, 0.007);
    const top = { x: pair.spot.x, y: pair.spot.y - 50 };
    playSparks(this.scene, top, [0xffffff, THREAD, 0xbcc3d6], 30, pair.spot.y + 60);
    this.scene.tweens.add({
      targets: pair.image,
      scaleX: { from: 1.3, to: 1 },
      duration: 260,
      ease: 'Back.easeOut',
    });
    return true;
  }

  destroy(): void {
    for (const { image, glow } of this.pairs) {
      image.destroy();
      glow.destroy();
    }
  }
}
