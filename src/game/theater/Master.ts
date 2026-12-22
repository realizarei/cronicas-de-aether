import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { rootArt } from '../roots/art';

export type Mood = 'idle' | 'cast' | 'stunned' | 'laugh' | 'limp';

const FRAMES: Record<Mood, { start: number; end: number; frameRate: number }> = {
  idle: { start: 0, end: 1, frameRate: 3 },
  cast: { start: 2, end: 3, frameRate: 7 },
  stunned: { start: 4, end: 5, frameRate: 4 },
  laugh: { start: 6, end: 7, frameRate: 8 },
  limp: { start: 8, end: 8, frameRate: 1 },
};
/** Onde estão as quatro mãos em cada quadro, a partir do pé. */
const HANDS: Record<Mood, readonly Point[]> = {
  idle: [
    [-34, -50],
    [34, -50],
    [-24, -32],
    [24, -32],
  ].map(([x = 0, y = 0]) => ({ x, y })),
  cast: [
    [-32, -91],
    [32, -91],
    [-41, -69],
    [41, -69],
  ].map(([x = 0, y = 0]) => ({ x, y })),
  stunned: [
    [-25, -19],
    [25, -19],
    [-18, -12],
    [18, -12],
  ].map(([x = 0, y = 0]) => ({ x, y })),
  laugh: [
    [-17, -56],
    [17, -56],
    [-31, -37],
    [31, -37],
  ].map(([x = 0, y = 0]) => ({ x, y })),
  limp: [
    [-16, -14],
    [16, -14],
    [-10, -8],
    [10, -8],
  ].map(([x = 0, y = 0]) => ({ x, y })),
};
const SKY = 330;

/** O corpo do Titereiro. Flutua, porque alguma coisa também o segura. */
export class Master {
  readonly sprite: Phaser.GameObjects.Sprite;
  readonly ground: { x: number; y: number };
  /** Altura acima do chão. */
  lift = 0;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private readonly ropes: Phaser.GameObjects.Graphics;
  private mood: Mood = 'idle';
  private time = 0;
  /** O quanto os fios das costas dele aparecem. Quase nada, até o fim. */
  ropeAlpha = 0.16;

  constructor(
    private readonly scene: Phaser.Scene,
    at: Point,
  ) {
    this.ground = { x: at.x, y: at.y };
    this.ropes = scene.add.graphics();
    this.shadow = scene.add.ellipse(at.x, at.y, 46, 15, 0x1a1033, 0.5).setDepth(1);
    this.sprite = scene.add.sprite(at.x, at.y, rootArt('titereiro')).setOrigin(0.5, 1);
    for (const [name, { start, end, frameRate }] of Object.entries(FRAMES)) {
      const key = rootArt(`titereiro-${name}`);
      if (scene.anims.exists(key)) continue;
      const frames = scene.anims.generateFrameNumbers(rootArt('titereiro'), { start, end });
      scene.anims.create({ key, frames, frameRate, repeat: -1 });
    }
    this.feel('idle');
    this.place(0);
  }

  feel(mood: Mood): void {
    this.mood = mood;
    this.sprite.play(rootArt(`titereiro-${mood}`), true);
  }

  get hands(): Point[] {
    const { x, y } = this.sprite;
    return HANDS[this.mood].map((hand) => ({ x: x + hand.x, y: y + hand.y }));
  }

  get center(): Point {
    return { x: this.ground.x, y: this.ground.y - 44 };
  }

  place(deltaMs: number): void {
    this.time += deltaMs;
    const still = this.mood === 'stunned' || this.mood === 'limp';
    const bob = still ? 0 : 5 + Math.sin(this.time / 380) * 3;
    const x = Math.round(this.ground.x);
    const y = Math.round(this.ground.y);
    const top = Math.round(y - bob - this.lift);
    this.sprite.setPosition(x, top).setDepth(y);
    this.shadow.setPosition(x, y).setScale(1 - Math.min(0.7, this.lift / 260));
    this.ropes.clear().setDepth(y - 1);
    for (const dx of [-9, -3, 4, 10])
      this.ropes
        .lineStyle(this.ropeAlpha > 0.5 ? 2 : 1, 0xa3d168, this.ropeAlpha)
        .lineBetween(x + dx, top - 58, x + dx * 1.6, top - 58 - SKY * 1.6);
  }

  /** Alguém puxa os fios dele para o alto. */
  yank(onGone: () => void): void {
    this.scene.tweens.add({
      targets: this,
      lift: SKY,
      duration: 620,
      ease: 'Back.easeIn',
      onUpdate: () => this.place(0),
      onComplete: () => {
        this.destroy();
        onGone();
      },
    });
  }

  destroy(): void {
    for (const part of [this.sprite, this.shadow, this.ropes]) part.destroy();
  }
}
