import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { progressStore } from '@/shared/stores/progressStore';
import { floatText, playSparks } from '../combat/combatEffects';
import { addGlow } from '../effects/light';
import { brasaArt, HOUND_FRAME, LAVA_COLORS } from './art';

const FRAMES = {
  run: [0, 1, 2, 3],
  sit: [4, 5],
  bow: [6, 7],
  growl: [8, 9],
  lie: [10],
  bite: [11],
};
export type HoundPose = keyof typeof FRAMES;
const NEAR = 46;
const FAR = 260;
const PACE = 132;
/** De quanto em quanto tempo ele resolve deitar no meio do caminho. */
const NAP = { every: 38000, lasts: 9000 };

const hasHound = () =>
  ['dog', 'bells', 'met', 'defeated', 'told'].includes(progressStore.getState().brasa);

/** Carvão, o cão de pedra e brasa: anda junto, abana o rabo e deita onde não deve. */
export class Hound {
  readonly sprite: Phaser.GameObjects.Sprite;
  private readonly glow: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private pose: HoundPose = 'sit';
  private time = 0;
  private napIn = NAP.every;
  private napping = 0;
  private busy = false;

  static preload(scene: Phaser.Scene): void {
    scene.load.spritesheet(brasaArt('hound'), 'assets/brasa/hound.png', HOUND_FRAME);
    scene.load.image(brasaArt('bone'), 'assets/brasa/bone.png');
  }

  /** Nada, enquanto ele ainda espera na porta da forja. */
  static join(scene: Phaser.Scene, hero: Point): Hound | undefined {
    return hasHound() ? new Hound(scene, { x: hero.x + 34, y: hero.y + 4 }) : undefined;
  }

  constructor(
    private readonly scene: Phaser.Scene,
    at: Point,
  ) {
    this.shadow = scene.add.ellipse(at.x, at.y, 44, 12, 0x0c0814, 0.35).setDepth(1);
    this.sprite = scene.add.sprite(at.x, at.y, brasaArt('hound'), 4).setOrigin(0.5, 0.94);
    this.glow = addGlow(scene, at.x, at.y, {
      radius: 34,
      alpha: 0.3,
      depth: at.y,
      color: 0xff8a3c,
    });
    this.place();
  }

  get x(): number {
    return this.sprite.x;
  }

  get y(): number {
    return this.sprite.y;
  }

  get isNapping(): boolean {
    return this.napping > 0;
  }

  /** Uma cena manda nele. */
  act(pose: HoundPose | null, lookAt?: Point): void {
    this.busy = pose !== null;
    if (pose) this.pose = pose;
    if (lookAt) this.sprite.setFlipX(lookAt.x < this.x);
    this.place();
  }

  settleAt({ x, y }: Point): void {
    this.sprite.setPosition(x, y);
    this.place();
  }

  /** Só a respiração, para as cenas. */
  breathe(deltaMs: number): void {
    this.time += deltaMs;
    this.place();
  }

  runTo(to: Point, speed = PACE * 1.7): Promise<void> {
    this.busy = true;
    this.pose = 'run';
    this.sprite.setFlipX(to.x < this.x);
    const far = Math.hypot(to.x - this.x, to.y - this.y);
    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: this.sprite,
        x: to.x,
        y: to.y,
        duration: (far / speed) * 1000,
        onUpdate: () => this.place(),
        onComplete: () => resolve(),
      });
    });
  }

  update(deltaMs: number, hero: Point, growlAt?: Point): void {
    this.time += deltaMs;
    if (this.busy) {
      this.place();
      return;
    }
    const [dx, dy] = [hero.x - this.x, hero.y - this.y];
    const far = Math.hypot(dx, dy);
    if (far > FAR) this.settleAt({ x: hero.x + 34, y: hero.y + 4 });
    this.napIn -= deltaMs;
    this.napping = Math.max(0, this.napping - deltaMs);
    if (this.napIn <= 0 && far < 90) {
      this.napIn = NAP.every;
      this.napping = NAP.lasts;
    }
    const foe = growlAt && Math.hypot(growlAt.x - this.x, growlAt.y - this.y) < 74;
    if (this.napping) this.pose = 'lie';
    else if (far > NEAR) {
      this.pose = 'run';
      const step = Math.min(far - NEAR + 1, (PACE * (far > 110 ? 1.6 : 1) * deltaMs) / 1000);
      this.sprite.setPosition(this.x + (dx / far) * step, this.y + (dy / far) * step);
      this.sprite.setFlipX(dx < 0);
    } else if (foe) {
      this.pose = 'growl';
      this.sprite.setFlipX(growlAt.x < this.x);
    } else this.pose = 'sit';
    this.place();
  }

  async pet(): Promise<void> {
    this.napping = 0;
    this.act('sit');
    playSound('heal');
    for (let i = 0; i < 4; i++) {
      floatText(
        this.scene,
        { x: this.x + (i % 2 ? 10 : -10), y: this.y - 48 },
        '♥',
        '#ff8a7a',
        true,
      );
      playSparks(this.scene, { x: this.x - 20, y: this.y - 22 }, LAVA_COLORS, 6, this.y + 4);
      await this.wait(260);
    }
    this.act(null);
  }

  /** Vai, busca e volta com cara de quem fez uma coisa enorme. */
  async fetch(hero: Point, resolve: (point: Point) => Point): Promise<void> {
    this.napping = 0;
    this.act('bow', hero);
    const side = this.sprite.flipX ? -1 : 1;
    const to = resolve({ x: hero.x + side * 120, y: hero.y + 22 });
    const bone = this.scene.add.image(hero.x, hero.y - 24, brasaArt('bone')).setDepth(to.y + 1);
    this.scene.tweens.add({ targets: bone, x: to.x, y: to.y - 4, angle: 720, duration: 620 });
    playSound('roll');
    await this.wait(420);
    await this.runTo(to);
    bone.setVisible(false);
    playSound('pop');
    await this.runTo({ x: hero.x + side * 34, y: hero.y + 4 });
    bone.destroy();
    this.act('bow', hero);
    await this.wait(500);
    this.act(null);
  }

  destroy(): void {
    for (const part of [this.sprite, this.glow, this.shadow]) part.destroy();
  }

  private wait(ms: number): Promise<void> {
    return new Promise((done) => this.scene.time.delayedCall(ms, done));
  }

  private place(): void {
    const frames = FRAMES[this.pose];
    const speed = this.pose === 'run' ? 80 : this.pose === 'sit' || this.pose === 'bow' ? 130 : 200;
    const { x, y } = this.sprite;
    this.sprite.setFrame(frames[Math.floor(this.time / speed) % frames.length] ?? 0).setDepth(y);
    this.shadow.setPosition(x, y - 1);
    this.glow.setPosition(x, y - 22).setDepth(y - 1);
  }
}
