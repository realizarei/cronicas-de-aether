import type * as Phaser from 'phaser';
import { type Habit, ZUZU } from '@/content/arena';
import type { Look } from '@/core/character/look';
import type { Hit } from '@/core/combat/types';
import { directionFromVector } from '@/core/movement/direction';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { dressed } from '@/shared/dressed';
import { flash, floatText, playSlash, playSparks, SQUASH } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { Hero } from '../entities/Hero';
import { makeBody } from '../entities/heroBody';
import { drawMark } from '../mine/art';
import type { HeroController } from '../systems/HeroController';
import { SAND_COLORS } from './art';

/** A mesma Zuzu do pátio, com corpo de quem luta. */
const LOOK: Look = {
  skin: 0,
  hairColor: 6,
  eyes: 0,
  outfit: 1,
  hair: 'ponytail',
  detail: 'none',
  hat: false,
};

export type Style = 'gosma' | 'baile' | Habit;
type State =
  | 'circle'
  | 'crouch'
  | 'leap'
  | 'line'
  | 'dash'
  | 'pause'
  | 'around'
  | 'guard'
  | 'counter'
  | 'charge'
  | 'open'
  | 'still';
type Move = 'leap' | 'dash' | 'last' | 'around' | 'guard' | 'charge';

const DRILLS: Readonly<Record<Style, readonly (readonly Move[])[]>> = {
  gosma: [
    ['leap', 'leap', 'leap'],
    ['leap', 'leap'],
  ],
  baile: [
    ['dash', 'dash', 'last'],
    ['dash', 'last'],
  ],
  roll: [
    ['around', 'around', 'dash'],
    ['around', 'leap', 'around'],
  ],
  swing: [
    ['guard', 'dash'],
    ['dash', 'guard', 'last'],
  ],
  heavy: [
    ['charge', 'dash'],
    ['leap', 'charge'],
  ],
};

export interface ZuzuWorld {
  scene: Phaser.Scene;
  hero: HeroController;
  marks: Phaser.GameObjects.Graphics;
  keep: (point: Point) => Point;
  wound: (damage: number) => void;
}

/** A eterna vice. Cada página do caderno é um jeito de lutar. */
export class Zuzu implements Target {
  readonly radius = 13;
  readonly at: { x: number; y: number };
  readonly body: Hero;
  private styles: readonly Style[] = ['gosma'];
  private isFurious = false;
  private page = 0;
  private readonly halo: Phaser.GameObjects.Image;
  private state: State = 'still';
  private timer = 0;
  private whole = 1;
  private queue: Move[] = [];
  private side = 1;
  private lift = 0;
  private heading: Point = { x: 0, y: 1 };
  private aim: Point = { x: 0, y: 0 };
  private reach = 240;
  private hasHit = false;
  private rings: { x: number; y: number; time: number; hasHit: boolean }[] = [];

  constructor(
    private readonly world: ZuzuWorld,
    at: Point,
  ) {
    this.at = { ...at };
    this.body = new Hero(world.scene, at.x, at.y);
    this.body.wearBody(makeBody(world.scene, dressed('orc', 'berserker', LOOK)));
    this.body.setDepth(at.y).face('down');
    this.halo = addGlow(world.scene, at.x, at.y, {
      radius: 44,
      alpha: 0,
      depth: 2,
      color: 0x74b4ff,
    });
  }

  get center(): Point {
    return { x: this.at.x, y: this.at.y - 14 };
  }

  get alive(): boolean {
    return this.state !== 'still' && this.lift < 16;
  }

  /** Vira a página. */
  study(styles: readonly Style[], page: number, isFurious = false): void {
    this.styles = styles;
    this.page = page;
    this.isFurious = isFurious;
    this.resume();
  }

  resume(): void {
    this.queue = [];
    this.rings = [];
    this.enter('circle', 900);
    this.body.setAngle(0);
    this.tint();
  }

  halt(): void {
    this.enter('still', 0);
    this.queue = [];
    this.rings = [];
    this.lift = 0;
    this.body.lift = 0;
    this.body.setAngle(0).setPosition(Math.round(this.at.x), Math.round(this.at.y));
    this.halo.setAlpha(0);
    this.body.face('down');
  }

  hurt({ damage, critical }: Hit): void {
    if (!this.alive || !damage) return;
    const { scene, wound, hero } = this.world;
    const { x, y } = this.center;
    // Bater no brilho azul é o que ela quer.
    if (this.state === 'guard') {
      floatText(scene, { x, y: y - 26 }, 'Peguei!', '#9fd0ff', true);
      playSound('clink');
      const { dx, dy, far } = this.toHero();
      this.heading = { x: dx / far, y: dy / far };
      this.enter('counter', 330);
      return;
    }
    const isOpen = this.state === 'open';
    const dealt = Math.max(1, Math.round(damage * (isOpen ? ZUZU.exposed : ZUZU.guard)));
    floatText(
      scene,
      { x: x + (Math.random() - 0.5) * 18, y: y - 24 },
      `${dealt}`,
      isOpen ? '#ffd34d' : '#fff4e0',
      critical,
    );
    playSparks(scene, { x, y }, SAND_COLORS, 8, y + 30);
    flash(this.body, 0xffffff, 60);
    scene.time.delayedCall(70, () => this.body.active && this.tint());
    if (hero.alive) wound(dealt);
  }

  private tint(): void {
    if (this.isFurious) this.body.setTint(0xffb09a);
    else this.body.clearTint();
  }

  update(deltaMs: number): void {
    const pace = ZUZU.paces[this.isFurious ? 3 : this.page] ?? 1;
    this.timer -= deltaMs * pace;
    this.act(deltaMs * pace);
    this.spread(deltaMs);
    const safe = this.world.keep(this.at);
    this.at.x = safe.x;
    this.at.y = safe.y;
    this.body.setPosition(Math.round(safe.x), Math.round(safe.y)).setDepth(safe.y);
    this.body.lift = this.lift;
    this.halo.setPosition(safe.x, safe.y - 14);
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.timer = ms;
    this.whole = Math.max(1, ms);
    this.hasHit = false;
    this.halo.setAlpha(state === 'guard' ? 0.95 : 0);
  }

  private get k(): number {
    return Math.max(0, Math.min(1, 1 - this.timer / this.whole));
  }

  private get feet(): Point {
    const { x, y } = this.world.hero.center;
    return { x, y: y + 13 };
  }

  private toHero(): { dx: number; dy: number; far: number } {
    const { x, y } = this.feet;
    const [dx, dy] = [x - this.at.x, y - this.at.y];
    return { dx, dy, far: Math.max(1, Math.hypot(dx, dy)) };
  }

  private act(deltaMs: number): void {
    const { marks, scene } = this.world;
    const seconds = deltaMs / 1000;
    switch (this.state) {
      case 'circle':
        this.prowl(deltaMs);
        if (this.timer <= 0) this.choose();
        return;
      case 'crouch':
        this.aim = this.feet;
        this.body.setScale(1 + this.k * 0.12, 1 - this.k * 0.18);
        if (this.timer > 0) return;
        this.body.setScale(1);
        playSound('bounce');
        this.enter('leap', 620);
        return;
      case 'leap': {
        this.lift = Math.sin(this.k * Math.PI) * 82;
        if (this.k < 0.45) this.aim = this.feet;
        const pull = Math.min(1, seconds * 7);
        this.at.x += (this.aim.x - this.at.x) * pull;
        this.at.y += (this.aim.y - this.at.y) * pull;
        drawMark(marks, this.aim.x, this.aim.y, 46, this.k);
        if (this.timer > 0) return;
        this.lift = 0;
        this.land(46, ZUZU.damage.slam);
        this.rings.push({ x: this.at.x, y: this.at.y, time: 0, hasHit: false });
        this.enter('pause', 260);
        return;
      }
      case 'line': {
        const isLocked = this.k > 0.66;
        if (!isLocked) {
          const { dx, dy, far } = this.toHero();
          this.heading = { x: dx / far, y: dy / far };
          this.body.face(directionFromVector(dx, dy) ?? 'down');
        }
        const { x, y } = this.at;
        marks
          .lineStyle(26, isLocked ? 0xffffff : 0xd0524c, isLocked ? 0.5 : 0.24)
          .lineBetween(x, y, x + this.heading.x * this.reach, y + this.heading.y * this.reach);
        if (this.timer > 0) return;
        playSound('roll');
        this.body.dash(directionFromVector(this.heading.x, this.heading.y) ?? 'down');
        this.enter('dash', this.reach / 0.82);
        return;
      }
      case 'dash':
        this.rush(820 * seconds, ZUZU.damage.dash);
        if (this.timer <= 0) this.enter('pause', 230);
        return;
      case 'counter':
        this.rush(760 * seconds, ZUZU.damage.counter);
        if (this.timer <= 0) this.enter('pause', 300);
        return;
      case 'around': {
        // Rola para trás de quem gosta de rolar e bate onde ele ia parar.
        const { dx, dy, far } = this.toHero();
        if (!this.hasHit) {
          this.hasHit = true;
          this.aim = this.world.keep({
            x: this.feet.x + (dx / far) * 54,
            y: this.feet.y + (dy / far) * 40,
          });
          this.body.dash(directionFromVector(dx, dy) ?? 'down');
          playSound('roll');
        }
        const pull = Math.min(1, seconds * 11);
        if (this.k < 0.4) {
          this.at.x += (this.aim.x - this.at.x) * pull;
          this.at.y += (this.aim.y - this.at.y) * pull;
        } else drawMark(marks, this.at.x, this.at.y, 58, (this.k - 0.4) / 0.6);
        if (this.timer > 0) return;
        this.body.strike(directionFromVector(dx, dy) ?? 'down', 260);
        playSlash(scene, 'monge', this.center, Math.atan2(dy, dx), this.at.y + 1, true, 1.4);
        this.land(58, ZUZU.damage.dash);
        this.enter('pause', 260);
        return;
      }
      case 'guard': {
        const { dx, dy } = this.toHero();
        this.body.face(directionFromVector(dx, dy) ?? 'down');
        this.halo.setAlpha(0.7 + Math.sin(this.timer / 60) * 0.25);
        if (this.timer <= 0) this.next();
        return;
      }
      case 'charge': {
        this.body.setPosition(this.at.x + (Math.random() - 0.5) * 3 * this.k, this.at.y);
        drawMark(marks, this.at.x, this.at.y, 118, this.k);
        if (this.timer > 0) return;
        this.land(118, ZUZU.damage.heavy);
        scene.cameras.main.shake(320, 0.014);
        this.enter('pause', 420);
        return;
      }
      case 'pause':
        if (this.timer <= 0) this.next();
        return;
      case 'open':
        this.body.setAngle(Math.sin(this.timer / 70) * 4);
        if (this.timer > 0) return;
        this.body.setAngle(0);
        this.side = -this.side;
        this.enter('circle', 900);
        return;
      default:
    }
  }

  private prowl(deltaMs: number): void {
    const { dx, dy, far } = this.toHero();
    const pull = far > 120 ? 1 : far < 80 ? -0.8 : 0;
    this.body.speedFactor = 1.15;
    this.body.setPosition(this.at.x, this.at.y);
    this.body.move(
      (dx / far) * pull - (dy / far) * 0.7 * this.side,
      (dy / far) * pull + (dx / far) * 0.7 * this.side,
      deltaMs,
    );
    this.at.x = this.body.x;
    this.at.y = this.body.y;
  }

  private choose(): void {
    const style = this.styles[Math.floor(Math.random() * this.styles.length)] ?? 'gosma';
    const drills = DRILLS[style];
    this.queue = [...(drills[Math.floor(Math.random() * drills.length)] ?? [])];
    this.next();
  }

  private next(): void {
    const move = this.queue.shift();
    if (!move) {
      this.enter('open', this.isFurious ? ZUZU.openMs * 0.75 : ZUZU.openMs);
      return;
    }
    playSound('warn');
    if (move === 'leap') this.enter('crouch', 340);
    else if (move === 'around') this.enter('around', 980);
    else if (move === 'guard') this.enter('guard', 1500);
    else if (move === 'charge') {
      this.body.face('down');
      this.enter('charge', 1350);
    } else {
      this.reach = move === 'last' ? 330 : 210;
      this.enter('line', move === 'last' ? 820 : 560);
    }
  }

  private rush(step: number, damage: number): void {
    this.at.x += this.heading.x * step;
    this.at.y += this.heading.y * step;
    if (this.hasHit || this.toHero().far > 27) return;
    this.hasHit = true;
    const { dx, dy } = this.toHero();
    playSlash(this.world.scene, 'monge', this.center, Math.atan2(dy, dx), this.at.y + 1, true);
    this.strike(damage, 190);
  }

  private land(reach: number, damage: number): void {
    const { scene } = this.world;
    playSound('stomp');
    scene.cameras.main.shake(170, 0.007);
    addPulse(scene, this.at.x, this.at.y, { radius: reach + 14, depth: 3, color: 0xf4d09a });
    playSparks(scene, this.at, SAND_COLORS, 16, this.at.y + 2);
    const { x, y } = this.feet;
    if (Math.hypot(x - this.at.x, (y - this.at.y) / SQUASH) < reach) this.strike(damage, 200);
  }

  private strike(damage: number, knockback: number): void {
    this.world.hero.hurt({ damage, critical: false, from: { ...this.at }, knockback });
  }

  /** A onda de areia de cada queda. */
  private spread(deltaMs: number): void {
    const { marks, hero } = this.world;
    this.rings = this.rings.filter((ring) => {
      ring.time += deltaMs;
      const reach = 40 + ring.time * 0.17;
      marks
        .lineStyle(8, 0xf4d09a, 0.4)
        .strokeEllipse(ring.x, ring.y, reach * 2, reach * 2 * SQUASH)
        .lineStyle(2, 0xfff4e0, 0.95)
        .strokeEllipse(ring.x, ring.y, reach * 2, reach * 2 * SQUASH);
      const { x, y } = this.feet;
      const far = Math.hypot(x - ring.x, (y - ring.y) / SQUASH);
      if (!ring.hasHit && Math.abs(far - reach) < 9) {
        ring.hasHit = true;
        hero.hurt({
          damage: ZUZU.damage.ring,
          critical: false,
          from: { x: ring.x, y: ring.y },
          knockback: 130,
        });
      }
      return ring.time < 620;
    });
  }
}
