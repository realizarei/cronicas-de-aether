import type * as Phaser from 'phaser';
import { SERAPH } from '@/content/lumen';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { playSparks, SQUASH } from '../combat/combatEffects';
import type { Shots } from '../combat/Shots';
import type { Target } from '../combat/target';
import { headingTo, isInDisc, isInLane } from '../effects/warnings';
import { Giant } from '../entities/Giant';
import { nextCombo } from '../vitralia/Relicario';
import { lumenArt, WHITE_COLORS } from './art';

const POSE = { idle: 0, breathe: 1, raise: 2, point: 3, shut: 4, wide: 5, fallen: 6 };
export type SeraphMove = 'pillars' | 'sweep' | 'ring' | 'feathers';
type State = 'walk' | SeraphMove | 'erase' | 'open' | 'still';
const COMBOS: readonly (readonly SeraphMove[])[] = [
  ['pillars', 'sweep'],
  ['feathers', 'pillars'],
  ['ring', 'sweep'],
  ['sweep', 'sweep', 'ring'],
  ['feathers', 'ring'],
];
const PILLAR = 34;
const SWEEP = { long: 460, half: 26 };

export interface SeraphWorld {
  shots: Shots;
  marks: Phaser.GameObjects.Graphics;
  /** A sombra do herói: o único aviso que se enxerga no branco. */
  shade: Phaser.GameObjects.Graphics;
  keep: (point: Point) => Point;
  wound: (damage: number) => void;
  /** O golpe que apaga alguma coisa do herói. */
  erase: () => void;
}

/** O Serafim Primeiro: branco no branco. Quem avisa onde o golpe cai é a sombra do herói. */
export class Seraph extends Giant {
  readonly radius = 26;
  protected readonly guarded = SERAPH.guarded;
  private state: State = 'walk';
  private queue: SeraphMove[] = [];
  private last = -1;
  private aim: Point = { x: 0, y: 0 };
  private heading: Point = { x: 0, y: 1 };
  private strikes = 0;
  private ring: { x: number; y: number; time: number; hasHit: boolean } | undefined;

  constructor(
    scene: Phaser.Scene,
    hero: Target,
    private readonly world: SeraphWorld,
    at: Point,
  ) {
    super(
      scene,
      hero,
      {
        texture: lumenArt('seraph'),
        foot: 0.93,
        shadow: [2, 1],
        body: [46, 140],
        heart: 40,
        colors: WHITE_COLORS,
      },
      at,
    );
    this.wait(1500);
  }

  get alive(): boolean {
    return !this.isGone && this.state !== 'still';
  }

  get isExposed(): boolean {
    return this.state === 'open';
  }

  protected wound(taken: number): void {
    this.world.wound(taken);
  }

  still(frame = POSE.idle): void {
    this.state = 'still';
    this.queue = [];
    this.ring = undefined;
    this.pose(frame);
  }

  fallen(): void {
    this.still(POSE.fallen);
  }

  resume(): void {
    this.enter('walk', 1100);
  }

  /** O golpe que leva alguma coisa embora. */
  startErase(): void {
    if (this.state === 'still' || this.state === 'erase') return;
    this.queue = [];
    this.aim = { ...this.foot };
    this.enter('erase', SERAPH.erase.warnMs);
    playSound('shimmer');
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.wait(ms);
  }

  update(deltaMs: number): void {
    if (this.isGone || this.state === 'still') return;
    this.time += deltaMs;
    this.timer -= deltaMs;
    this.sprite.setY(this.at.y);
    if (this.state === 'walk') this.float(deltaMs);
    else if (this.state === 'pillars') this.pillars();
    else if (this.state === 'sweep') this.sweep();
    else if (this.state === 'ring') this.toll();
    else if (this.state === 'feathers') this.shed();
    else if (this.state === 'erase') this.erase();
    else if (this.timer <= 0) this.enter('walk', 700);
    else this.pose(POSE.shut);
    this.spread(deltaMs);
    this.draw();
    // Paira: o corpo sobe e desce sem sair do lugar.
    this.sprite.setY(Math.round(this.at.y - 6 - Math.sin(this.time / 420) * 4));
  }

  private float(deltaMs: number): void {
    const { foot, at } = this;
    const { x, y } = headingTo(at, foot);
    const far = Math.hypot(foot.x - at.x, foot.y - at.y);
    const step = (SERAPH.walk * deltaMs) / 1000;
    const pull = far > 78 ? 1 : 0;
    const side = Math.sin(this.time / 1100);
    Object.assign(
      at,
      this.world.keep({
        x: at.x + (x * pull - y * side * 0.5) * step,
        y: at.y + (y * pull + x * side * 0.5) * step,
      }),
    );
    this.pose(Math.floor(this.time / 340) % 2 ? POSE.breathe : POSE.idle);
    this.turnTo(foot.x);
    if (this.timer <= 0) this.next();
  }

  private next(): void {
    const move = this.queue.shift();
    if (move) {
      this.start(move);
      return;
    }
    if (this.state !== 'walk') {
      this.enter('open', SERAPH.openMs);
      return;
    }
    this.last = nextCombo(this.last, COMBOS.length);
    this.queue = [...(COMBOS[this.last] ?? [])];
    this.next();
  }

  private start(move: SeraphMove): void {
    this.aim = { ...this.foot };
    this.heading = headingTo(this.at, this.foot);
    this.turnTo(this.foot.x);
    this.strikes = move === 'pillars' ? 3 : 1;
    this.enter(move, { pillars: 980, sweep: 950, ring: 850, feathers: 760 }[move]);
    playSound(move === 'ring' ? 'bell' : 'warn');
  }

  /**
   * No branco quase nada se vê: o chão mal clareia. Mas a sombra do herói se estica até o perigo,
   * e escurece conforme ele chega.
   */
  private cast(at: Point, radius: number): void {
    const k = Math.min(1, this.share);
    const { foot } = this;
    const { shade, marks } = this.world;
    marks
      .lineStyle(2, 0xb9c4e0, 0.3 + k * 0.3)
      .strokeEllipse(at.x, at.y, radius * 2, radius * 2 * SQUASH);
    const gap = Math.hypot(at.x - foot.x, at.y - foot.y);
    const { x, y } = headingTo(foot, at);
    const wide = 7 + k * 5;
    shade.fillStyle(0x3a4468, 0.22 + k * 0.5);
    if (gap > 6)
      shade.fillTriangle(
        foot.x - y * wide,
        foot.y + x * wide,
        foot.x + y * wide,
        foot.y - x * wide,
        at.x,
        at.y,
      );
    shade.fillEllipse(at.x, at.y, radius * 2 * k, radius * 2 * k * SQUASH);
  }

  private castLane(from: Point, heading: Point): void {
    const k = Math.min(1, this.share);
    const { shade, marks } = this.world;
    const end = { x: from.x + heading.x * SWEEP.long, y: from.y + heading.y * SWEEP.long };
    marks.lineStyle(2, 0xb9c4e0, 0.3 + k * 0.3).lineBetween(from.x, from.y, end.x, end.y);
    shade
      .lineStyle(SWEEP.half * 2 * k, 0x3a4468, 0.18 + k * 0.42)
      .lineBetween(from.x, from.y, end.x, end.y);
  }

  private pillars(): void {
    this.pose(POSE.raise);
    this.cast(this.aim, PILLAR);
    if (this.timer > 0) return;
    this.fall(this.aim, PILLAR, SERAPH.damage.pillar);
    this.strikes -= 1;
    if (this.strikes <= 0) {
      this.next();
      return;
    }
    this.aim = { ...this.foot };
    this.enter('pillars', 640);
  }

  private fall(at: Point, radius: number, share: number): void {
    playSound('critical');
    this.scene.cameras.main.shake(170, 0.008);
    const beam = this.scene.add
      .rectangle(at.x, at.y, radius * 1.5, 320, 0xffffff, 0.95)
      .setOrigin(0.5, 1)
      .setDepth(at.y + 80)
      .setStrokeStyle(3, 0x8f9cc4);
    this.scene.tweens.add({
      targets: beam,
      scaleX: 0,
      alpha: 0.4,
      duration: 260,
      onComplete: () => beam.destroy(),
    });
    playSparks(this.scene, at, WHITE_COLORS, 22, at.y + 40);
    if (isInDisc(this.foot, at, radius)) this.strike(share, 110, at);
  }

  private sweep(): void {
    this.pose(POSE.point);
    const from = { x: this.at.x, y: this.at.y };
    if (this.share < 0.6) this.heading = headingTo(from, this.foot);
    this.castLane(from, this.heading);
    if (this.timer > 0) return;
    playSound('slash');
    this.scene.cameras.main.shake(150, 0.007);
    const beam = this.scene.add.graphics().setDepth(this.at.y + 60);
    beam
      .lineStyle(30, 0x8f9cc4, 0.9)
      .lineBetween(
        from.x,
        from.y - 14,
        from.x + this.heading.x * SWEEP.long,
        from.y - 14 + this.heading.y * SWEEP.long,
      )
      .lineStyle(20, 0xffffff, 1)
      .lineBetween(
        from.x,
        from.y - 14,
        from.x + this.heading.x * SWEEP.long,
        from.y - 14 + this.heading.y * SWEEP.long,
      );
    this.scene.tweens.add({
      targets: beam,
      alpha: 0,
      duration: 280,
      onComplete: () => beam.destroy(),
    });
    if (isInLane(this.foot, from, this.heading, SWEEP)) this.strike(SERAPH.damage.sweep, 160, from);
    this.next();
  }

  private toll(): void {
    this.pose(POSE.raise);
    this.cast(this.at, 32);
    if (this.timer > 0) return;
    playSound('bell');
    this.ring = { ...this.at, time: 0, hasHit: false };
    this.next();
  }

  private spread(deltaMs: number): void {
    const { ring } = this;
    if (!ring) return;
    ring.time += deltaMs;
    const reach = 24 + ring.time * 0.17;
    this.world.marks
      .lineStyle(7, 0x8f9cc4, 0.55)
      .strokeEllipse(ring.x, ring.y, reach * 2, reach * 2 * SQUASH)
      .lineStyle(2, 0x6673a0, 0.95)
      .strokeEllipse(ring.x, ring.y, reach * 2, reach * 2 * SQUASH);
    const gap = Math.hypot(this.foot.x - ring.x, (this.foot.y - ring.y) / SQUASH) - reach;
    if (!ring.hasHit && Math.abs(gap) < 9) {
      ring.hasHit = true;
      this.strike(SERAPH.damage.ring, 120, ring);
    }
    if (ring.time > 1500) this.ring = undefined;
  }

  private shed(): void {
    this.pose(this.share < 0.5 ? POSE.shut : POSE.wide);
    this.cast(this.at, 28);
    if (this.timer > 0) return;
    playSound('breeze');
    const { x, y } = this.center;
    const angle = Math.atan2(this.hero.center.y - y, this.hero.center.x - x);
    for (let i = -3; i <= 3; i++)
      this.world.shots.fire(
        { look: 'sagrado', speed: 128, range: 380, radius: 6 },
        { x, y },
        angle + i * 0.3,
        () => [this.hero],
        (_target, from) => this.strike(SERAPH.damage.feather, 60, from),
        1,
      );
    this.next();
  }

  /** Seis asas abertas. O que ele toca some, e ele acha que ajudou. */
  private erase(): void {
    this.pose(POSE.wide);
    if (this.share < 0.55) this.aim = { ...this.foot };
    this.cast(this.aim, SERAPH.erase.radius);
    if (this.timer > 0) return;
    this.fall(this.aim, SERAPH.erase.radius, SERAPH.damage.erase);
    this.world.erase();
    this.enter('open', SERAPH.openMs);
  }
}
