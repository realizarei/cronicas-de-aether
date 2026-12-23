import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { addGlow, GOLD } from '../effects/light';

export const STALKER = { key: 'devourer', frameWidth: 133, frameHeight: 195 };
/** Onde brilham as luzes presas no peito, a partir do pé. */
const CHEST: readonly (readonly [number, number])[] = [
  [-6, -119],
  [7, -112],
  [-2, -103],
  [11, -125],
  [-11, -108],
];
const STEP_MS = 760;
const STEPS = 6;
const STRIDE = 30;

/** A coisa entre as árvores. Passa, para, olha e vai embora. Não ataca. */
export class Stalker {
  readonly position: { x: number; y: number };
  private readonly body: Phaser.GameObjects.Image;
  private readonly lights: Phaser.GameObjects.Image[];
  private readonly haze: Phaser.GameObjects.Image;

  constructor(
    private readonly scene: Phaser.Scene,
    { x, y }: Point,
  ) {
    this.position = { x: x + STEPS * STRIDE, y };
    this.haze = addGlow(scene, x, y - 86, {
      radius: 120,
      alpha: 0,
      depth: y - 2,
      color: 0x5f7fa8,
    });
    this.body = scene.add.image(x, y, STALKER.key, 0).setOrigin(0.5, 1).setDepth(y).setAlpha(0);
    this.lights = CHEST.map(() =>
      addGlow(scene, x, y, { radius: 9, alpha: 0, depth: y + 1, color: GOLD }),
    );
    this.place(0);
  }

  /** O passeio inteiro. Devolve o controle a quem chamou em cada parada. */
  async pass(onStare: () => void): Promise<void> {
    this.fade(1, 1400);
    for (let i = 0; i < STEPS; i++) await this.step(-1);
    await this.wait(900);
    this.body.setFrame(1);
    playSound('heart');
    onStare();
    await this.wait(4200);
    this.body.setFrame(0);
    for (let i = 0; i < 4; i++) {
      if (i === 1) this.fade(0, 2400);
      await this.step(-1);
    }
    this.destroy();
  }

  private async step(side: number): Promise<void> {
    const { scene, position } = this;
    const from = position.x;
    await new Promise<void>((resolve) => {
      scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: STEP_MS,
        ease: 'Sine.easeInOut',
        onUpdate: (tween) => {
          const t = tween.getValue() ?? 1;
          position.x = from + side * STRIDE * t;
          this.place(Math.sin(t * Math.PI) * 5);
        },
        onComplete: () => resolve(),
      });
    });
    scene.cameras.main.shake(130, 0.0025);
    playSound('sink');
  }

  private place(rise: number): void {
    const { x, y } = this.position;
    this.body.setPosition(Math.round(x), Math.round(y - rise));
    this.haze.setPosition(x, y - 86);
    this.lights.forEach((light, i) => {
      const [dx, dy] = CHEST[i] ?? [0, 0];
      light.setPosition(x + dx, y + dy - rise);
    });
  }

  private fade(alpha: number, duration: number): void {
    this.scene.tweens.add({ targets: this.body, alpha, duration });
    this.scene.tweens.add({ targets: this.lights, alpha: alpha * 0.9, duration });
    this.scene.tweens.add({ targets: this.haze, alpha: alpha * 0.3, duration });
  }

  private wait(ms: number): Promise<void> {
    return new Promise((resolve) => this.scene.time.delayedCall(ms, resolve));
  }

  private destroy(): void {
    for (const part of [this.body, this.haze, ...this.lights]) part.destroy();
  }
}
