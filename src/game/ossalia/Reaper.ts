import type * as Phaser from 'phaser';
import { REAPER } from '@/content/ossalia';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { floatText, playSparks } from '../combat/combatEffects';
import type { Shots } from '../combat/Shots';
import type { Target } from '../combat/target';
import { headingTo, isInDisc, isInLane, warnDisc, warnLane } from '../effects/warnings';
import { Giant } from '../entities/Giant';
import { nextCombo } from '../vitralia/Relicario';
import { BONE_COLORS, ossaliaArt } from './art';

const POSE = {
  idle: 0,
  breathe: 1,
  run: 2,
  other: 3,
  raise: 4,
  sweep: 5,
  throw: 6,
  pant: 7,
  read: 8,
};

export type ReaperMove = 'slice' | 'sweep' | 'hurl' | 'names';
type State = 'walk' | ReaperMove | 'hurling' | 'swept' | 'pant' | 'held' | 'read';

/** Combinações de golpes. A mesma nunca vem duas vezes seguidas. */
export const REAPER_COMBOS: readonly (readonly ReaperMove[])[] = [
  ['slice', 'sweep'],
  ['hurl', 'slice'],
  ['names', 'sweep'],
  ['sweep', 'hurl'],
  ['slice', 'names'],
  ['sweep', 'slice', 'hurl'],
];

const WINDUP = { slice: REAPER.slices.warnMs, sweep: 820, hurl: 860, names: 700 } as const;
const SWEEP = { ahead: 44, radius: 62 };
const HURL = { long: 290, half: 24, ms: 1500 };

export interface ReaperWorld {
  shots: Shots;
  marks: Phaser.GameObjects.Graphics;
  keep: (point: Point) => Point;
  /** Marca a fatia que vai sumir. Falso quando não dá para cortar mais nenhuma. */
  aimSlice: () => boolean;
  drawSlice: (share: number) => void;
  cutSlice: () => void;
  wound: (damage: number) => void;
}

/** A Morte Atrasada: corre, corta, lança a foice, lê nomes em voz alta e perde o fôlego. */
export class Reaper extends Giant {
  readonly radius = 26;
  protected readonly guarded = REAPER.guarded;
  private state: State = 'walk';
  private queue: ReaperMove[] = [];
  private last = -1;
  private heading: Point = { x: 0, y: 1 };
  private hasHit = false;
  private blade: Phaser.GameObjects.Image | undefined;
  private spin = 0;
  haste = 1;

  constructor(
    scene: Phaser.Scene,
    hero: Target,
    private readonly world: ReaperWorld,
    at: Point,
  ) {
    super(
      scene,
      hero,
      {
        texture: ossaliaArt('reaper'),
        foot: 0.96,
        shadow: [96, 28],
        body: [44, 150],
        heart: 40,
        colors: BONE_COLORS,
      },
      at,
    );
    this.wait(1300);
  }

  get alive(): boolean {
    return !this.isGone && this.state !== 'read';
  }

  get isExposed(): boolean {
    return this.state === 'pant' || this.state === 'held';
  }

  protected wound(taken: number): void {
    this.world.wound(this.isExposed ? taken : taken * 0.6);
  }

  /** Larga o que estava fazendo, para uma virada. */
  calm(): void {
    this.dropBlade();
    this.queue = [];
    this.begin('walk', 1100);
    this.pose(POSE.idle);
  }

  /** Os mortos da festa penduram na foice. */
  hold(ms: number): void {
    this.dropBlade();
    this.queue = [];
    this.begin('held', ms);
    this.pose(POSE.pant);
  }

  /** Para de lutar e abre a lista. */
  read(): void {
    this.dropBlade();
    this.state = 'read';
    this.pose(POSE.read);
  }

  fade(alpha: number): void {
    this.sprite.setAlpha(alpha);
  }

  update(deltaMs: number): void {
    if (this.isGone) return;
    this.time += deltaMs;
    this.timer -= deltaMs * this.haste;
    if (this.state === 'walk') this.walk(deltaMs);
    else if (this.state === 'slice') this.windSlice();
    else if (this.state === 'sweep') this.windSweep();
    else if (this.state === 'hurl') this.windHurl();
    else if (this.state === 'hurling') this.fly(deltaMs);
    else if (this.state === 'names') this.windNames();
    else if (this.state === 'pant' || this.state === 'held') {
      this.pose(POSE.pant);
      this.sprite.setScale(1, 1 + Math.sin(this.time / 90) * 0.02);
      if (this.timer <= 0) this.next();
    } else if (this.state === 'swept' && this.timer <= 0) this.next();
    this.draw();
  }

  /** Leque de nomes em volta dela, com um vão que muda de lugar. */
  sayNames(count: number, turn: number, speed: number): void {
    const { x, y } = this.center;
    playSound('scratch');
    const gap = Math.floor(Math.random() * count);
    for (let i = 0; i < count; i++) {
      if (i === gap || i === (gap + 1) % count) continue;
      this.world.shots.fire(
        { look: 'espirito', speed, range: 330, radius: 5 },
        { x, y: y + 16 },
        turn + (i / count) * Math.PI * 2,
        () => [this.hero],
        (_target, from) => this.strike(REAPER.damage.names, 60, from),
        1,
      );
    }
  }

  private begin(state: State, ms: number): void {
    this.state = state;
    this.wait(ms);
    this.hasHit = false;
    this.sprite.setScale(1);
  }

  /** Corre com passinhos de quem está muito atrasada. */
  private walk(deltaMs: number): void {
    const { foot, at } = this;
    const { x, y } = headingTo(at, foot);
    const far = Math.hypot(foot.x - at.x, foot.y - at.y);
    if (far > 54) {
      const step = (REAPER.walk * this.haste * deltaMs) / 1000;
      Object.assign(at, this.world.keep({ x: at.x + x * step, y: at.y + y * step }));
      this.pose(Math.floor(this.time / 150) % 2 ? POSE.run : POSE.other);
    } else this.pose(Math.floor(this.time / 300) % 2 ? POSE.breathe : POSE.idle);
    this.turnTo(foot.x);
    if (this.timer <= 0) this.next();
  }

  /** O próximo golpe. Quando a combinação acaba, ela precisa respirar. */
  private next(): void {
    const move = this.queue.shift();
    if (move) {
      this.start(move);
      return;
    }
    if (this.last >= 0 && this.state !== 'pant' && this.state !== 'held' && this.state !== 'walk') {
      this.begin('pant', REAPER.pantMs);
      playSound('breeze');
      floatText(this.scene, { x: this.at.x, y: this.at.y - 150 }, 'ufa…', '#b8f4e8');
      return;
    }
    if (this.state !== 'walk') {
      this.begin('walk', 800);
      return;
    }
    this.last = nextCombo(this.last, REAPER_COMBOS.length);
    this.queue = [...(REAPER_COMBOS[this.last] ?? [])];
    this.next();
  }

  private start(move: ReaperMove): void {
    this.heading = headingTo(this.at, this.foot);
    this.turnTo(this.foot.x);
    if (move === 'slice' && !this.world.aimSlice()) {
      this.start('sweep');
      return;
    }
    this.begin(move, WINDUP[move]);
    playSound(move === 'names' ? 'scratch' : 'warn');
  }

  private windSlice(): void {
    this.pose(this.share < 0.86 ? POSE.raise : POSE.sweep);
    this.world.drawSlice(this.share);
    if (this.timer > 0) return;
    playSound('rail');
    playSound('thud');
    this.scene.cameras.main.shake(260, 0.012);
    this.world.cutSlice();
    this.begin('swept', 380);
    this.pose(POSE.sweep);
  }

  private windSweep(): void {
    const at = {
      x: this.at.x + this.heading.x * SWEEP.ahead,
      y: this.at.y + this.heading.y * SWEEP.ahead,
    };
    this.pose(this.share < 0.8 ? POSE.raise : POSE.sweep);
    warnDisc(this.world.marks, at, SWEEP.radius, this.share, 0xe0457b);
    if (this.timer > 0) return;
    playSound('slash');
    playSound('thud');
    playSparks(this.scene, at, BONE_COLORS, 24, at.y + 40);
    this.scene.cameras.main.shake(170, 0.008);
    if (isInDisc(this.foot, at, SWEEP.radius)) this.strike(REAPER.damage.sweep, 190, this.at);
    this.begin('swept', 320);
    this.pose(POSE.sweep);
  }

  private windHurl(): void {
    this.pose(POSE.raise);
    warnLane(this.world.marks, this.at, this.heading, HURL, this.share, 0x3fb8af);
    if (this.timer > 0) return;
    this.begin('hurling', HURL.ms);
    this.pose(POSE.throw);
    this.spin = 0;
    this.blade = this.scene.add.image(this.at.x, this.at.y, ossaliaArt('blade'));
    playSound('slash');
  }

  /** Vai e volta pela mesma linha: quem saiu da frente ainda precisa olhar para trás. */
  private fly(deltaMs: number): void {
    const { blade } = this;
    if (!blade) return;
    const out = Math.sin(this.share * Math.PI) * HURL.long;
    const spot = { x: this.at.x + this.heading.x * out, y: this.at.y + this.heading.y * out };
    const before = this.spin;
    this.spin += deltaMs;
    if (Math.floor(before / 210) !== Math.floor(this.spin / 210)) playSound('glide');
    blade
      .setPosition(spot.x, spot.y - 14)
      .setAngle(this.spin * 1.1)
      .setDepth(spot.y + 20);
    if (this.share < 0.5) warnLane(this.world.marks, this.at, this.heading, HURL, 1, 0x3fb8af);
    if (!this.hasHit && isInDisc(this.foot, spot, 34)) {
      this.hasHit = true;
      this.strike(REAPER.damage.hurl, 150, spot);
    }
    if (this.share > 0.46 && this.share < 0.54) this.hasHit = false;
    if (this.timer > 0) return;
    this.dropBlade();
    this.next();
  }

  private windNames(): void {
    this.pose(POSE.read);
    warnDisc(this.world.marks, this.at, 30, this.share, 0xb8f4e8);
    if (this.timer > 0) return;
    this.sayNames(14, Math.random(), 96);
    this.scene.time.delayedCall(420, () => {
      if (this.alive) this.sayNames(14, Math.random(), 96);
    });
    this.begin('swept', 760);
  }

  private dropBlade(): void {
    this.blade?.destroy();
    this.blade = undefined;
  }

  /** O alcance da foice no ar, para quem precisa saber se está salvo. */
  threatens(point: Point): boolean {
    if (this.state === 'hurl' || this.state === 'hurling')
      return isInLane(point, this.at, this.heading, { long: HURL.long + 20, half: 40 });
    return false;
  }
}
