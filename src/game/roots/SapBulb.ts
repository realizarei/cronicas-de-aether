import type * as Phaser from 'phaser';
import type { RootBulb } from '@/content/maps/roots';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { rootArt, SAP_COLORS, SAP_LIGHT } from './art';

const HITS = 3;
const VEIN_SPEED = 0.42;

/** Bulbo de seiva: estoura com alguns golpes e manda a luz dele pela raiz até a tranca. */
export class SapBulb implements Target {
  readonly radius = 16;
  private hits = 0;
  private readonly image: Phaser.GameObjects.Image;
  private readonly glow: Phaser.GameObjects.Image | undefined;

  constructor(
    private readonly scene: Phaser.Scene,
    readonly bulb: RootBulb,
    private spent: boolean,
    private readonly onArrive: () => void,
  ) {
    const { x, y } = bulb;
    this.image = scene.add
      .image(x, y, rootArt(spent ? 'bulb-spent' : 'bulb'))
      .setOrigin(0.5, 1)
      .setDepth(y);
    if (spent) return;
    this.glow = addGlow(scene, x, y - 22, {
      radius: 52,
      alpha: 0.45,
      depth: y + 1,
      color: SAP_LIGHT,
    });
    scene.tweens.add({
      targets: this.glow,
      alpha: 0.85,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  get center(): Point {
    return { x: this.bulb.x, y: this.bulb.y - 20 };
  }

  get alive(): boolean {
    return !this.spent;
  }

  hurt(): void {
    if (this.spent) return;
    this.hits += 1;
    const { scene, image } = this;
    playSparks(scene, this.center, SAP_COLORS, 10, this.bulb.y + 2);
    scene.tweens.killTweensOf(image);
    image.setScale(1.2, 0.82);
    scene.tweens.add({
      targets: image,
      scaleX: 1,
      scaleY: 1,
      duration: 420,
      ease: 'Elastic.easeOut',
    });
    if (this.hits >= HITS) this.pop();
  }

  private pop(): void {
    this.spent = true;
    const { x, y } = this.center;
    this.image.setTexture(rootArt('bulb-spent'));
    this.glow?.destroy();
    playSparks(this.scene, { x, y }, SAP_COLORS, 44, this.bulb.y + 40);
    addPulse(this.scene, x, y, { radius: 120, depth: this.bulb.y + 40, color: SAP_LIGHT });
    playSound('stomp');
    this.scene.cameras.main.shake(220, 0.005);
    void this.runVein();
  }

  /** Uma gota de luz corre pela raiz, deixando rastro. */
  private async runVein(): Promise<void> {
    const { scene } = this;
    const { vein } = this.bulb;
    const start = vein[0] ?? this.bulb;
    const drop = addGlow(scene, start.x, start.y, {
      radius: 22,
      alpha: 1,
      depth: 3,
      color: SAP_LIGHT,
    });
    let from = start;
    for (const to of vein.slice(1)) {
      const long = Math.hypot(to.x - from.x, to.y - from.y);
      const trail = scene.add
        .line(0, 0, from.x, from.y, to.x, to.y, 0xffe27a, 0.55)
        .setOrigin(0)
        .setLineWidth(1)
        .setDepth(2);
      scene.tweens.add({ targets: trail, alpha: 0.25, duration: 1600 });
      await new Promise<void>((resolve) => {
        scene.tweens.add({
          targets: drop,
          x: to.x,
          y: to.y,
          duration: long / VEIN_SPEED,
          onComplete: () => resolve(),
        });
      });
      from = to;
    }
    drop.destroy();
    this.onArrive();
  }
}
