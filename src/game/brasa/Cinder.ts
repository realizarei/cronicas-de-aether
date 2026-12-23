import type * as Phaser from 'phaser';
import { SLAG } from '@/content/slag';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { brasaArt, LAVA_COLORS } from './art';
import type { Hound } from './Hound';

export const CINDER_FRAME = { frameWidth: 56, frameHeight: 64 };
const RUN = 148;
const DASH = 400;
const TIMES = { run: 1900, aim: 520, dash: 420, freeMs: 5200 };
type State = 'run' | 'aim' | 'dash' | 'held' | 'still';

interface World {
  scene: Phaser.Scene;
  hero: Target;
  hound: Hound;
  marks: Phaser.GameObjects.Graphics;
  keep: (point: Point) => Point;
  wound: (damage: number) => void;
}

/** O que sobra do Rei: um corpo pequeno de fogo. Só dá para acertar quando o Carvão segura. */
export class Cinder implements Target {
  readonly radius = 18;
  readonly at: { x: number; y: number };
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly glow: Phaser.GameObjects.Image;
  private state: State = 'run';
  private timer = TIMES.run;
  private time = 0;
  private free = 0;
  private angle = 0;
  private heading = { x: 1, y: 0 };
  private hasHit = false;

  constructor(
    private readonly world: World,
    at: Point,
  ) {
    this.at = { ...at };
    this.sprite = world.scene.add.sprite(at.x, at.y, brasaArt('cinder'), 0).setOrigin(0.5, 0.95);
    this.glow = addGlow(world.scene, at.x, at.y, {
      radius: 70,
      alpha: 0.6,
      depth: at.y,
      color: 0xff8a3c,
    });
  }

  get center(): Point {
    return { x: this.at.x, y: this.at.y - 18 };
  }

  get alive(): boolean {
    return this.state !== 'still';
  }

  get isHeld(): boolean {
    return this.state === 'held';
  }

  hurt({ damage, critical }: Hit): void {
    if (!this.alive || !damage) return;
    const { scene, wound } = this.world;
    const { x, y } = this.center;
    if (!this.isHeld) {
      floatText(scene, { x, y: y - 26 }, 'Escapou!', '#ffd9b0');
      return;
    }
    const dealt = Math.round(damage * 1.15);
    floatText(
      scene,
      { x: x + (Math.random() - 0.5) * 20, y: y - 30 },
      `${dealt}`,
      '#ffd34d',
      critical,
    );
    playSparks(scene, { x, y }, LAVA_COLORS, 14, this.at.y + 4);
    flash(this.sprite, 0xffffff, 60);
    wound(dealt);
  }

  fade(): void {
    this.state = 'still';
    this.sprite.setFrame(7);
    this.world.marks.clear();
    this.world.scene.tweens.add({
      targets: [this.sprite, this.glow],
      alpha: 0,
      delay: 1400,
      duration: 1500,
    });
  }

  update(deltaMs: number): void {
    if (this.state === 'still') return;
    this.time += deltaMs;
    this.timer -= deltaMs;
    const { hero, keep, marks, scene, hound } = this.world;
    const { x, y } = hero.center;
    if (this.state === 'run') {
      this.free += deltaMs;
      // Foge em volta da cratera, sempre longe.
      const away = Math.atan2(this.at.y - y, this.at.x - x);
      this.angle = away + Math.sin(this.time / 700) * 1.3;
      this.go(Math.cos(this.angle) * RUN, Math.sin(this.angle) * RUN * 0.8, deltaMs);
      this.chase(deltaMs);
      if (this.free > TIMES.freeMs && Math.hypot(hound.x - this.at.x, hound.y - this.at.y) < 46) {
        this.bitten();
        return;
      }
      if (this.timer <= 0) this.enter('aim', TIMES.aim);
    } else if (this.state === 'aim') {
      this.chase(deltaMs);
      const [dx, dy] = [x - this.at.x, y + 13 - this.at.y];
      const far = Math.max(1, Math.hypot(dx, dy));
      if (this.timer > 160) this.heading = { x: dx / far, y: dy / far };
      marks
        .lineStyle(26, 0xff6a3a, 0.35)
        .lineBetween(
          this.at.x,
          this.at.y - 6,
          this.at.x + this.heading.x * 180,
          this.at.y - 6 + this.heading.y * 180,
        );
      if (this.timer > 0) {
        this.draw();
        return;
      }
      this.enter('dash', TIMES.dash);
      playSound('wind');
    } else if (this.state === 'dash') {
      this.go(this.heading.x * DASH, this.heading.y * DASH, deltaMs);
      playSparks(scene, this.at, LAVA_COLORS, 2, this.at.y);
      if (!this.hasHit && Math.hypot(x - this.at.x, y + 13 - this.at.y) < 26) {
        this.hasHit = true;
        hero.hurt({ damage: SLAG.damage.dash, critical: false, from: this.at, knockback: 220 });
      }
      if (this.timer <= 0) this.enter('run', TIMES.run);
    } else if (this.state === 'held') {
      this.at.x += Math.sin(this.time / 36) * 0.9;
      hound.settleAt({ x: this.at.x - 34, y: this.at.y + 3 });
      if (this.timer <= 0) {
        this.free = 0;
        this.enter('run', TIMES.run);
      }
    }
    const kept = keep(this.at);
    this.at.x = kept.x;
    this.at.y = kept.y;
    this.draw();
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.timer = ms;
    this.hasHit = false;
  }

  private go(vx: number, vy: number, deltaMs: number): void {
    this.at.x += (vx * deltaMs) / 1000;
    this.at.y += (vy * deltaMs) / 1000;
  }

  /** O Carvão corre atrás o tempo todo. */
  private chase(deltaMs: number): void {
    const { hound } = this.world;
    const [dx, dy] = [this.at.x - hound.x, this.at.y - hound.y];
    const far = Math.max(1, Math.hypot(dx, dy));
    const pace = this.free > TIMES.freeMs ? 250 : 118;
    const step = Math.min(Math.max(0, far - 30), (pace * deltaMs) / 1000);
    hound.act(step > 0.2 ? 'run' : 'growl', this.at);
    hound.settleAt({ x: hound.x + (dx / far) * step, y: hound.y + (dy / far) * step });
  }

  private bitten(): void {
    const { scene, hound } = this.world;
    this.enter('held', SLAG.heldMs);
    hound.settleAt({ x: this.at.x - 34, y: this.at.y + 3 });
    hound.act('bite', this.at);
    playSound('critical');
    scene.cameras.main.shake(200, 0.009);
    floatText(
      scene,
      { x: this.at.x, y: this.at.y - 66 },
      'O Carvão segurou! AGORA!',
      '#ffe27a',
      true,
    );
  }

  private draw(): void {
    const { x, y } = this.at;
    const frame = {
      run: Math.floor(this.time / 90) % 4,
      aim: 4,
      dash: 4,
      held: 5 + (Math.floor(this.time / 80) % 2),
      still: 7,
    }[this.state];
    this.sprite.setPosition(Math.round(x), Math.round(y)).setDepth(y).setFrame(frame);
    this.glow.setPosition(x, y - 18).setDepth(y - 1);
  }
}
