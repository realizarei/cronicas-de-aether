import * as Phaser from 'phaser';
import { type Enemy, type EnemyId, enemies } from '@/content/enemies';
import type { Hit, Shot } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { enemyTexture, flash, floatText, playSparks } from '../combat/combatEffects';
import type { Shots } from '../combat/Shots';
import type { Target } from '../combat/target';
import { HealthBar } from './HealthBar';

const FRAMES = {
  idle: { start: 0, end: 3, frameRate: 6, repeat: -1 },
  windup: { start: 4, end: 5, frameRate: 9, repeat: 0 },
  air: { start: 6, end: 7, frameRate: 8, repeat: 0 },
  land: { start: 8, end: 9, frameRate: 9, repeat: 0 },
  melt: { start: 10, end: 13, frameRate: 12, repeat: 0 },
} as const;

const COLORS: Record<EnemyId, number[]> = {
  'gosma-verde': [0xb4ee7a, 0x79d36a, 0x46a45c],
  'gosma-azul': [0xa4e6ff, 0x5fb8ee, 0x3b82cc],
};
const GLOB: Shot = { look: 'gosma', speed: 105, range: 170, radius: 5 };

const WINDUP_MS = 480;
const LEAP_MS = 420;
const LEAP_DISTANCE = 62;
const LEAP_HEIGHT = 15;
const LEAP_FROM = 58;
const SPIT_FROM = 125;
const KEEP_AWAY = 78;
/** Distância de casa em que desiste de perseguir. */
const LEASH = 230;

type State = 'wander' | 'chase' | 'windup' | 'leap' | 'rest';

export interface SlimeWorld {
  hero: Target;
  shots: Shots;
  resolve: (point: Point) => Point;
  onDeath: (slime: Slime) => void;
}

/** Gosma: percebe o jogador, se encolhe para avisar e então pula ou cospe. */
export class Slime implements Target {
  readonly radius = 10;
  readonly enemy: Enemy;
  protected readonly sprite: Phaser.GameObjects.Sprite;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private readonly bar: HealthBar;
  private readonly push = new Phaser.Math.Vector2();
  private readonly heading = new Phaser.Math.Vector2();
  protected health: number;
  private state: State = 'wander';
  private timer = 0;
  private stunned = 0;
  private lift = 0;
  /** Posição no chão. O desenho sobe durante o pulo. */
  private readonly ground: { x: number; y: number };

  constructor(
    private readonly scene: Phaser.Scene,
    readonly id: EnemyId,
    private readonly home: Point,
    private readonly world: SlimeWorld,
  ) {
    this.enemy = enemies[id];
    this.health = this.enemy.health;
    this.ground = { x: home.x, y: home.y };
    this.timer = Math.random() * 1500;
    this.shadow = scene.add.ellipse(home.x, home.y, 22, 8, 0x16302f, 0.45).setDepth(1);
    this.sprite = scene.add.sprite(home.x, home.y, enemyTexture(id)).setOrigin(0.5, 1);
    this.bar = new HealthBar(scene);
    this.createAnimations();
    this.animate('idle');
    this.place();
  }

  get center(): Point {
    return { x: this.ground.x, y: this.ground.y - 9 };
  }

  get alive(): boolean {
    return this.health > 0;
  }

  update(deltaMs: number, neighbors: readonly Slime[]): void {
    if (!this.alive) return;
    const seconds = deltaMs / 1000;
    this.ground.x += this.push.x * seconds;
    this.ground.y += this.push.y * seconds;
    this.push.scale(Math.max(0, 1 - deltaMs / 110));
    if (this.stunned > 0) this.stunned -= deltaMs;
    else this.think(deltaMs);
    this.keepApart(neighbors, seconds);
    Object.assign(this.ground, this.world.resolve(this.ground));
    this.place();
  }

  /** Some sem morrer, quando a história precisa do lugar. */
  vanish(): void {
    this.health = 0;
    for (const part of [this.sprite, this.shadow, this.bar]) part.destroy();
  }

  hurt({ damage, critical, from, knockback, stun = 0 }: Hit): void {
    if (!this.alive) return;
    this.health -= damage;
    const { x, y } = this.center;
    floatText(
      this.scene,
      { x, y: y - 14 },
      damage ? `${damage}` : 'Boing!',
      critical ? '#ffd34d' : '#ffffff',
      critical,
    );
    playSparks(this.scene, { x, y }, COLORS[this.id], critical ? 14 : 8, this.ground.y + 2);
    flash(this.sprite);
    this.push.set(x - from.x, y - from.y).setLength(knockback);
    if (stun) {
      this.stunned = stun * 1000;
      this.lift = 0;
      this.enter('rest', 300);
    } else if (this.state === 'wander') {
      this.enter('chase');
    }
    if (this.health <= 0) this.die();
  }

  private think(deltaMs: number): void {
    const { hero } = this.world;
    const dx = hero.center.x - this.center.x;
    const dy = hero.center.y - this.center.y;
    const distance = Math.hypot(dx, dy);
    const strayed = Math.hypot(this.ground.x - this.home.x, this.ground.y - this.home.y) > LEASH;
    this.timer -= deltaMs;

    switch (this.state) {
      case 'wander':
        this.wander(deltaMs);
        if (hero.alive && !strayed && distance < this.enemy.sight) this.enter('chase');
        break;
      case 'chase':
        this.chase(dx, dy, distance, deltaMs);
        if (!hero.alive || strayed || distance > this.enemy.sight * 1.6) this.goHome();
        break;
      case 'windup':
        if (this.timer > 0) break;
        if (this.enemy.behavior === 'spit') this.spit(dx, dy);
        else this.leap(dx, dy);
        break;
      case 'leap':
        this.fly(deltaMs);
        break;
      case 'rest':
        if (this.timer <= 0) this.enter('chase');
        break;
    }
  }

  private enter(state: State, ms = 0): void {
    this.state = state;
    this.timer = ms;
    this.animate(state === 'windup' ? 'windup' : state === 'leap' ? 'air' : 'idle');
  }

  private goHome(): void {
    this.enter('wander', 2600);
    this.heading.set(this.home.x - this.ground.x, this.home.y - this.ground.y).normalize();
  }

  /** Passeia em pulinhos curtos e volta para perto de casa. */
  private wander(deltaMs: number): void {
    if (this.timer <= 0) {
      this.timer = 1200 + Math.random() * 1800;
      const far = Math.hypot(this.ground.x - this.home.x, this.ground.y - this.home.y) > 34;
      const angle = Math.random() * Math.PI * 2;
      if (far)
        this.heading.set(this.home.x - this.ground.x, this.home.y - this.ground.y).normalize();
      else if (Math.random() < 0.6) this.heading.set(Math.cos(angle), Math.sin(angle));
      else this.heading.reset();
    }
    this.walk(this.heading.x, this.heading.y, this.enemy.speed * 0.5, deltaMs);
  }

  private chase(dx: number, dy: number, distance: number, deltaMs: number): void {
    const spits = this.enemy.behavior === 'spit';
    if (distance < (spits ? SPIT_FROM : LEAP_FROM) && this.timer <= 0) {
      this.enter('windup', WINDUP_MS);
      return;
    }
    const retreat = spits && distance < KEEP_AWAY ? -1 : 1;
    if (spits && retreat > 0 && distance < SPIT_FROM) return;
    const unit = Math.max(1, distance);
    this.walk((dx / unit) * retreat, (dy / unit) * retreat, this.enemy.speed, deltaMs);
  }

  private walk(x: number, y: number, speed: number, deltaMs: number): void {
    this.ground.x += (x * speed * deltaMs) / 1000;
    this.ground.y += (y * speed * deltaMs) / 1000;
  }

  private leap(dx: number, dy: number): void {
    this.heading.set(dx, dy).normalize();
    this.enter('leap', LEAP_MS);
  }

  private fly(deltaMs: number): void {
    this.walk(this.heading.x, this.heading.y, LEAP_DISTANCE / (LEAP_MS / 1000), deltaMs);
    const progress = 1 - Math.max(0, this.timer) / LEAP_MS;
    this.lift = Math.sin(progress * Math.PI) * LEAP_HEIGHT;
    const { hero } = this.world;
    const gap = Math.hypot(hero.center.x - this.center.x, hero.center.y - this.center.y);
    if (gap < hero.radius + this.radius) this.wound(hero, this.center);
    if (this.timer > 0) return;
    this.lift = 0;
    this.enter('rest', 900);
    this.animate('land');
  }

  private spit(dx: number, dy: number): void {
    const { hero, shots } = this.world;
    const from = { x: this.center.x, y: this.center.y - 4 };
    shots.fire(
      GLOB,
      from,
      Math.atan2(dy + 4, dx),
      () => [hero],
      (target, origin) => this.wound(target, origin),
    );
    this.enter('rest', 1500);
    this.animate('land');
  }

  private wound(target: Target, from: Point): void {
    target.hurt({ damage: this.enemy.damage, critical: false, from, knockback: 150 });
  }

  /** Empurra de leve as gosmas que estão uma em cima da outra. */
  private keepApart(neighbors: readonly Slime[], seconds: number): void {
    for (const other of neighbors) {
      if (other === this || !other.alive) continue;
      const dx = this.ground.x - other.ground.x;
      const dy = this.ground.y - other.ground.y;
      const distance = Math.hypot(dx, dy);
      if (distance >= 18 || distance === 0) continue;
      this.ground.x += (dx / distance) * 40 * seconds;
      this.ground.y += (dy / distance) * 40 * seconds;
    }
  }

  private place(): void {
    const x = Math.round(this.ground.x);
    const y = Math.round(this.ground.y);
    this.shadow.setPosition(x, y).setScale(1 - this.lift / 40);
    this.sprite.setPosition(x, y - Math.round(this.lift)).setDepth(y);
    this.bar.show(x, y - 30, this.health / this.enemy.health, y + 1);
  }

  protected die(): void {
    this.lift = 0;
    this.place();
    this.animate('melt');
    this.world.onDeath(this);
    this.scene.tweens.add({
      targets: [this.sprite, this.shadow],
      alpha: 0,
      delay: 420,
      duration: 400,
      onComplete: () => this.destroy(),
    });
  }

  private destroy(): void {
    for (const part of [this.sprite, this.shadow, this.bar]) part.destroy();
  }

  private animate(name: keyof typeof FRAMES): void {
    this.sprite.play(`${this.id}-${name}`, true);
  }

  private createAnimations(): void {
    const { anims } = this.scene;
    for (const [name, { start, end, frameRate, repeat }] of Object.entries(FRAMES)) {
      const key = `${this.id}-${name}`;
      if (anims.exists(key)) continue;
      const frames = anims.generateFrameNumbers(enemyTexture(this.id), { start, end });
      anims.create({ key, frames, frameRate, repeat });
    }
  }
}
