import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { inLee, leeOf, WIND, type Wind, windAt } from '@/core/movement/wind';
import { playSound } from '@/shared/audio/playSound';
import { pixelTexture } from '../effects/textures';

const HAZE = 0xf0a552;
const STREAK = [0xffffff, 0xfff3c4, 0xffe29a, 0xc97a4a];

/** A tempestade de areia: o que se vê, o que se ouve e quanto ela empurra. */
export class Storm {
  private time = 0;
  private wind: Wind = windAt(0);
  private readonly haze: Phaser.GameObjects.Rectangle;
  private readonly calm: Phaser.GameObjects.Graphics;
  private readonly streaks: Record<1 | -1, Phaser.GameObjects.Particles.ParticleEmitter>;

  constructor(
    scene: Phaser.Scene,
    private readonly shelters: readonly Point[],
    front: number,
    private readonly onWarn: () => void,
  ) {
    const { width, height } = scene.scale;
    this.haze = scene.add
      .rectangle(0, 0, width, height, HAZE)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(front)
      .setAlpha(0);
    this.calm = scene.add.graphics().setDepth(2);
    const blow = (direction: 1 | -1) =>
      scene.add
        .particles(0, 0, pixelTexture(scene), {
          x:
            direction > 0
              ? { min: -120, max: width * 0.5 }
              : { min: width * 0.5, max: width + 120 },
          y: { min: -10, max: height },
          speedX: { min: 420 * direction, max: 700 * direction },
          speedY: { min: 10, max: 60 },
          lifespan: { min: 500, max: 900 },
          scaleX: { min: 10, max: 44 },
          scaleY: { min: 1, max: 2 },
          alpha: { values: [0, 0.9, 0] },
          tint: STREAK,
          quantity: 2,
          frequency: 14,
          emitting: false,
        })
        .setScrollFactor(0)
        .setDepth(front + 1);
    this.streaks = { 1: blow(1), [-1]: blow(-1) } as Storm['streaks'];
  }

  /** Quanto o vento anda com quem está em `at` neste quadro, em pixels. */
  update(deltaMs: number, at: Point): number {
    const before = this.wind;
    this.time += deltaMs;
    this.wind = windAt(this.time);
    const { phase, direction, force } = this.wind;
    if (phase !== before.phase) this.change();
    this.haze.alpha +=
      ((phase === 'gust' ? 0.36 : phase === 'warn' ? 0.13 : 0) - this.haze.alpha) * 0.06;
    this.drawCalm();
    if (!force || inLee(at, this.shelters, direction)) return 0;
    return (WIND.push * force * direction * deltaMs) / 1000;
  }

  /** Sai do vento de uma vez, como quem passa de uma esquina. */
  hush(): void {
    this.streaks[1].stop();
    this.streaks[-1].stop();
    this.haze.setAlpha(0);
    this.calm.clear();
    this.time = 0;
    this.wind = windAt(0);
  }

  private change(): void {
    const { phase, direction } = this.wind;
    if (phase === 'warn') {
      playSound('breeze');
      this.streaks[direction].setFrequency(70, 1).start();
      this.onWarn();
    } else if (phase === 'gust') {
      playSound('wind');
      this.streaks[direction].setFrequency(8, 7);
    } else {
      this.streaks[1].stop();
      this.streaks[-1].stop();
    }
  }

  /** Mostra onde o ar vai ficar parado, do aviso até o fim da rajada. */
  private drawCalm(): void {
    const { phase, direction } = this.wind;
    this.calm.clear();
    if (phase === 'calm') return;
    const pulse = 0.5 + Math.sin(this.time / 130) * 0.2;
    for (const shelter of this.shelters) {
      const { x, y } = leeOf(shelter, direction);
      this.calm
        .fillStyle(0x7ff0dc, phase === 'warn' ? 0.2 + pulse * 0.2 : 0.32)
        .fillEllipse(x, y, 92, 56)
        .lineStyle(3, 0x35c4c0, phase === 'warn' ? pulse + 0.35 : 0.9)
        .strokeEllipse(x, y, 92, 56);
    }
  }
}
