import type * as Phaser from 'phaser';
import { GENERALS } from '@/content/trincalia';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { floatText, playSparks, SQUASH } from '../combat/combatEffects';
import type { Shots } from '../combat/Shots';
import type { Target } from '../combat/target';
import { headingTo, isInDisc, isInLane, warnDisc, warnLane } from '../effects/warnings';
import { Giant, type GiantLook } from '../entities/Giant';
import { MUD_COLORS } from './art';
import type { General } from './balance';

export interface FieldWorld {
  shots: Shots;
  marks: Phaser.GameObjects.Graphics;
  keep: (point: Point) => Point;
  /** O herói acertou este general. */
  wound: (who: General, damage: number) => void;
  /** Um general acertou o outro sem querer. */
  friendly: (victim: General) => void;
  /** O golpe de misericórdia saiu. */
  execute: (victim: General) => void;
}

export type GeneralState =
  'walk' | 'wind' | 'act' | 'rest' | 'stunned' | 'execute' | 'clash' | 'down';

/** O que Lira e Dorso têm em comum: tontura, golpe de misericórdia e o duelo do fim. */
export abstract class GeneralBody extends Giant {
  protected readonly guarded = GENERALS.guarded;
  state: GeneralState = 'walk';
  rival: GeneralBody | undefined;
  /** Golpes que o herói já deu para interromper a execução. */
  private stopped = 0;
  protected lastMove = -1;

  protected abstract readonly poses: {
    idle: readonly [number, number];
    walk: readonly [number, number];
    wind: number;
    hit: number;
    dizzy: number;
    down: number;
  };

  constructor(
    scene: Phaser.Scene,
    hero: Target,
    protected readonly world: FieldWorld,
    readonly who: General,
    look: GiantLook,
    at: Point,
  ) {
    super(scene, hero, look, at);
    this.wait(1500);
  }

  protected abstract walk(deltaMs: number): void;
  protected abstract startMove(): void;
  protected abstract wind(): void;
  protected abstract act(deltaMs: number): void;

  get alive(): boolean {
    return !this.isGone && this.state !== 'down' && this.state !== 'clash';
  }

  get isExposed(): boolean {
    return this.state === 'stunned';
  }

  get isExecuting(): boolean {
    return this.state === 'execute';
  }

  protected wound(taken: number): void {
    this.world.wound(this.who, taken);
    if (this.state !== 'execute') return;
    this.stopped += 1;
    const { hits } = GENERALS.execution;
    floatText(
      this.scene,
      { x: this.at.x, y: this.at.y - 170 },
      `${this.stopped}/${hits}`,
      '#ffe0a0',
    );
    if (this.stopped < hits) return;
    playSound('shatter');
    floatText(this.scene, { x: this.at.x, y: this.at.y - 150 }, 'Interrompido!', '#ffffff', true);
    this.stun();
  }

  stun(): void {
    if (this.state === 'down' || this.state === 'clash') return;
    this.enter('stunned', GENERALS.stunMs);
    playSound('thud');
    playSparks(this.scene, this.center, MUD_COLORS, 22, this.at.y + 30);
    this.scene.cameras.main.shake(200, 0.009);
  }

  calm(): void {
    this.enter('walk', 1000);
    this.pose(this.poses.idle[0]);
  }

  /** Levanta a arma para acabar com o outro. */
  execute(): void {
    this.stopped = 0;
    this.enter('execute', GENERALS.execution.warnMs);
    playSound('warn');
  }

  stand(state: 'clash' | 'down'): void {
    this.enter(state, 1e9);
    this.pose(state === 'down' ? this.poses.down : this.poses.idle[0]);
  }

  /** No duelo do fim, a pose acompanha o círculo que se fecha. */
  clash(share: number): void {
    this.pose(share < 0.86 ? this.poses.wind : this.poses.hit);
    if (this.rival) this.turnTo(this.rival.at.x);
    this.draw();
  }

  update(deltaMs: number): void {
    if (this.isGone) return;
    this.time += deltaMs;
    this.timer -= deltaMs;
    if (this.state === 'walk') {
      this.walk(deltaMs);
      if (this.timer <= 0) this.startMove();
    } else if (this.state === 'wind') this.wind();
    else if (this.state === 'act') this.act(deltaMs);
    else if (this.state === 'execute') this.windExecution(deltaMs);
    else if (this.state === 'stunned') {
      this.pose(this.poses.dizzy);
      for (let i = 0; i < 3; i++) {
        const a = this.time / 260 + (i / 3) * Math.PI * 2;
        this.world.marks
          .fillStyle(0xf8e4ac, 1)
          .fillCircle(this.at.x + Math.cos(a) * 26, this.at.y - 168 + Math.sin(a) * 7, 2.5);
      }
      if (this.timer <= 0) this.enter('walk', 700);
    } else if (this.state === 'rest' && this.timer <= 0) this.enter('walk', 900);
    this.draw();
  }

  /** Anda até o rival e mostra, bem grande, o que vai fazer. */
  private windExecution(deltaMs: number): void {
    const { rival } = this;
    if (!rival) return;
    this.pose(this.poses.wind);
    this.turnTo(rival.at.x);
    const far = Math.hypot(rival.at.x - this.at.x, rival.at.y - this.at.y);
    if (far > 96) {
      const { x, y } = headingTo(this.at, rival.at);
      this.at.x += (x * 60 * deltaMs) / 1000;
      this.at.y += (y * 60 * deltaMs) / 1000;
    }
    warnDisc(this.world.marks, rival.at, 46, this.share, 0xffd8a0);
    this.world.marks
      .lineStyle(3, 0xffffff, 0.8)
      .lineBetween(this.at.x, this.at.y - 40, rival.at.x, rival.at.y - 40);
    if (this.timer > 0) return;
    this.pose(this.poses.hit);
    playSound('slash');
    playSound('thud');
    this.scene.cameras.main.shake(320, 0.014);
    playSparks(this.scene, rival.center, MUD_COLORS, 34, rival.at.y + 30);
    this.world.execute(rival.who);
    this.enter('rest', 900);
  }

  protected enter(state: GeneralState, ms: number): void {
    this.state = state;
    this.wait(ms);
  }

  protected step(toward: Point, speed: number, deltaMs: number): void {
    const { x, y } = headingTo(this.at, toward);
    const long = (speed * deltaMs) / 1000;
    Object.assign(this.at, this.world.keep({ x: this.at.x + x * long, y: this.at.y + y * long }));
    this.pose(this.poses.walk[Math.floor(this.time / 210) % 2] ?? 0);
  }

  protected breathe(): void {
    this.pose(this.poses.idle[Math.floor(this.time / 380) % 2] ?? 0);
  }

  /** Um golpe no chão pega os dois lados: o herói e o rival. */
  protected blast(at: Point, radius: number, share: number, knockback = 140): void {
    if (isInDisc(this.foot, at, radius)) this.strike(share, knockback, at);
    this.hitRival(isInDisc(this.rival?.at ?? { x: -999, y: 0 }, at, radius + 14));
  }

  protected blastLane(
    from: Point,
    heading: Point,
    lane: { long: number; half: number },
    share: number,
  ): void {
    if (isInLane(this.foot, from, heading, lane)) this.strike(share, 170, from);
    this.hitRival(
      isInLane(this.rival?.at ?? { x: -999, y: 0 }, from, heading, {
        ...lane,
        half: lane.half + 14,
      }),
    );
  }

  protected hitRival(isHit: boolean): void {
    if (!isHit || !this.rival?.alive || this.rival.state === 'stunned') return;
    this.world.friendly(this.rival.who);
    this.rival.stun();
  }
}

const RAIN = { count: 5, radius: 25, gap: 170 };
const SNIPE = { long: 640, half: 15 };

/** General Lira: fica longe, faz chover flecha e atira uma que atravessa o campo. */
export class Lira extends GeneralBody {
  readonly radius = 20;
  protected readonly poses = {
    idle: [0, 1],
    walk: [2, 3],
    wind: 4,
    hit: 5,
    dizzy: 6,
    down: 7,
  } as const;
  private move: 'rain' | 'snipe' = 'rain';
  private spots: { x: number; y: number; time: number; hasLanded: boolean }[] = [];
  private aim: Point = { x: 1, y: 0 };

  protected walk(deltaMs: number): void {
    const { foot, at } = this;
    const far = Math.hypot(foot.x - at.x, foot.y - at.y);
    this.turnTo(foot.x);
    // Recua de quem chega perto, e se alinha com quem está longe.
    if (far < 130)
      this.step({ x: at.x * 2 - foot.x, y: at.y * 2 - foot.y }, GENERALS.walk.lira, deltaMs);
    else if (far > 230) this.step(foot, GENERALS.walk.lira, deltaMs);
    else this.breathe();
  }

  protected startMove(): void {
    this.lastMove += 1;
    this.move =
      this.lastMove % 3 === 2 || (this.lastMove % 3 === 1 && Math.random() > 0.5)
        ? 'snipe'
        : 'rain';
    this.enter('wind', this.move === 'snipe' ? 1250 : 620);
    playSound('warn');
  }

  protected wind(): void {
    this.pose(this.poses.wind);
    this.turnTo(this.foot.x);
    if (this.move === 'snipe') {
      const from = { x: this.at.x, y: this.at.y };
      // A mira acompanha até perto do fim, e trava.
      if (this.share < 0.72) this.aim = headingTo(from, this.foot);
      warnLane(this.world.marks, from, this.aim, SNIPE, this.share, 0xa0b0b4);
      if (this.timer > 0) return;
      this.pose(this.poses.hit);
      playSound('shoot');
      playSound('thud');
      this.scene.cameras.main.shake(180, 0.008);
      this.trail(from);
      this.blastLane(from, this.aim, SNIPE, GENERALS.damage.snipe);
      this.enter('rest', 900);
      return;
    }
    if (this.timer > 0) return;
    this.pose(this.poses.hit);
    playSound('shoot');
    const { x, y } = this.foot;
    this.spots = Array.from({ length: RAIN.count }, (_, i) => ({
      ...this.world.keep({
        x: x + (i ? (Math.random() - 0.5) * 150 : 0),
        y: y + (i ? (Math.random() - 0.5) * 100 : 0),
      }),
      time: -i * RAIN.gap,
      hasLanded: false,
    }));
    this.enter('act', 1e6);
  }

  protected act(deltaMs: number): void {
    this.breathe();
    for (const spot of this.spots) {
      if (spot.hasLanded) continue;
      spot.time += deltaMs;
      if (spot.time < 0) continue;
      const share = spot.time / 1050;
      warnDisc(this.world.marks, spot, RAIN.radius, share, 0xa0b0b4);
      if (share < 1) continue;
      spot.hasLanded = true;
      this.plant(spot);
      this.blast(spot, RAIN.radius, GENERALS.damage.arrow, 60);
    }
    if (this.state === 'act' && this.spots.every(({ hasLanded }) => hasLanded))
      this.enter('rest', 700);
  }

  private plant({ x, y }: Point): void {
    playSound('knock');
    playSparks(this.scene, { x, y }, MUD_COLORS, 9, y + 2);
    const arrow = this.scene.add
      .image(x, y - 120, 'trincalia-arrow')
      .setOrigin(0.5, 1)
      .setDepth(y);
    this.scene.tweens.add({ targets: arrow, y: y + 4, duration: 70 });
    this.scene.tweens.add({
      targets: arrow,
      alpha: 0,
      delay: 1500,
      duration: 500,
      onComplete: () => arrow.destroy(),
    });
  }

  private trail({ x, y }: Point): void {
    const beam = this.scene.add.graphics().setDepth(y + 60);
    beam
      .lineStyle(5, 0xf4f0e4, 1)
      .lineBetween(x, y - 26, x + this.aim.x * SNIPE.long, y - 26 + this.aim.y * SNIPE.long);
    this.scene.tweens.add({
      targets: beam,
      alpha: 0,
      duration: 260,
      onComplete: () => beam.destroy(),
    });
  }
}

const CHARGE = { long: 250, half: 32, ms: 560 };
const QUAKE = 58;

/** General Dorso: vem para cima, investe, bate o martelo e joga pedra em quem foge. */
export class Dorso extends GeneralBody {
  readonly radius = 30;
  protected readonly poses = {
    idle: [0, 1],
    walk: [2, 3],
    wind: 4,
    hit: 5,
    dizzy: 7,
    down: 7,
  } as const;
  private move: 'charge' | 'quake' | 'rock' = 'charge';
  private aim: Point = { x: 1, y: 0 };
  private from: Point = { x: 0, y: 0 };
  private spot: Point = { x: 0, y: 0 };
  private hasHit = false;
  private hasHitRival = false;
  private ring: { x: number; y: number; time: number; hasHit: boolean } | undefined;

  protected walk(deltaMs: number): void {
    const { foot, at } = this;
    this.turnTo(foot.x);
    if (Math.hypot(foot.x - at.x, foot.y - at.y) > 62)
      this.step(foot, GENERALS.walk.dorso, deltaMs);
    else this.breathe();
  }

  override update(deltaMs: number): void {
    super.update(deltaMs);
    this.spreadRing(deltaMs);
  }

  protected startMove(): void {
    const far = Math.hypot(this.foot.x - this.at.x, this.foot.y - this.at.y);
    const options = far > 150 ? (['charge', 'rock'] as const) : (['quake', 'charge'] as const);
    this.lastMove += 1;
    this.move = options[this.lastMove % 2] ?? 'charge';
    this.aim = headingTo(this.at, this.foot);
    this.from = { ...this.at };
    this.spot = { ...this.foot };
    this.hasHit = false;
    this.hasHitRival = false;
    this.enter('wind', this.move === 'quake' ? 900 : 1000);
    playSound('warn');
  }

  protected wind(): void {
    const { marks } = this.world;
    this.pose(this.move === 'charge' ? 6 : this.poses.wind);
    if (this.move === 'charge') warnLane(marks, this.at, this.aim, CHARGE, this.share, 0xcc6a50);
    else if (this.move === 'quake') warnDisc(marks, this.at, QUAKE, this.share, 0xcc6a50);
    else {
      warnDisc(marks, this.spot, 34, this.share, 0xcc6a50);
      // A pedra sobe devagar e despenca no fim.
      const lift = Math.sin(Math.min(1, this.share) * Math.PI) * 130;
      const k = this.share;
      marks
        .fillStyle(0x62615e, 1)
        .fillCircle(
          this.at.x + (this.spot.x - this.at.x) * k,
          this.at.y - 60 + (this.spot.y - this.at.y + 60) * k - lift,
          11,
        );
    }
    if (this.timer > 0) return;
    if (this.move === 'charge') {
      playSound('drill');
      this.enter('act', CHARGE.ms);
      return;
    }
    this.pose(this.poses.hit);
    playSound('stomp');
    this.scene.cameras.main.shake(260, 0.012);
    const at = this.move === 'quake' ? { ...this.at } : this.spot;
    playSparks(this.scene, at, MUD_COLORS, 30, at.y + 30);
    this.blast(
      at,
      this.move === 'quake' ? QUAKE : 34,
      this.move === 'quake' ? GENERALS.damage.quake : GENERALS.damage.rock,
    );
    if (this.move === 'quake') this.ring = { ...at, time: 0, hasHit: false };
    this.enter('rest', this.move === 'quake' ? 1300 : 800);
  }

  protected act(deltaMs: number): void {
    this.pose(6);
    const long = (CHARGE.long / CHARGE.ms) * deltaMs;
    const wanted = { x: this.at.x + this.aim.x * long, y: this.at.y + this.aim.y * long };
    const next = this.world.keep(wanted);
    const isWall = Math.hypot(next.x - wanted.x, next.y - wanted.y) > 2;
    Object.assign(this.at, next);
    if (!this.hasHit && isInDisc(this.foot, this.at, 34)) {
      this.hasHit = true;
      this.strike(GENERALS.damage.charge, 200, this.from);
    }
    if (!this.hasHitRival && this.rival && isInDisc(this.rival.at, this.at, 44)) {
      this.hasHitRival = true;
      this.hitRival(true);
    }
    if (this.timer > 0 && !isWall) return;
    if (this.state !== 'act') return;
    if (isWall) playSound('thud');
    this.enter('rest', 900);
  }

  /** A onda do martelo: role por cima. */
  private spreadRing(deltaMs: number): void {
    const { ring } = this;
    if (!ring) return;
    ring.time += deltaMs;
    const reach = QUAKE + ring.time * 0.17;
    this.world.marks
      .lineStyle(7, 0xa8483c, 0.5)
      .strokeEllipse(ring.x, ring.y, reach * 2, reach * 2 * SQUASH)
      .lineStyle(2, 0xffe8d8, 0.95)
      .strokeEllipse(ring.x, ring.y, reach * 2, reach * 2 * SQUASH);
    const gap = Math.hypot(this.foot.x - ring.x, (this.foot.y - ring.y) / SQUASH) - reach;
    if (!ring.hasHit && Math.abs(gap) < 9) {
      ring.hasHit = true;
      this.strike(GENERALS.damage.quake, 120, ring);
    }
    if (ring.time > 1100) this.ring = undefined;
  }

  override calm(): void {
    this.ring = undefined;
    super.calm();
  }
}
