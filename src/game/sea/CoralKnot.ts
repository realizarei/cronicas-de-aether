import type * as Phaser from 'phaser';
import type { Knot } from '@/content/maps/coralVillage';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, playSparks } from '../combat/combatEffects';
import { addGlow, addPulse } from '../effects/light';
import { CORAL_COLORS, seaArt } from './art';

const REACH = { rx: 44, ry: 30 };
const HEART = 0xf2695f;
const CRACKS = 2;
const VEIN = { steps: 34, beats: 4, beatMs: 2600 };

/** Nó de coral duro, ligado à casa por uma raiz em que a tristeza corre. */
export class CoralKnot {
  private left: number;
  private time = 0;
  private readonly image: Phaser.GameObjects.Image;
  private readonly glow: Phaser.GameObjects.Image;
  private readonly root: Phaser.GameObjects.Graphics;
  private readonly beats: Phaser.GameObjects.Graphics;
  private readonly path: Point[];

  constructor(
    private readonly scene: Phaser.Scene,
    readonly knot: Knot,
    house: Point,
    isBroken: boolean,
    private readonly onBreak: (knot: Knot) => void,
  ) {
    const { x, y, hits } = knot;
    this.left = isBroken ? 0 : hits;
    this.path = Array.from({ length: VEIN.steps + 1 }, (_, i) => {
      const k = i / VEIN.steps;
      const wave = Math.sin(k * Math.PI * 3) * 13 * Math.sin(k * Math.PI);
      const [dx, dy] = [house.x - x, house.y - 12 - y];
      const length = Math.hypot(dx, dy);
      return {
        x: Math.round(x + dx * k - (dy / length) * wave),
        y: Math.round(y - 8 + dy * k + (dx / length) * wave),
      };
    });
    this.root = scene.add.graphics().setDepth(0.4);
    this.beats = scene.add.graphics().setDepth(0.75);
    this.image = scene.add.image(x, y, seaArt('knot-0')).setOrigin(0.5, 1).setDepth(y);
    this.glow = addGlow(scene, x, y - 30, { radius: 52, alpha: 0.4, depth: y + 1, color: HEART });
    this.drawRoot();
    if (isBroken) this.crumble();
  }

  get isBroken(): boolean {
    return this.left <= 0;
  }

  touches({ x, y }: Point): boolean {
    const { knot } = this;
    return Math.hypot((x - knot.x) / REACH.rx, (y - knot.y + 8) / REACH.ry) < 1;
  }

  /** Um ouriço bateu. */
  strike(): void {
    if (this.isBroken) return;
    this.left--;
    const { x, y, hits } = this.knot;
    playSound('critical');
    this.scene.cameras.main.shake(160, 0.004);
    playSparks(this.scene, { x, y: y - 30 }, CORAL_COLORS, 26, y + 2);
    if (this.isBroken) {
      for (const radius of [60, 120])
        addPulse(this.scene, x, y - 20, { radius, depth: y + 300, color: HEART });
      this.crumble();
      this.onBreak(this.knot);
      return;
    }
    const cracks = Math.max(1, Math.round((1 - this.left / hits) * CRACKS));
    this.image.setTexture(seaArt(`knot-${cracks}`));
    flash(this.image);
    this.scene.tweens.add({
      targets: this.image,
      x: { from: x - 3, to: x },
      duration: 260,
      ease: 'Bounce.easeOut',
    });
  }

  update(deltaMs: number): void {
    if (this.isBroken) return;
    this.time += deltaMs;
    this.beats.clear();
    for (let i = 0; i < VEIN.beats; i++) {
      const k = (this.time / VEIN.beatMs + i / VEIN.beats) % 1;
      const at = this.path[Math.round(k * VEIN.steps)];
      if (!at) continue;
      this.beats
        .fillStyle(HEART, Math.sin(k * Math.PI))
        .fillRect(at.x - 4, at.y - 3, 8, 6)
        .fillStyle(0xffffff, Math.sin(k * Math.PI))
        .fillRect(at.x - 2, at.y - 2, 3, 2);
    }
    this.glow.setAlpha(0.32 + Math.sin(this.time / 260) * 0.14);
  }

  private drawRoot(): void {
    for (const [color, thick] of [
      [0x271f3d, 13],
      [0x544868, 9],
      [0x79688f, 4],
    ] as const) {
      this.root.fillStyle(color);
      for (let i = 1; i < this.path.length; i++) {
        const [a, b] = [this.path[i - 1], this.path[i]];
        if (!a || !b) continue;
        const count = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 3);
        for (let j = 0; j < count; j++) {
          const x = Math.round(a.x + ((b.x - a.x) * j) / count);
          const y = Math.round(a.y + ((b.y - a.y) * j) / count);
          const size = thick - Math.round(((i / VEIN.steps) * thick) / 4);
          this.root.fillRect(x - (size >> 1), y - (size >> 1) + (thick < 5 ? -2 : 0), size, size);
        }
      }
    }
  }

  private crumble(): void {
    this.image.setTexture(seaArt('rubble'));
    this.glow.setVisible(false);
    this.beats.clear();
    this.scene.tweens.add({ targets: this.root, alpha: 0, duration: 900 });
  }
}
