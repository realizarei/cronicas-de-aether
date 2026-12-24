import type * as Phaser from 'phaser';
import { NIGHTMARE } from '@/content/nightmare';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks, SQUASH } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { seeThrough } from '../effects/motes';
import { DREAM_COLORS, dreamArt } from './art';

const POSE = {
  idle: 0,
  breathe: 1,
  raise: 2,
  lean: 3,
  scream: 4,
  slump: 5,
  dash: 6,
  slam: 7,
} as const;
/** As mãos em fila: quantas, de quanto em quanto, e o passo entre uma e outra. */
const ROW = { count: 7, gap: 42, everyMs: 95, radius: 25 };

type Move = 'hands' | 'ember' | 'charge' | 'scream' | 'row';
type State = 'walk' | Move | 'dash' | 'rowing' | 'open';

/** Combinações de golpes. A mesma nunca vem duas vezes seguidas. */
const COMBOS: readonly (readonly Move[])[] = [
  ['hands', 'scream'],
  ['row', 'charge'],
  ['ember', 'row', 'charge'],
  ['scream', 'charge'],
  ['row', 'row', 'hands'],
  ['scream', 'ember'],
];

export interface NightmareWorld {
  scene: Phaser.Scene;
  hero: Target;
  marks: Phaser.GameObjects.Graphics;
  keep: (point: Point) => Point;
  wound: (damage: number) => void;
  /** Falso quando a regra da sala não deixa o golpe valer. */
  canBeHurt: () => boolean;
}

/** Aviso no chão: a borda grossa fecha até a hora. */
export function dreamMark(
  marks: Phaser.GameObjects.Graphics,
  { x, y }: Point,
  radius: number,
  share: number,
): void {
  const k = Math.max(0, Math.min(1, share));
  const edge = radius * (1.9 - 0.9 * k);
  marks
    .fillStyle(0xf7c8e0, 0.14 + k * 0.28)
    .fillEllipse(x, y, radius * 2, radius * 2 * SQUASH)
    .lineStyle(4, 0xffffff, 0.45 + k * 0.5)
    .strokeEllipse(x, y, edge * 2, edge * 2 * SQUASH);
}

/** O Pesadelo em pé: anda, ataca em sequência e se curva de cansaço. */
export class Nightmare implements Target {
  readonly radius = 30;
  readonly at: { x: number; y: number };
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private state: State = 'walk';
  private timer = 1600;
  private whole = 1600;
  private time = 0;
  private queue: Move[] = [];
  private last = -1;
  private strikes = 0;
  private heading: Point = { x: 0, y: 1 };
  private aim: Point = { x: 0, y: 0 };
  private embers: Point[] = [];
  /** As mãos da fila que ainda vão subir. */
  private row: Point[] = [];
  private rings: { x: number; y: number; time: number; hasHit: boolean }[] = [];
  private hasHit = false;
  private isGone = false;

  constructor(
    private readonly world: NightmareWorld,
    at: Point,
  ) {
    this.at = { ...at };
    this.shadow = world.scene.add.ellipse(at.x, at.y, 104, 32, 0x120b27, 0.6).setDepth(1);
    this.sprite = world.scene.add.sprite(at.x, at.y, dreamArt('nightmare'), 0).setOrigin(0.5, 0.97);
    this.draw();
  }

  get center(): Point {
    return { x: this.at.x, y: this.at.y - 38 };
  }

  get alive(): boolean {
    return !this.isGone;
  }

  hurt({ damage, critical }: Hit): void {
    if (this.isGone || !damage) return;
    const { scene, wound, canBeHurt } = this.world;
    const { x, y } = this.center;
    const at = { x: x + (Math.random() - 0.5) * 44, y: y - 44 };
    if (!canBeHurt()) {
      floatText(scene, at, '0', '#b57edc');
      return;
    }
    const isOpen = this.state === 'open';
    const dealt = Math.round(damage * (isOpen ? NIGHTMARE.exposed : 1));
    playSparks(scene, { x, y }, DREAM_COLORS, 8, this.at.y + 10);
    floatText(scene, at, `${dealt}`, isOpen ? '#ffd34d' : '#f7c8e0', critical);
    flash(this.sprite, 0xffffff, 60);
    wound(dealt);
  }

  /** Some, para a casa mudar. */
  vanish(): void {
    this.isGone = true;
    this.queue = [];
    this.rings = [];
    this.row = [];
    this.world.scene.tweens.add({ targets: [this.sprite, this.shadow], alpha: 0, duration: 700 });
  }

  update(deltaMs: number): void {
    if (this.isGone) return;
    this.time += deltaMs;
    this.timer -= deltaMs;
    this.act(deltaMs);
    this.spread(deltaMs);
    this.draw();
  }

  private get k(): number {
    return Math.max(0, Math.min(1, 1 - this.timer / this.whole));
  }

  private get feet(): Point {
    const { x, y } = this.world.hero.center;
    return { x, y: y + 13 };
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.timer = ms;
    this.whole = Math.max(1, ms);
    this.hasHit = false;
  }

  private face(): number {
    const { x, y } = this.feet;
    const [dx, dy] = [x - this.at.x, y - this.at.y];
    const far = Math.max(1, Math.hypot(dx, dy));
    this.heading = { x: dx / far, y: dy / far };
    return far;
  }

  private shift(speed: number, seconds: number): void {
    const to = this.world.keep({
      x: this.at.x + this.heading.x * speed * seconds,
      y: this.at.y + this.heading.y * speed * seconds,
    });
    this.at.x = to.x;
    this.at.y = to.y;
  }

  private land(damage: number, from: Point, knockback: number): void {
    const { hero, scene } = this.world;
    if (!hero.alive) return;
    hero.hurt({ damage, critical: false, from, knockback });
    scene.cameras.main.shake(200, 0.009);
  }

  private pound(at: Point, reach: number, damage: number): void {
    const { x, y } = this.feet;
    if (Math.hypot(x - at.x, (y - at.y) / SQUASH) < reach) this.land(damage, at, 200);
  }

  private act(deltaMs: number): void {
    const { marks, scene } = this.world;
    const seconds = deltaMs / 1000;
    switch (this.state) {
      case 'walk': {
        if (this.face() > 64) this.shift(NIGHTMARE.walk, seconds);
        if (this.timer <= 0) this.choose();
        return;
      }
      case 'hands': {
        if (this.k < 0.55) this.aim = this.world.keep(this.feet);
        dreamMark(marks, this.aim, 30, this.k);
        if (this.timer > 0) return;
        playSound('sink');
        this.grab(this.aim);
        this.pound(this.aim, 30, NIGHTMARE.damage.hands);
        this.strikes -= 1;
        if (this.strikes > 0) this.enter('hands', 640);
        else this.next();
        return;
      }
      case 'ember': {
        for (const spot of this.embers) dreamMark(marks, spot, 26, this.k);
        if (this.timer > 0) return;
        playSound('pop');
        for (const spot of this.embers) {
          playSparks(scene, spot, [0xfff3b0, 0xff9238, 0xf7c8e0], 14, spot.y + 4);
          this.pound(spot, 26, NIGHTMARE.damage.ember);
        }
        this.next();
        return;
      }
      case 'row': {
        if (this.k < 0.6) this.lineUp();
        for (const [i, spot] of this.row.entries())
          dreamMark(marks, spot, ROW.radius, this.k - i * 0.05);
        if (this.timer > 0) return;
        scene.cameras.main.shake(260, 0.01);
        playSound('thud');
        this.enter('rowing', ROW.everyMs);
        return;
      }
      case 'rowing': {
        for (const spot of this.row) dreamMark(marks, spot, ROW.radius, 1);
        if (this.timer > 0) return;
        const spot = this.row.shift();
        if (!spot) {
          this.next();
          return;
        }
        playSound('sink');
        this.grab(spot);
        const { x, y } = this.feet;
        // Uma fila inteira conta como um golpe só.
        if (!this.hasHit && Math.hypot(x - spot.x, (y - spot.y) / SQUASH) < ROW.radius) {
          this.land(NIGHTMARE.damage.row, spot, 190);
          this.enter('rowing', ROW.everyMs);
          this.hasHit = true;
          return;
        }
        this.timer = ROW.everyMs;
        return;
      }
      case 'charge': {
        const isLocked = this.k > 0.72;
        if (!isLocked) this.face();
        const { x, y } = this.at;
        marks
          .lineStyle(80, isLocked ? 0xffffff : 0xb57edc, isLocked ? 0.45 : 0.26)
          .lineBetween(x, y, x + this.heading.x * 240, y + this.heading.y * 240);
        if (this.timer > 0) return;
        playSound('drill');
        this.enter('dash', 400);
        return;
      }
      case 'dash': {
        this.shift(560, seconds);
        const { x, y } = this.feet;
        if (!this.hasHit && Math.hypot(x - this.at.x, y - this.at.y) < 40) {
          this.hasHit = true;
          this.land(NIGHTMARE.damage.charge, this.at, 250);
        }
        if (this.timer <= 0) this.next();
        return;
      }
      case 'scream': {
        const pulse = 30 + (1 - this.k) * 70;
        marks.lineStyle(4, 0xf7c8e0, 0.4 + this.k * 0.5);
        marks.strokeEllipse(this.at.x, this.at.y, pulse * 2, pulse * 2 * SQUASH);
        if (this.timer > 0) return;
        playSound('scream');
        scene.cameras.main.shake(320, 0.007);
        const { x, y } = this.at;
        this.rings.push({ x, y, time: 0, hasHit: false }, { x, y, time: -420, hasHit: false });
        this.next();
        return;
      }
      case 'open':
        if (this.timer <= 0) this.enter('walk', 800);
        return;
    }
  }

  private choose(): void {
    let pick = Math.floor(Math.random() * COMBOS.length);
    if (pick === this.last) pick = (pick + 1) % COMBOS.length;
    this.last = pick;
    this.queue = [...(COMBOS[pick] ?? [])];
    this.next();
  }

  private next(): void {
    const move = this.queue.shift();
    if (!move) {
      this.enter('open', NIGHTMARE.openMs);
      return;
    }
    playSound(move === 'ember' ? 'flicker' : 'warn');
    if (move === 'hands') {
      this.strikes = 3;
      this.aim = this.world.keep(this.feet);
      this.enter('hands', 900);
    } else if (move === 'ember') {
      const feet = this.feet;
      this.embers = [
        feet,
        ...Array.from({ length: 4 }, (_, i) => {
          const angle = (i / 4) * Math.PI * 2 + Math.random();
          return this.world.keep({
            x: feet.x + Math.cos(angle) * 68,
            y: feet.y + Math.sin(angle) * 46,
          });
        }),
      ];
      this.enter('ember', 1200);
    } else if (move === 'row') {
      this.lineUp();
      this.enter('row', 950);
    } else if (move === 'charge') this.enter('charge', 850);
    else this.enter('scream', 950);
  }

  /** Uma fila de mãos, do Pesadelo até depois do herói. */
  private lineUp(): void {
    this.face();
    this.row = Array.from({ length: ROW.count }, (_, i) =>
      this.world.keep({
        x: this.at.x + this.heading.x * (i + 1) * ROW.gap,
        y: this.at.y + this.heading.y * (i + 1) * ROW.gap,
      }),
    );
  }

  /** A mão que sobe do chão e volta. */
  private grab({ x, y }: Point): void {
    const { scene } = this.world;
    const hand = scene.add
      .sprite(x, y, dreamArt('hand'), 1)
      .setOrigin(0.5, 1)
      .setDepth(y)
      .setScale(1.3, 0.2);
    scene.tweens.add({
      targets: hand,
      scaleY: 1.4,
      duration: 110,
      yoyo: true,
      hold: 220,
      onComplete: () => hand.destroy(),
    });
  }

  private spread(deltaMs: number): void {
    this.rings = this.rings.filter((ring) => {
      ring.time += deltaMs;
      if (ring.time < 0) return true;
      const reach = 30 + ring.time * 0.2;
      this.world.marks
        .lineStyle(8, 0xb57edc, 0.4)
        .strokeEllipse(ring.x, ring.y, reach * 2, reach * 2 * SQUASH)
        .lineStyle(3, 0xffffff, 0.95)
        .strokeEllipse(ring.x, ring.y, reach * 2, reach * 2 * SQUASH);
      const { x, y } = this.feet;
      if (!ring.hasHit && Math.abs(Math.hypot(x - ring.x, (y - ring.y) / SQUASH) - reach) < 10) {
        ring.hasHit = true;
        this.land(NIGHTMARE.damage.scream, ring, 140);
      }
      return ring.time < 1200;
    });
  }

  private draw(): void {
    const pose = {
      walk: Math.floor(this.time / 420) % 2 ? POSE.breathe : POSE.idle,
      hands: POSE.raise,
      ember: POSE.raise,
      charge: POSE.lean,
      dash: POSE.dash,
      row: this.k < 0.7 ? POSE.raise : POSE.slam,
      rowing: POSE.slam,
      scream: POSE.scream,
      open: POSE.slump,
    }[this.state];
    this.sprite
      .setFrame(pose)
      .setPosition(Math.round(this.at.x), Math.round(this.at.y))
      .setDepth(this.at.y)
      .setFlipX(this.heading.x < -0.2);
    if (!this.isGone) seeThrough(this.sprite, this.feet, 74, 150);
    this.shadow.setPosition(this.at.x, this.at.y - 2);
  }
}
