import type * as Phaser from 'phaser';
import { PUPPETEER } from '@/content/puppeteer';
import { keepInside, type Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { floatText } from '../combat/combatEffects';
import { addGlow, addPulse } from '../effects/light';
import { rootArt } from '../roots/art';
import { type Show, STAGE } from './show';

const REACH = 20;
const PINK = 0xee6fc8;
const TEAL = 0x4fe3dc;

/** A poção que o guia joga no palco. Ela inverte o que está invertido, por dez segundos. */
export class Potion {
  private image: Phaser.GameObjects.Image | undefined;
  private glow: Phaser.GameObjects.Image | undefined;
  private readonly clock: Phaser.GameObjects.Graphics;
  private next = 2600;
  private hasLanded = false;

  constructor(
    private readonly show: Show,
    private readonly events: { from: () => Point | undefined; onThrow: () => void },
  ) {
    this.clock = show.scene.add.graphics().setDepth(5200);
  }

  update(deltaMs: number): void {
    const { target, hero } = this.show;
    this.drawClock();
    if (this.image) {
      const { x, y } = this.image;
      if (this.hasLanded && Math.hypot(hero.x - x, (hero.y - y) * 1.3) < REACH) this.drink();
      return;
    }
    if (target.potionLeft > 0 || target.cordCount === 0) return;
    this.next -= deltaMs;
    if (this.next <= 0) this.toss();
  }

  private toss(): void {
    const { scene, hero } = this.show;
    this.next = PUPPETEER.potionEvery;
    this.hasLanded = false;
    const from = this.events.from() ?? { x: hero.x, y: hero.y - 160 };
    // Cai do lado de quem precisa dela, nunca em cima.
    const side = hero.x > STAGE.x ? -1 : 1;
    const to = keepInside({ x: hero.x + side * 62, y: hero.y + 8 }, STAGE);
    const image = scene.add
      .image(from.x, from.y, rootArt('potion'))
      .setOrigin(0.5, 0.9)
      .setDepth(5000);
    this.image = image;
    playSound('roll');
    this.events.onThrow();
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 640,
      onUpdate: (tween) => {
        const t = tween.getValue() ?? 1;
        if (!image.active) return;
        image
          .setPosition(
            from.x + (to.x - from.x) * t,
            from.y + (to.y - from.y) * t - Math.sin(t * Math.PI) * 70,
          )
          .setAngle(t * 360);
      },
      onComplete: () => {
        if (!image.active) return;
        this.hasLanded = true;
        image.setPosition(to.x, to.y).setAngle(0).setDepth(to.y);
        this.glow = addGlow(scene, to.x, to.y - 12, {
          radius: 34,
          alpha: 0.7,
          depth: to.y + 1,
          color: TEAL,
        });
        scene.tweens.add({
          targets: image,
          y: to.y - 5,
          duration: 420,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      },
    });
  }

  private drink(): void {
    const { scene, hero, target } = this.show;
    this.clearBottle();
    target.drinkPotion(PUPPETEER.potionMs);
    playSound('heal');
    for (const [radius, color] of [
      [50, PINK],
      [90, TEAL],
    ] as const)
      addPulse(scene, hero.x, hero.y - 14, { radius, depth: 5000, color });
    floatText(scene, { x: hero.x, y: hero.y - 46 }, 'Tudo no lugar!', '#a6fff0', true);
  }

  /** Um arco em cima da cabeça mostra quanto falta. */
  private drawClock(): void {
    const { target, hero } = this.show;
    this.clock.clear();
    const share = target.potionLeft / PUPPETEER.potionMs;
    if (share <= 0) return;
    const { x, y } = { x: hero.x, y: hero.y - 50 };
    this.clock.lineStyle(4, 0x100c20, 0.8).strokeCircle(x, y, 6);
    this.clock
      .lineStyle(3, share < 0.3 ? PINK : TEAL, 1)
      .beginPath()
      .arc(x, y, 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * share)
      .strokePath();
  }

  private clearBottle(): void {
    if (this.image) this.show.scene.tweens.killTweensOf(this.image);
    this.image?.destroy();
    this.glow?.destroy();
    this.image = undefined;
    this.glow = undefined;
  }

  destroy(): void {
    this.clearBottle();
    this.clock.destroy();
  }
}
