import type * as Phaser from 'phaser';
import { SLAG } from '@/content/slag';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks, SQUASH } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { drawMark } from '../mine/art';
import type { Armor } from './Armor';
import { brasaArt, LAVA_COLORS } from './art';

export const SLAG_FRAME = { frameWidth: 180, frameHeight: 170 };
const WALK = 44;
const GLOB = { count: 4, flyMs: 900, reach: 32, pool: 4600, burnEvery: 620 };
type State =
  'walk' | 'aim' | 'smash' | 'line' | 'thrust' | 'brace' | 'charge' | 'spit' | 'open' | 'still';
type Move = 'smash' | 'late' | 'thrust' | 'charge' | 'spit';
const COMBOS: readonly (readonly Move[])[] = [
  ['smash', 'smash'],
  ['thrust', 'late'],
  ['charge', 'smash'],
  ['spit', 'thrust'],
  ['smash', 'charge', 'late'],
  ['spit', 'smash', 'smash'],
];

interface Pool extends Point {
  time: number;
  from: Point;
  image: Phaser.GameObjects.Ellipse;
}

export interface SlagWorld {
  scene: Phaser.Scene;
  hero: Target;
  armor: Armor;
  marks: Phaser.GameObjects.Graphics;
  keep: (point: Point) => Point;
  wound: (damage: number) => void;
}

/** O Rei Escória: um corpo de metal derretido debaixo das armaduras dos outros. */
export class SlagKing implements Target {
  readonly radius = 44;
  readonly at: { x: number; y: number };
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly glow: Phaser.GameObjects.Image;
  private state: State = 'walk';
  private timer = 1400;
  private whole = 1400;
  private time = 0;
  private queue: Move[] = [];
  private last = -1;
  private strain = 0;
  private ripIn = 0;
  private aim: Point = { x: 0, y: 0 };
  private heading = { x: 0, y: 1 };
  private hasHit = false;
  private pools: Pool[] = [];
  private burnIn = 0;

  constructor(
    private readonly world: SlagWorld,
    at: Point,
  ) {
    this.at = { ...at };
    const { scene } = world;
    this.sprite = scene.add.sprite(at.x, at.y, brasaArt('slag'), 0).setOrigin(0.5, 0.95);
    this.glow = addGlow(scene, at.x, at.y - 70, {
      radius: 110,
      alpha: 0.4,
      depth: at.y - 1,
      color: 0xff7a30,
    });
  }

  get center(): Point {
    return { x: this.at.x, y: this.at.y - 48 };
  }

  get alive(): boolean {
    return this.state !== 'still';
  }

  hurt({ damage, critical }: Hit): void {
    if (!this.alive || !damage) return;
    const { scene, armor, wound, hero, keep } = this.world;
    const isOpen = this.state === 'open';
    const dealt = Math.max(1, Math.round(damage * armor.guard * (isOpen ? 1.25 : 0.8)));
    const { x, y } = this.center;
    const at = { x: x + (Math.random() - 0.5) * 40, y: y - 40 };
    floatText(scene, at, `${dealt}`, isOpen ? '#ffd34d' : '#ffd9b0', critical);
    playSparks(scene, { x, y: y - 10 }, LAVA_COLORS, 9, this.at.y + 8);
    flash(this.sprite, 0xfff0c0, 60);
    wound(dealt);
    this.strain += damage;
    if (this.strain < SLAG.ripAt || this.ripIn > 0) return;
    this.strain = 0;
    this.ripIn = SLAG.ripEveryMs;
    if (armor.rip(this.at, hero.center, keep)) scene.cameras.main.shake(200, 0.009);
  }

  halt(): void {
    this.enter('still', 0);
    this.world.marks.clear();
  }

  hide(): void {
    this.sprite.setVisible(false);
    this.glow.setVisible(false);
    for (const { image } of this.pools) image.destroy();
    this.pools = [];
  }

  update(deltaMs: number, pace: number): void {
    this.time += deltaMs;
    this.timer -= deltaMs * pace;
    this.ripIn -= deltaMs;
    this.act(deltaMs);
    this.burn(deltaMs);
    this.draw();
  }

  breathe(deltaMs: number): void {
    this.time += deltaMs;
    this.draw();
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.timer = ms;
    this.whole = Math.max(1, ms);
    this.hasHit = false;
  }

  private get k(): number {
    return Math.max(0, Math.min(1, 1 - this.timer / this.whole));
  }

  private get feet(): Point {
    const { x, y } = this.world.hero.center;
    return { x, y: y + 13 };
  }

  private act(deltaMs: number): void {
    const { marks, armor, keep } = this.world;
    const feet = this.feet;
    switch (this.state) {
      case 'walk': {
        const [dx, dy] = [feet.x - this.at.x, feet.y - this.at.y];
        const far = Math.max(1, Math.hypot(dx, dy));
        if (far > 62) this.shift((dx / far) * WALK, (dy / far) * WALK, deltaMs);
        if (this.timer <= 0) this.choose();
        return;
      }
      case 'aim':
        if (this.timer > 210) this.aim = keep(feet);
        drawMark(marks, this.aim.x, this.aim.y, 60, this.k);
        if (this.timer > 0) return;
        this.at.x += (this.aim.x - this.at.x) * 0.55;
        this.at.y += (this.aim.y - 26 - this.at.y) * 0.55;
        this.enter('smash', 260);
        this.strike(this.aim, 60, SLAG.damage.smash);
        return;
      case 'line':
        this.point(170 + 130 * armor.sizeOf('lanca'), 22 * armor.sizeOf('lanca'));
        if (this.timer > 0) return;
        this.enter('thrust', 260);
        this.thrust(170 + 130 * armor.sizeOf('lanca'), 20 * armor.sizeOf('lanca'));
        return;
      case 'brace':
        this.point(420, 44);
        if (this.timer > 0) return;
        this.enter('charge', 760);
        playSound('drill');
        return;
      case 'charge':
        this.charge(deltaMs);
        return;
      case 'spit':
        if (this.k > 0.55 && !this.hasHit) {
          this.hasHit = true;
          this.spit();
        }
        if (this.timer <= 0) this.next();
        return;
      case 'smash':
      case 'thrust':
        if (this.timer <= 0) this.next();
        return;
      case 'open':
        if (this.timer <= 0) this.enter('walk', 900);
        return;
      default:
        return;
    }
  }

  private choose(): void {
    let pick = Math.floor(Math.random() * COMBOS.length);
    if (pick === this.last) pick = (pick + 1) % COMBOS.length;
    this.last = pick;
    const { armor } = this.world;
    // Sem a peça, ele perde o golpe dela.
    this.queue = (COMBOS[pick] ?? []).map((move) => {
      if (move === 'thrust' && !armor.has('lanca')) return 'smash';
      if (move === 'charge' && !armor.has('escudo')) return 'spit';
      return move;
    });
    this.next();
  }

  private next(): void {
    const move = this.queue.shift();
    if (!move) {
      this.enter('open', 1900);
      return;
    }
    playSound('warn');
    if (move === 'smash') this.enter('aim', 740);
    else if (move === 'late') this.enter('aim', 1220);
    else if (move === 'thrust') this.enter('line', 700);
    else if (move === 'charge') this.enter('brace', 780);
    else this.enter('spit', 900);
  }

  private shift(vx: number, vy: number, deltaMs: number): void {
    this.at.x += (vx * deltaMs) / 1000;
    this.at.y += (vy * deltaMs) / 1000;
  }

  private point(long: number, wide: number): void {
    const feet = this.feet;
    const [dx, dy] = [feet.x - this.at.x, feet.y - this.at.y + 20];
    const far = Math.max(1, Math.hypot(dx, dy));
    const isLocked = this.k > 0.7;
    if (!isLocked) this.heading = { x: dx / far, y: dy / far };
    const { x, y } = this.at;
    this.world.marks
      .lineStyle(wide * 2, isLocked ? 0xfff0c0 : 0xff6a3a, isLocked ? 0.5 : 0.26)
      .lineBetween(x, y - 20, x + this.heading.x * long, y - 20 + this.heading.y * long);
  }

  private thrust(long: number, wide: number): void {
    const { hero, scene } = this.world;
    const { x, y } = hero.center;
    const [dx, dy] = [x - this.at.x, y + 13 - this.at.y + 20];
    const along = dx * this.heading.x + dy * this.heading.y;
    const off = Math.abs(dx * this.heading.y - dy * this.heading.x);
    playSound('slash');
    scene.cameras.main.shake(180, 0.008);
    if (along > 0 && along < long && off < wide + 10)
      hero.hurt({ damage: SLAG.damage.thrust, critical: false, from: this.at, knockback: 260 });
  }

  private charge(deltaMs: number): void {
    const { hero, keep, scene } = this.world;
    this.shift(this.heading.x * 430, this.heading.y * 430, deltaMs);
    playSparks(scene, this.at, LAVA_COLORS, 2, this.at.y);
    const { x, y } = hero.center;
    if (!this.hasHit && Math.hypot(x - this.at.x, y + 13 - this.at.y) < 48) {
      this.hasHit = true;
      hero.hurt({ damage: SLAG.damage.charge, critical: false, from: this.at, knockback: 330 });
    }
    const kept = keep(this.at);
    const isOut = Math.hypot(kept.x - this.at.x, kept.y - this.at.y) > 4;
    Object.assign(this.at, kept);
    if (this.timer > 0 && !isOut) return;
    if (isOut) scene.cameras.main.shake(260, 0.012);
    this.next();
  }

  private strike(at: Point, reach: number, damage: number): void {
    const { scene, hero } = this.world;
    playSound('stomp');
    scene.cameras.main.shake(280, 0.012);
    playSparks(scene, at, LAVA_COLORS, 34, at.y + 20);
    const { x, y } = hero.center;
    if (Math.hypot(x - at.x, (y + 13 - at.y) / SQUASH) < reach)
      hero.hurt({ damage, critical: false, from: at, knockback: 240 });
  }

  /** Bolas de metal que viram poças. */
  private spit(): void {
    const { scene, keep } = this.world;
    const feet = this.feet;
    playSound('shoot');
    for (let i = 0; i < GLOB.count; i++) {
      const a = (i / GLOB.count) * Math.PI * 2 + this.time;
      const far = i ? 78 : 0;
      const to = keep({ x: feet.x + Math.cos(a) * far, y: feet.y + Math.sin(a) * far * SQUASH });
      const image = scene.add.ellipse(this.at.x, this.at.y - 70, 18, 18, 0xffb040);
      this.pools.push({ ...to, time: -i * 110, from: { x: this.at.x, y: this.at.y - 70 }, image });
    }
  }

  private burn(deltaMs: number): void {
    const { hero, scene, marks } = this.world;
    this.burnIn -= deltaMs;
    const feet = this.feet;
    this.pools = this.pools.filter((pool) => {
      const before = pool.time;
      pool.time += deltaMs;
      const k = Math.max(0, Math.min(1, pool.time / GLOB.flyMs));
      if (k < 1) {
        drawMark(marks, pool.x, pool.y, GLOB.reach, k);
        pool.image
          .setPosition(
            pool.from.x + (pool.x - pool.from.x) * k,
            pool.from.y + (pool.y - pool.from.y) * k - Math.sin(k * Math.PI) * 90,
          )
          .setDepth(pool.y + 80);
        return true;
      }
      const far = Math.hypot(feet.x - pool.x, (feet.y - pool.y) / SQUASH);
      if (before < GLOB.flyMs) {
        playSound('pop');
        playSparks(scene, pool, LAVA_COLORS, 14, pool.y + 10);
        pool.image
          .setPosition(pool.x, pool.y)
          .setSize(GLOB.reach * 2, GLOB.reach * 2 * SQUASH)
          .setFillStyle(0xf4702c, 0.85)
          .setDepth(1.4);
        if (far < GLOB.reach)
          hero.hurt({ damage: SLAG.damage.glob, critical: false, from: pool, knockback: 150 });
      } else if (far < GLOB.reach * 0.86 && this.burnIn <= 0) {
        this.burnIn = GLOB.burnEvery;
        hero.hurt({ damage: SLAG.damage.burn, critical: false, from: pool, knockback: 60 });
      }
      const left = GLOB.flyMs + GLOB.pool - pool.time;
      pool.image.setAlpha(Math.min(1, left / 700) * (0.75 + Math.sin(this.time / 120) * 0.12));
      if (left > 0) return true;
      pool.image.destroy();
      return false;
    });
  }

  private draw(): void {
    const { x, y } = this.at;
    const beat = Math.floor(this.time / 420) % 2;
    const raised = ['aim', 'spit', 'brace', 'line'].includes(this.state);
    const struck = ['smash', 'thrust', 'charge'].includes(this.state);
    this.sprite
      .setPosition(Math.round(x), Math.round(y))
      .setDepth(y)
      .setFrame(raised ? 2 : struck ? 3 : beat)
      .setAngle(this.state === 'open' ? Math.sin(this.time / 120) * 4 : 0);
    this.glow
      .setPosition(x, y - 66)
      .setDepth(y - 1)
      .setAlpha(0.34 + Math.sin(this.time / 200) * 0.1);
  }
}
