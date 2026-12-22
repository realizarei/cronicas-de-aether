import type * as Phaser from 'phaser';
import type { Splinter } from '@/content/maps/azhar';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { azharArt, SPLINTER_COLORS } from './art';

const GLOW = 0x9a80ff;

/** Uma farpa da Estrela cravada em Azhar. */
export class Thorn implements Target {
  readonly radius = 25;
  private health: number;
  private readonly image: Phaser.GameObjects.Image;
  private readonly glow: Phaser.GameObjects.Image;

  constructor(
    private readonly scene: Phaser.Scene,
    readonly splinter: Splinter,
    isGone: boolean,
    /** Tira vida da barra. */
    private readonly wound: (damage: number) => void,
    private readonly onOut: () => void,
  ) {
    const { x, y, health } = splinter;
    this.health = isGone ? 0 : health;
    this.image = scene.add
      .image(x, y, azharArt(isGone ? 'splinter-broken' : 'splinter'))
      .setOrigin(0.5, 1)
      .setDepth(y);
    this.glow = addGlow(scene, x, y - 46, {
      radius: 80,
      alpha: isGone ? 0 : 0.5,
      depth: y + 1,
      color: GLOW,
    });
    if (!isGone)
      scene.tweens.add({ targets: this.glow, alpha: 0.8, duration: 700, yoyo: true, repeat: -1 });
  }

  get center(): Point {
    return { x: this.splinter.x, y: this.splinter.y - 26 };
  }

  get alive(): boolean {
    return this.health > 0;
  }

  get left(): number {
    return this.health;
  }

  hurt({ damage, critical }: Hit): void {
    if (!this.alive || !damage) return;
    const dealt = Math.min(this.health, damage);
    this.health -= dealt;
    this.wound(dealt);
    const { x, y } = this.center;
    floatText(
      this.scene,
      { x, y: y - 60 },
      `${damage}`,
      critical ? '#ffd34d' : '#ffffff',
      critical,
    );
    playSparks(
      this.scene,
      { x, y: y - 10 },
      SPLINTER_COLORS,
      critical ? 14 : 8,
      this.splinter.y + 2,
    );
    flash(this.image);
    if (!this.alive) this.pullOut();
  }

  private pullOut(): void {
    const { x, y } = this.splinter;
    this.scene.tweens.killTweensOf(this.glow);
    this.glow.setAlpha(0);
    this.image.setTexture(azharArt('splinter-broken'));
    playSound('critical');
    playSparks(this.scene, { x, y: y - 40 }, SPLINTER_COLORS, 60, y + 40);
    for (const radius of [70, 130])
      addPulse(this.scene, x, y - 30, { radius, depth: y + 400, color: GLOW });
    this.onOut();
  }
}
