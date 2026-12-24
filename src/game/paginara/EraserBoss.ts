import type * as Phaser from 'phaser';
import { ERASER } from '@/content/eraser';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks, SQUASH } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { dreamMark } from '../dream/Nightmare';
import { seeThrough } from '../effects/motes';
import { paginaraArt, RUBBER_COLORS } from './art';

/** 0-1 parada, 2 armando, 3 investida, 4 no alto, 5 batendo, 6 assoprando, 7 gasta. */
const POSE = { idle: 0, breathe: 1, raise: 2, dash: 3, jump: 4, slam: 5, blow: 6, tired: 7 };

export type EraserMove = 'rub' | 'crumb' | 'stamp' | 'blow';
type State = 'walk' | EraserMove | 'dashing' | 'open';

/** Combinações de golpes. A mesma nunca vem duas vezes seguidas. */
export const COMBOS: readonly (readonly EraserMove[])[] = [
  ['rub', 'crumb'],
  ['stamp', 'blow'],
  ['crumb', 'stamp'],
  ['blow', 'rub'],
  ['rub', 'stamp'],
  ['crumb', 'blow', 'stamp'],
];

export const nextCombo = (last: number, random: () => number = Math.random): number => {
  const pick = Math.floor(random() * (COMBOS.length - (last < 0 ? 0 : 1)));
  return last >= 0 && pick >= last ? pick + 1 : pick;
};

export interface EraserWorld {
  scene: Phaser.Scene;
  hero: Target;
  marks: Phaser.GameObjects.Graphics;
  keep: (point: Point) => Point;
  erase: (point: Point, radius: number) => void;
  wound: (damage: number) => void;
}

const WINDUP = { rub: 850, crumb: 900, stamp: 1150, blow: 800 } as const;
const CRUMB_RADIUS = 20;
const STAMP_RADIUS = 54;

/** A Borracha: esfrega, solta farelo, carimba e assopra. Só se cansa depois dos golpes grandes. */
export class EraserBoss implements Target {
  readonly radius = 34;
  readonly at: { x: number; y: number };
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private state: State = 'walk';
  private timer = 1500;
  private whole = 1500;
  private time = 0;
  private queue: EraserMove[] = [];
  private last = -1;
  private aim: Point = { x: 0, y: 0 };
  private from: Point = { x: 0, y: 0 };
  private heading: Point = { x: 0, y: 1 };
  private crumbs: Point[] = [];
  private ring: { x: number; y: number; time: number; hasHit: boolean } | undefined;
  private hasHit = false;
  /** Esfregadas que faltam: ela vai e volta. */
  private rubs = 0;
  private isGone = false;
  /** Nas fases finais tudo vem mais depressa. */
  haste = 1;

  constructor(
    private readonly world: EraserWorld,
    at: Point,
  ) {
    this.at = { ...at };
    this.shadow = world.scene.add.ellipse(at.x, at.y, 112, 34, 0x2e2620, 0.45).setDepth(3);
    this.sprite = world.scene.add.sprite(at.x, at.y, paginaraArt('eraser'), 0).setOrigin(0.5, 0.94);
    this.draw();
  }

  get center(): Point {
    return { x: this.at.x, y: this.at.y - 42 };
  }

  get alive(): boolean {
    return !this.isGone && this.state !== 'stamp';
  }

  get isOpen(): boolean {
    return this.state === 'open';
  }

  hurt({ damage, critical }: Hit): void {
    if (!this.alive || !damage) return;
    const share = this.isOpen ? 1 : ERASER.guarded;
    const taken = Math.max(1, Math.round(damage * share));
    const { x, y } = this.center;
    const color = !this.isOpen ? '#a9b7c4' : critical ? '#ffd34d' : '#ffffff';
    floatText(this.world.scene, { x, y: y - 66 }, `${taken}`, color, critical && this.isOpen);
    playSparks(this.world.scene, { x, y }, RUBBER_COLORS, this.isOpen ? 12 : 5, this.at.y + 2);
    flash(this.sprite);
    this.world.wound(taken);
  }

  /** Some do chão em farelos. */
  vanish(): void {
    this.isGone = true;
    this.world.marks.clear();
    playSparks(this.world.scene, this.center, RUBBER_COLORS, 60, this.at.y + 40);
    this.world.scene.tweens.add({
      targets: [this.sprite, this.shadow],
      alpha: 0,
      scaleY: 0.1,
      duration: 1100,
      onComplete: () => {
        this.sprite.destroy();
        this.shadow.destroy();
      },
    });
  }

  /** Para o golpe no meio, para a virada da luta. */
  calm(): void {
    this.state = 'walk';
    this.timer = this.whole = 1400;
    this.queue = [];
    this.crumbs = [];
    this.ring = undefined;
    this.world.marks.clear();
    this.sprite.setFrame(POSE.idle);
  }

  update(deltaMs: number): void {
    if (this.isGone) return;
    this.time += deltaMs;
    this.timer -= deltaMs * this.haste;
    this.drawRing(deltaMs);
    const share = 1 - Math.max(0, this.timer) / this.whole;
    if (this.state === 'walk') this.walk(deltaMs);
    else if (this.state === 'rub') this.windRub(share);
    else if (this.state === 'dashing') this.dash(deltaMs);
    else if (this.state === 'crumb') this.windCrumbs(share);
    else if (this.state === 'stamp') this.stamp(share);
    else if (this.state === 'blow') this.windBlow(share);
    else if (this.timer <= 0) this.next();
    else this.sprite.setFrame(POSE.tired);
    this.draw();
  }

  private draw(): void {
    const x = Math.round(this.at.x);
    const y = Math.round(this.at.y);
    this.shadow.setPosition(x, y);
    if (this.state === 'stamp') return;
    this.sprite.setPosition(x, y).setDepth(y);
    if (!this.isGone) seeThrough(this.sprite, this.heroFoot, 60, 120);
  }

  private begin(state: State, ms: number): void {
    this.state = state;
    this.timer = this.whole = ms;
    this.hasHit = false;
  }

  private walk(deltaMs: number): void {
    const { hero } = this.world;
    const dx = hero.center.x - this.at.x;
    const dy = hero.center.y + 13 - this.at.y;
    const distance = Math.hypot(dx, dy) || 1;
    if (distance > 70) {
      const step = (ERASER.walk * this.haste * deltaMs) / 1000;
      this.move((dx / distance) * step, (dy / distance) * step);
    }
    this.sprite.setFrame(Math.floor(this.time / 380) % 2 ? POSE.breathe : POSE.idle);
    this.sprite.setFlipX(dx < 0);
    if (this.timer <= 0) this.next();
  }

  private move(x: number, y: number): void {
    const next = this.world.keep({ x: this.at.x + x, y: this.at.y + y });
    this.at.x = next.x;
    this.at.y = next.y;
  }

  /** O próximo golpe da combinação, ou uma combinação nova depois de um respiro. */
  private next(): void {
    const move = this.queue.shift();
    if (!move) {
      this.last = nextCombo(this.last);
      this.queue = [...(COMBOS[this.last] ?? [])];
      this.begin('walk', 900);
      return;
    }
    this.start(move);
  }

  private start(move: EraserMove): void {
    const { hero } = this.world;
    const target = this.world.keep({ x: hero.center.x, y: hero.center.y + 13 });
    if (move === 'rub') this.rubs = 2;
    this.begin(move, WINDUP[move]);
    this.sprite.setFlipX(target.x < this.at.x);
    this.from = { ...this.at };
    this.aim = target;
    const length = Math.hypot(target.x - this.at.x, target.y - this.at.y) || 1;
    this.heading = { x: (target.x - this.at.x) / length, y: (target.y - this.at.y) / length };
    if (move === 'crumb') {
      this.crumbs = [target];
      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2 + Math.random() * 0.6;
        const far = 46 + Math.random() * 30;
        this.crumbs.push(
          this.world.keep({
            x: target.x + Math.cos(angle) * far,
            y: target.y + Math.sin(angle) * far * SQUASH,
          }),
        );
      }
    }
    playSound(move === 'crumb' ? 'crumbs' : 'warn');
  }

  private strike(share: number, knockback: number, from: Point = this.at): void {
    this.world.hero.hurt({
      damage: Math.round(heroVitals.stats.maxHealth * share),
      critical: false,
      from,
      knockback,
    });
  }

  private get heroFoot(): Point {
    const { x, y } = this.world.hero.center;
    return { x, y: y + 13 };
  }

  private windRub(share: number): void {
    this.sprite.setFrame(POSE.raise);
    const { x, y } = this.at;
    const end = { x: x + this.heading.x * 260, y: y + this.heading.y * 260 };
    this.world.marks
      .lineStyle(72, 0xffffff, 0.15 + share * 0.25)
      .lineBetween(x, y, end.x, end.y)
      .lineStyle(2 + share * 4, 0xbd7a7c, 0.9)
      .lineBetween(x, y, end.x, end.y);
    if (this.timer > 0) return;
    this.begin('dashing', 620);
    this.sprite.setFrame(POSE.dash);
    playSound('rub');
  }

  private dash(deltaMs: number): void {
    const step = (300 * this.haste * deltaMs) / 1000;
    this.move(this.heading.x * step, this.heading.y * step);
    this.world.erase(this.at, 20);
    const foot = this.heroFoot;
    if (!this.hasHit && Math.hypot(foot.x - this.at.x, foot.y - this.at.y) < 36) {
      this.hasHit = true;
      this.strike(ERASER.damage.rub, 170);
    }
    if (this.timer > 0) return;
    this.rubs -= 1;
    if (this.rubs > 0) this.rubBack();
    else this.tire();
  }

  /** A volta é mais curta de avisar: quem desviou uma vez ainda não está salvo. */
  private rubBack(): void {
    const { x, y } = this.heroFoot;
    const far = Math.hypot(x - this.at.x, y - this.at.y) || 1;
    this.heading = { x: (x - this.at.x) / far, y: (y - this.at.y) / far };
    this.sprite.setFlipX(x < this.at.x);
    this.begin('rub', 520);
    playSound('warn');
  }

  private tire(): void {
    this.begin('open', ERASER.openMs * this.haste);
    this.sprite.setFrame(POSE.tired);
  }

  private windCrumbs(share: number): void {
    this.sprite.setFrame(share < 0.5 ? POSE.raise : POSE.blow);
    for (const crumb of this.crumbs) dreamMark(this.world.marks, crumb, CRUMB_RADIUS, share);
    if (this.timer > 0) return;
    const foot = this.heroFoot;
    for (const crumb of this.crumbs) {
      playSparks(this.world.scene, crumb, RUBBER_COLORS, 12, crumb.y + 4);
      if (
        Math.hypot(foot.x - crumb.x, (foot.y - crumb.y) / SQUASH) < CRUMB_RADIUS &&
        !this.hasHit
      ) {
        this.hasHit = true;
        this.strike(ERASER.damage.crumb, 60, crumb);
      }
    }
    playSound('thud');
    this.crumbs = [];
    this.next();
  }

  /** Sobe, mira a sombra e cai em cima: o chão embaixo some. */
  private stamp(share: number): void {
    this.sprite.setFrame(POSE.jump);
    const k = Math.min(1, share / 0.85);
    this.at.x = this.from.x + (this.aim.x - this.from.x) * k;
    this.at.y = this.from.y + (this.aim.y - this.from.y) * k;
    this.sprite
      .setPosition(this.at.x, this.at.y - Math.sin(Math.PI * Math.min(1, share)) * 90)
      .setDepth(this.world.scene.scale.height * 4);
    dreamMark(this.world.marks, this.aim, STAMP_RADIUS, share);
    if (this.timer > 0) return;
    this.sprite.setFrame(POSE.slam);
    playSound('thud');
    this.world.scene.cameras.main.shake(320, 0.012);
    this.world.erase(this.aim, STAMP_RADIUS - 24);
    const foot = this.heroFoot;
    if (Math.hypot(foot.x - this.aim.x, (foot.y - this.aim.y) / SQUASH) < STAMP_RADIUS)
      this.strike(ERASER.damage.stamp, 190, this.aim);
    this.tire();
  }

  private windBlow(share: number): void {
    this.sprite.setFrame(share < 0.7 ? POSE.raise : POSE.blow);
    dreamMark(this.world.marks, this.at, 40, share);
    if (this.timer > 0) return;
    this.sprite.setFrame(POSE.blow);
    playSound('blow');
    this.ring = { x: this.at.x, y: this.at.y, time: 0, hasHit: false };
    this.next();
  }

  /** O sopro corre pelo chão: role por cima dele. */
  private drawRing(deltaMs: number): void {
    const { ring } = this;
    if (!ring) return;
    ring.time += deltaMs;
    const reach = 24 + ring.time * 0.19;
    this.world.marks
      .lineStyle(7, 0x93a7b8, 0.45)
      .strokeEllipse(ring.x, ring.y, reach * 2, reach * 2 * SQUASH)
      .lineStyle(3, 0x475570, 0.9)
      .strokeEllipse(ring.x, ring.y, reach * 2, reach * 2 * SQUASH);
    const foot = this.heroFoot;
    const gap = Math.hypot(foot.x - ring.x, (foot.y - ring.y) / SQUASH) - reach;
    if (!ring.hasHit && Math.abs(gap) < 9) {
      ring.hasHit = true;
      this.strike(ERASER.damage.blow, 120, ring);
    }
    if (ring.time > 1600) this.ring = undefined;
  }
}
