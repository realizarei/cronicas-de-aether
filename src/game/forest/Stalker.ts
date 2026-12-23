import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { addGlow, GOLD } from '../effects/light';

export const STALKER = { key: 'devourer', frameWidth: 133, frameHeight: 195 };
/** Onde brilham as luzes presas no peito, a partir do pé. */
export const CHEST: readonly (readonly [number, number])[] = [
  [-6, -119],
  [7, -112],
  [-2, -103],
  [11, -125],
  [-11, -108],
];
/** Quadros de devourer.png: a passada inteira tem dois passos. */
const WALK = 20;
const TURN = [20, 21, 22, 23];
const TILT = [24, 25, 26, 27];
const BREATHE = [28, 29, 30, 31];
const STEP_MS = 1050;
const STEPS = 4;
const STRIDE = 44;

/** A coisa entre as árvores. Passa, para, olha e vai embora. Não ataca. */
export class Stalker {
  readonly position: { x: number; y: number };
  private readonly body: Phaser.GameObjects.Image;
  private readonly lights: Phaser.GameObjects.Image[];
  private readonly haze: Phaser.GameObjects.Image;
  private walked = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    { x, y }: Point,
    /** Cada passo sacode o que estiver em volta. */
    private readonly onStep: () => void,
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
    await this.wait(700);
    // Primeiro ele vira o rosto. Só depois entorta a cabeça.
    await this.show(TURN, 130);
    playSound('heart');
    onStare();
    await this.wait(1100);
    await this.show(TILT, 95);
    for (let i = 0; i < 3; i++) await this.show(BREATHE, 260);
    await this.show([...TILT].reverse(), 60);
    await this.show([...TURN].reverse(), 90);
    for (let i = 0; i < 4; i++) {
      if (i === 1) this.fade(0, 2400);
      await this.step(-1);
    }
    this.destroy();
  }

  /** Mostra uma sequência de quadros, um de cada vez. */
  private async show(frames: readonly number[], each: number): Promise<void> {
    for (const frame of frames) {
      this.body.setFrame(frame);
      await this.wait(each);
    }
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
          // O desenho anda junto com o corpo, para o pé não escorregar.
          const half = WALK / 2;
          this.body.setFrame((this.walked * half + Math.floor(t * half)) % WALK);
          this.place(Math.sin(t * Math.PI) * 4);
        },
        onComplete: () => resolve(),
      });
    });
    this.walked += 1;
    this.onStep();
    scene.cameras.main.shake(170, 0.003);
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
