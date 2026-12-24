import type * as Phaser from 'phaser';
import { MORVAN } from '@/content/umbravel';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { floatText, playSparks, SQUASH } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Shots } from '../combat/Shots';
import type { Target } from '../combat/target';
import { headingTo, isInDisc, isInLane, warnDisc, warnLane } from '../effects/warnings';
import { Giant } from '../entities/Giant';
import { nextCombo } from '../vitralia/Relicario';
import { MASK_COLORS, PORCELAIN, umbravelArt, WINE } from './art';
import { beatAt, closingAt, isOpenAt, swordReach } from './waltz';

const POSE = {
  idle: 0,
  breathe: 1,
  step: 2,
  other: 3,
  raise: 4,
  lunge: 5,
  cape: 6,
  grab: 7,
  kneel: 8,
  hurt: 9,
};

export type MorvanMove = 'lunge' | 'step' | 'masks' | 'dance' | 'sword';
type State = 'walk' | MorvanMove | 'dash' | 'riposte' | 'rest' | 'still';

/** Combinações da primeira parte, depois que ele rouba a barra, e no escuro. */
export const MORVAN_COMBOS = {
  waltz: [
    ['step', 'lunge'],
    ['masks', 'lunge'],
    ['dance', 'step'],
    ['lunge', 'lunge'],
    ['masks', 'step'],
  ],
  sword: [
    ['sword', 'lunge'],
    ['step', 'sword'],
    ['masks', 'sword'],
    ['dance', 'sword', 'sword'],
    ['sword', 'step'],
  ],
  dark: [['sword'], ['lunge'], ['step'], ['lunge', 'sword']],
} as const satisfies Record<string, readonly (readonly MorvanMove[])[]>;

const LUNGE = { long: 220, half: 21, ms: 260 };
const STEP_RADIUS = 40;
const ARC = 1.25;

export interface MorvanWorld {
  shots: Shots;
  marks: Phaser.GameObjects.Graphics;
  keep: (point: Point) => Point;
  wound: (damage: number) => void;
  /** Os casais atravessam o salão. */
  dance: () => void;
  /** Um golpe saiu: no escuro, é o único clarão. */
  flash: () => void;
  /** No escuro, um lugar onde o próximo golpe não chega. */
  guide: (safe: Point) => void;
}

/** Morvan: valsa, revida quem erra o compasso e luta com a vida do herói na mão. */
export class Morvan extends Giant {
  readonly radius = 24;
  protected readonly guarded = MORVAN.guarded;
  private state: State = 'walk';
  private queue: MorvanMove[] = [];
  private last = -1;
  private heading: Point = { x: 0, y: 1 };
  private aim: Point = { x: 0, y: 0 };
  private hasHit = false;
  private stepsLeft = 0;
  private blocked = 0;
  private blockedAt = -999;
  private beat = -1;
  private flinch = 0;
  mode: keyof typeof MORVAN_COMBOS = 'waltz';

  constructor(
    scene: Phaser.Scene,
    hero: Target,
    private readonly world: MorvanWorld,
    at: Point,
  ) {
    super(
      scene,
      hero,
      {
        texture: umbravelArt('morvan'),
        foot: 0.965,
        shadow: [86, 26],
        body: [46, 150],
        heart: 40,
        colors: MASK_COLORS,
      },
      at,
    );
    this.wait(1400);
  }

  get alive(): boolean {
    return !this.isGone && this.state !== 'still';
  }

  get isExposed(): boolean {
    return this.mode === 'dark' || this.state === 'rest' || isOpenAt(this.time);
  }

  protected wound(taken: number): void {
    this.world.wound(taken);
  }

  override hurt(hit: Hit): void {
    const isParry = this.alive && !this.isExposed && hit.damage > 0;
    super.hurt(hit);
    if (!isParry) {
      if (hit.damage) this.flinch = 120;
      if (this.mode === 'dark') this.world.flash();
      return;
    }
    // Vários acertos juntos contam como um erro só.
    if (this.time - this.blockedAt < 260) return;
    this.blockedAt = this.time;
    this.blocked += 1;
    playSound('clink');
    if (this.blocked < MORVAN.patience || !['walk', 'rest'].includes(this.state)) return;
    this.blocked = 0;
    floatText(
      this.scene,
      { x: this.at.x, y: this.at.y - 165 },
      'Fora do compasso.',
      '#f08ca4',
      true,
    );
    this.heading = headingTo(this.at, this.foot);
    this.enter('riposte', 560);
    playSound('warn');
  }

  calm(): void {
    this.queue = [];
    this.last = -1;
    this.enter('walk', 1100);
    this.pose(POSE.idle);
  }

  still(frame: number): void {
    this.queue = [];
    this.state = 'still';
    this.pose(frame);
  }

  kneel(): void {
    this.still(POSE.kneel);
  }

  grab(): void {
    this.still(POSE.grab);
  }

  wake(): void {
    this.calm();
  }

  update(deltaMs: number): void {
    if (this.isGone || this.state === 'still') return;
    this.time += deltaMs;
    this.timer -= deltaMs;
    this.flinch -= deltaMs;
    this.count();
    if (this.state === 'walk') this.walk(deltaMs);
    else if (this.state === 'step') this.windStep();
    else if (this.state === 'lunge' || this.state === 'riposte') this.windLunge();
    else if (this.state === 'dash') this.dash(deltaMs);
    else if (this.state === 'masks') this.windMasks();
    else if (this.state === 'dance') this.windDance();
    else if (this.state === 'sword') this.windSword();
    else if (this.timer <= 0) this.next();
    else this.pose(Math.floor(this.time / 300) % 2 ? POSE.breathe : POSE.idle);
    if (this.flinch > 0 && (this.state === 'walk' || this.state === 'rest')) this.pose(POSE.hurt);
    if (this.mode !== 'waltz') this.drawSword();
    this.draw();
  }

  /** O compasso no chão: o anel se fecha e acende na hora de bater. */
  private count(): void {
    const beat = beatAt(this.time);
    if (beat !== this.beat) {
      this.beat = beat;
      playSound(beat ? 'latch' : 'shimmer');
    }
    if (this.mode === 'dark') return;
    const { marks } = this.world;
    const { x, y } = this.at;
    if (isOpenAt(this.time)) {
      marks
        .fillStyle(PORCELAIN, 0.34)
        .fillEllipse(x, y, 104, 104 * SQUASH)
        .lineStyle(4, PORCELAIN, 1)
        .strokeEllipse(x, y, 104, 104 * SQUASH);
      return;
    }
    const wide = 200 - closingAt(this.time) * 96;
    marks
      .lineStyle(2, WINE, 0.55)
      .strokeEllipse(x, y, 104, 104 * SQUASH)
      .lineStyle(2, PORCELAIN, 0.35 + closingAt(this.time) * 0.5)
      .strokeEllipse(x, y, wide, wide * SQUASH);
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.wait(ms * (this.mode === 'dark' && state !== 'walk' && state !== 'dash' ? 1.35 : 1));
    this.hasHit = false;
  }

  /** Anda em passos de valsa: vem para perto em curva, nunca em linha reta. */
  private walk(deltaMs: number): void {
    const { foot, at } = this;
    const { x, y } = headingTo(at, foot);
    const far = Math.hypot(foot.x - at.x, foot.y - at.y);
    const near = far > 74 ? 1 : far < 52 ? -0.6 : 0;
    const step = (MORVAN.walk * deltaMs) / 1000;
    const side = Math.sin(this.time / 900) > 0 ? 0.8 : -0.8;
    Object.assign(
      at,
      this.world.keep({
        x: at.x + (x * near - y * side) * step,
        y: at.y + (y * near + x * side) * step * 0.8,
      }),
    );
    this.pose(
      beatAt(this.time) === 0 ? POSE.idle : beatAt(this.time) === 1 ? POSE.step : POSE.other,
    );
    this.turnTo(foot.x);
    if (this.timer <= 0) this.next();
  }

  private next(): void {
    const move = this.queue.shift();
    if (move) {
      this.start(move);
      return;
    }
    if (this.state !== 'walk' && this.state !== 'rest' && this.last >= 0) {
      this.enter('rest', 1300);
      return;
    }
    if (this.state === 'rest') {
      this.enter('walk', this.mode === 'dark' ? 500 : 1300);
      return;
    }
    const combos = MORVAN_COMBOS[this.mode];
    this.last = nextCombo(Math.min(this.last, combos.length - 1), combos.length);
    this.queue = [...(combos[this.last] ?? [])];
    this.next();
  }

  private start(move: MorvanMove): void {
    this.heading = headingTo(this.at, this.foot);
    this.aim = { ...this.foot };
    this.turnTo(this.foot.x);
    if (move === 'step') {
      this.stepsLeft = 3;
      this.enter('step', MORVAN.beatMs * 1.25);
    } else this.enter(move, { lunge: 800, masks: 760, dance: 700, sword: 900 }[move]);
    playSound(move === 'masks' || move === 'dance' ? 'breeze' : 'warn');
    if (this.mode === 'dark') this.world.guide(this.safeFrom(move));
  }

  /** Um lugar perto do herói onde este golpe não chega. */
  private safeFrom(move: MorvanMove): Point {
    const { foot, at, heading } = this;
    const sides = [1, -1].map((s) =>
      this.world.keep({ x: foot.x - heading.y * s * 74, y: foot.y + heading.x * s * 74 }),
    );
    const moved = (spot: Point) => Math.hypot(spot.x - foot.x, spot.y - foot.y);
    const side = sides.reduce((best, spot) => (moved(spot) > moved(best) ? spot : best));
    if (move !== 'sword') return side;
    // Fora do alcance da espada: atrás dele.
    return this.world.keep({ x: at.x - heading.x * 62, y: at.y - heading.y * 62 });
  }

  /** Um, dois, três: três passos, cada um onde o herói está. */
  private windStep(): void {
    this.pose(this.stepsLeft % 2 ? POSE.step : POSE.other);
    warnDisc(this.world.marks, this.aim, STEP_RADIUS, this.share, WINE);
    if (this.timer > 0) return;
    playSound('stomp');
    this.world.flash();
    this.scene.cameras.main.shake(130, 0.006);
    playSparks(this.scene, this.aim, MASK_COLORS, 18, this.aim.y + 26);
    if (isInDisc(this.foot, this.aim, STEP_RADIUS)) this.strike(MORVAN.damage.step, 130, this.aim);
    this.stepsLeft -= 1;
    if (this.stepsLeft <= 0) {
      this.next();
      return;
    }
    // No escuro ele não corrige a mira: a lanterna mostrou um lugar seguro.
    if (this.mode !== 'dark') this.aim = { ...this.foot };
    this.enter('step', MORVAN.beatMs);
  }

  private windLunge(): void {
    this.pose(POSE.raise);
    warnLane(this.world.marks, this.at, this.heading, LUNGE, this.share, WINE);
    if (this.timer > 0) return;
    this.enter('dash', LUNGE.ms);
    this.pose(POSE.lunge);
    this.world.flash();
    playSound('slash');
  }

  private dash(deltaMs: number): void {
    this.pose(POSE.lunge);
    const long = (LUNGE.long / LUNGE.ms) * deltaMs;
    const from = { ...this.at };
    Object.assign(
      this.at,
      this.world.keep({ x: from.x + this.heading.x * long, y: from.y + this.heading.y * long }),
    );
    if (!this.hasHit && isInLane(this.foot, from, this.heading, { long: long + 30, half: 22 })) {
      this.hasHit = true;
      this.strike(MORVAN.damage.lunge, 160, from);
    }
    if (this.timer <= 0) this.next();
  }

  /** Abre a capa e solta os rostos que mora nela. */
  private windMasks(): void {
    this.pose(this.share < 0.4 ? POSE.raise : POSE.cape);
    warnDisc(this.world.marks, this.at, 34, this.share, WINE);
    if (this.timer > 0) return;
    this.release(0);
    this.scene.time.delayedCall(MORVAN.beatMs, () => {
      if (this.alive) this.release(0.17);
    });
    this.next();
  }

  private release(turn: number): void {
    playSound('scream');
    const { x, y } = this.center;
    const angle = Math.atan2(this.hero.center.y - y, this.hero.center.x - x);
    for (let i = -4; i <= 4; i++)
      this.world.shots.fire(
        { look: 'caveira', speed: 112, range: 380, radius: 6 },
        { x, y },
        angle + i * 0.34 + turn,
        () => [this.hero],
        (_target, from) => this.strike(MORVAN.damage.masks, 60, from),
        1,
      );
  }

  private windDance(): void {
    this.pose(POSE.cape);
    if (this.timer > 0) return;
    this.world.dance();
    this.next();
  }

  /** A barra de vida do herói, na mão dele. */
  private windSword(): void {
    this.pose(this.share < 0.8 ? POSE.raise : POSE.lunge);
    const reach = this.reach;
    const { x, y } = this.at;
    const angle = Math.atan2(this.heading.y, this.heading.x);
    const k = Math.min(1, this.share);
    const { marks } = this.world;
    marks
      .fillStyle(WINE, 0.14 + k * 0.32)
      .slice(x, y, reach, angle - ARC, angle + ARC)
      .fillPath()
      .lineStyle(4, 0xffffff, 0.45 + k * 0.5)
      .beginPath()
      .arc(x, y, reach * (1.5 - 0.5 * k), angle - ARC, angle + ARC)
      .strokePath();
    if (this.timer > 0) return;
    this.world.flash();
    playSound('slash');
    playSound('thud');
    this.scene.cameras.main.shake(170, 0.009);
    this.sweep(angle, reach);
    const { foot } = this;
    const turn = Math.atan2(foot.y - y, foot.x - x) - angle;
    const off = Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)));
    if (Math.hypot(foot.x - x, foot.y - y) < reach && off < ARC)
      this.strike(MORVAN.damage.sword, 150, this.at);
    this.next();
  }

  private get reach(): number {
    return swordReach(heroVitals.health / heroVitals.stats.maxHealth);
  }

  private sweep(angle: number, reach: number): void {
    const { x, y } = this.at;
    const arc = this.scene.add.graphics().setDepth(y + 60);
    arc
      .lineStyle(16, 0xc2333a, 0.9)
      .beginPath()
      .arc(x, y - 24, reach * 0.86, angle - ARC, angle + ARC)
      .strokePath()
      .lineStyle(4, 0xffe0c0, 1)
      .beginPath()
      .arc(x, y - 24, reach * 0.95, angle - ARC, angle + ARC)
      .strokePath();
    this.scene.tweens.add({
      targets: arc,
      alpha: 0,
      duration: 260,
      onComplete: () => arc.destroy(),
    });
  }

  private blade: Phaser.GameObjects.Graphics | undefined;

  /** A espada é a barra mesmo: moldura, vermelho e a parte vazia. */
  private drawSword(): void {
    this.blade ??= this.scene.add.graphics();
    const { blade } = this;
    const share = Math.max(0, heroVitals.health / heroVitals.stats.maxHealth);
    const flip = this.foot.x < this.at.x ? -1 : 1;
    const isUp = this.state === 'sword' || this.state === 'lunge' || this.state === 'riposte';
    const angle = isUp ? -1.9 : -0.35 + Math.sin(this.time / 420) * 0.08;
    blade.clear().setDepth(this.at.y + 1);
    blade.setPosition(this.at.x + 38 * flip, this.at.y - (isUp ? 150 : 88));
    blade.setScale(flip, 1).setRotation(angle * flip);
    blade
      .fillStyle(0x1a1033, 1)
      .fillRect(0, -7, 96, 14)
      .fillStyle(0xf0a068, 1)
      .fillRect(1, -6, 94, 12)
      .fillStyle(0x17121f, 1)
      .fillRect(3, -4, 90, 8)
      .fillStyle(0xc2333a, 1)
      .fillRect(3, -4, 90 * share, 8)
      .fillStyle(0xf08a72, 1)
      .fillRect(3, -4, 90 * share, 2)
      .fillStyle(0xf0a068, 1)
      .fillTriangle(95, -7, 108, 0, 95, 7);
  }

  /** Devolve a barra. */
  dropSword(): void {
    this.blade?.destroy();
    this.blade = undefined;
  }

  override vanish(ms: number): void {
    this.dropSword();
    super.vanish(ms);
  }
}
