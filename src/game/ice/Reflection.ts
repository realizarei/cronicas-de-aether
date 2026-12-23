import type * as Phaser from 'phaser';
import { REFLEX } from '@/content/frost';
import { MIRROR } from '@/content/maps/cristalys';
import type { Hit } from '@/core/combat/types';
import { directionFromVector } from '@/core/movement/direction';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import {
  flash,
  floatText,
  playSlash,
  playSparks,
  playSunPillar,
  SQUASH,
} from '../combat/combatEffects';
import { heroClass } from '../combat/heroVitals';
import type { Shots } from '../combat/Shots';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { Hero } from '../entities/Hero';
import { playerBody } from '../entities/heroBody';
import { drawMark } from '../mine/art';
import type { HeroController } from '../systems/HeroController';
import { ICE_COLORS } from './art';

export type Side = 'back' | 'front' | 'left' | 'right';
type State =
  | 'circle'
  | 'line'
  | 'dash'
  | 'guess'
  | 'leap'
  | 'shoot'
  | 'pillars'
  | 'rain'
  | 'ring'
  | 'open'
  | 'still';
type Move = 'dash' | 'leap' | 'shoot' | 'pillars' | 'rain' | 'ring';
const COPIED: readonly (readonly Move[])[] = [
  ['dash', 'dash'],
  ['shoot', 'dash'],
  ['leap', 'dash'],
  ['dash', 'shoot', 'dash'],
  ['shoot', 'leap'],
];
/** Os do Viajante. O herói nunca aprendeu estes. */
const OWN: readonly (readonly Move[])[] = [
  ['pillars', 'ring'],
  ['rain', 'pillars'],
  ['ring', 'rain'],
  ['dash', 'pillars'],
];

export interface ReflectionWorld {
  scene: Phaser.Scene;
  hero: HeroController;
  marks: Phaser.GameObjects.Graphics;
  shots: Shots;
  keep: (point: Point) => Point;
  wound: (damage: number) => void;
  /** Ele acertou o lado para onde o jogador sempre rola. */
  onGuess: () => void;
}

/** O Reflexo: a mesma raça, a mesma classe e os hábitos do jogador, usados contra ele. */
export class Reflection implements Target {
  readonly radius = 12;
  readonly at: { x: number; y: number };
  readonly body: Hero;
  /** Parou de copiar. */
  isOwn = false;
  private readonly job = heroClass();
  /** Um halo frio, para ninguém confundir os dois. */
  private readonly halo: Phaser.GameObjects.Image;
  private state: State = 'circle';
  private timer = 1400;
  private whole = 1400;
  private time = 0;
  private queue: Move[] = [];
  private last = -1;
  private side = 1;
  private lift = 0;
  private heading: Point = { x: 0, y: 1 };
  private aim: Point = { x: 0, y: 0 };
  private hasHit = false;
  private rolls: Side[] = [];
  private spots: (Point & { time: number; whole: number; reach: number; damage: number })[] = [];
  private rings: { x: number; y: number; time: number; hasHit: boolean }[] = [];

  constructor(
    private readonly world: ReflectionWorld,
    at: Point,
  ) {
    this.at = { ...at };
    this.body = new Hero(world.scene, at.x, at.y);
    this.body.wearBody(playerBody(world.scene));
    this.body.setTint(0x8fd8ff).face('down');
    this.halo = addGlow(world.scene, at.x, at.y, {
      radius: 40,
      alpha: 0.8,
      depth: 2,
      color: 0x74e4f8,
    });
  }

  get center(): Point {
    return { x: this.at.x, y: this.at.y - 13 };
  }

  get alive(): boolean {
    return this.state !== 'still' && this.lift < 14;
  }

  /** O lado para onde o jogador mais rola, se já dá para ter certeza. */
  get habit(): Side | undefined {
    const counts = new Map<Side, number>();
    for (const side of this.rolls) counts.set(side, (counts.get(side) ?? 0) + 1);
    const [best] = [...counts].sort((a, b) => b[1] - a[1]);
    return best && best[1] >= REFLEX.sure ? best[0] : undefined;
  }

  /** O jogador rolou. Ele presta atenção. */
  learn(direction: Point): void {
    const { dx, dy, far } = this.toHero();
    const away = (direction.x * dx + direction.y * dy) / far;
    const cross = (direction.x * dy - direction.y * dx) / far;
    const side: Side =
      Math.abs(away) > Math.abs(cross)
        ? away > 0
          ? 'back'
          : 'front'
        : cross > 0
          ? 'left'
          : 'right';
    this.rolls = [...this.rolls, side].slice(-REFLEX.memory);
  }

  hurt({ damage, critical }: Hit): void {
    if (!this.alive || !damage) return;
    const { scene, wound } = this.world;
    const isOpen = this.state === 'open';
    const dealt = Math.max(1, Math.round(damage * (isOpen ? REFLEX.exposed : REFLEX.guard)));
    const { x, y } = this.center;
    floatText(
      scene,
      { x: x + (Math.random() - 0.5) * 18, y: y - 24 },
      `${dealt}`,
      isOpen ? '#ffd34d' : '#b4ecfa',
      critical,
    );
    playSparks(scene, { x, y }, ICE_COLORS, 8, y + 30);
    flash(this.body, 0xffffff, 60);
    scene.time.delayedCall(70, () => this.body.active && this.body.setTint(this.tint));
    wound(dealt);
  }

  halt(): void {
    this.enter('still', 0);
    this.spots = [];
    this.rings = [];
    this.lift = 0;
    this.body.lift = 0;
    this.body.face('down');
  }

  resume(): void {
    this.queue = [];
    this.spots = [];
    this.enter('circle', 900);
    this.body.setTint(this.tint);
  }

  private get tint(): number {
    return this.isOwn ? 0xffe2a8 : 0x8fd8ff;
  }

  update(deltaMs: number, pace: number): void {
    this.time += deltaMs;
    this.timer -= deltaMs * pace;
    this.act(deltaMs * pace);
    this.land(deltaMs);
    this.spread(deltaMs);
    const safe = this.world.keep(this.at);
    this.at.x = safe.x;
    this.at.y = safe.y;
    this.body.setPosition(Math.round(safe.x), Math.round(safe.y)).setDepth(safe.y);
    this.body.lift = this.lift;
    this.halo.setPosition(safe.x, safe.y - 12).setTint(this.isOwn ? 0xffc861 : 0x74e4f8);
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

  private toHero(): { dx: number; dy: number; far: number } {
    const { x, y } = this.feet;
    const [dx, dy] = [x - this.at.x, y - this.at.y];
    return { dx, dy, far: Math.max(1, Math.hypot(dx, dy)) };
  }

  private act(deltaMs: number): void {
    const { marks, scene } = this.world;
    const seconds = deltaMs / 1000;
    switch (this.state) {
      case 'circle': {
        const { dx, dy, far } = this.toHero();
        const pull = far > 110 ? 1 : far < 74 ? -0.9 : 0;
        this.body.speedFactor = 1.15;
        const [mx, my] = [
          (dx / far) * pull - (dy / far) * 0.7 * this.side,
          (dy / far) * pull + (dx / far) * 0.7 * this.side,
        ];
        this.body.setPosition(this.at.x, this.at.y);
        this.body.move(mx, my, deltaMs);
        this.at.x = this.body.x;
        this.at.y = this.body.y;
        if (this.timer <= 0) this.choose();
        return;
      }
      case 'line': {
        const isLocked = this.k > 0.68;
        if (!isLocked) {
          const { dx, dy, far } = this.toHero();
          this.heading = { x: dx / far, y: dy / far };
        }
        const { x, y } = this.at;
        marks
          .lineStyle(24, isLocked ? 0xffffff : 0x74c4ea, isLocked ? 0.45 : 0.22)
          .lineBetween(x, y, x + this.heading.x * 210, y + this.heading.y * 210);
        if (this.timer > 0) return;
        // Antes mesmo de sair, ele já marcou para onde o jogador vai fugir.
        this.mark();
        this.enter('dash', 240);
        playSound('slash');
        this.body.dash(directionFromVector(this.heading.x, this.heading.y) ?? 'down');
        return;
      }
      case 'dash': {
        this.at.x += this.heading.x * 780 * seconds;
        this.at.y += this.heading.y * 780 * seconds;
        if (!this.hasHit && this.toHero().far < 26) {
          this.hasHit = true;
          this.cut();
          this.strike(REFLEX.damage.slash, this.at, 190);
        }
        if (this.timer <= 0) this.enter('guess', 380);
        return;
      }
      case 'guess':
        if (this.timer <= 0) this.next();
        return;
      case 'leap': {
        this.lift = Math.sin(this.k * Math.PI) * 74;
        if (this.k < 0.6) this.aim = this.feet;
        this.at.x += (this.aim.x - this.at.x) * Math.min(1, seconds * 6);
        this.at.y += (this.aim.y - this.at.y) * Math.min(1, seconds * 6);
        drawMark(marks, this.aim.x, this.aim.y, 48, this.k);
        if (this.timer > 0) return;
        this.lift = 0;
        playSound('stomp');
        scene.cameras.main.shake(180, 0.008);
        addPulse(scene, this.at.x, this.at.y, { radius: 60, depth: 3, color: 0x74c4ea });
        const { x, y } = this.feet;
        if (Math.hypot(x - this.aim.x, (y - this.aim.y) / SQUASH) < 48)
          this.strike(REFLEX.damage.slam, this.at, 200);
        this.enter('guess', 300);
        return;
      }
      case 'shoot':
        if (this.k > 0.5 && !this.hasHit) {
          this.hasHit = true;
          this.volley();
        }
        if (this.timer <= 0) this.next();
        return;
      case 'pillars':
        if (!this.hasHit) {
          this.hasHit = true;
          this.cross();
        }
        if (this.timer <= 0) this.next();
        return;
      case 'rain':
        if (Math.floor(this.k * 9) > this.spots.length && this.timer > 500) this.dropLight();
        if (this.timer <= 0) this.next();
        return;
      case 'ring':
        if (this.k > 0.4 && !this.hasHit) {
          this.hasHit = true;
          playSound('critical');
          for (const wait of [0, 520])
            scene.time.delayedCall(wait, () => {
              if (this.state !== 'still')
                this.rings.push({ x: this.at.x, y: this.at.y, time: 0, hasHit: false });
            });
        }
        if (this.timer <= 0) this.next();
        return;
      case 'open':
        this.body.setAngle(Math.sin(this.timer / 70) * 4);
        if (this.timer > 0) return;
        this.body.setAngle(0);
        this.side = -this.side;
        this.enter('circle', 1000);
        return;
      default:
    }
  }

  private choose(): void {
    const drills = this.isOwn ? OWN : COPIED;
    let pick = Math.floor(Math.random() * drills.length);
    if (pick === this.last) pick = (pick + 1) % drills.length;
    this.last = pick;
    this.queue = [...(drills[pick] ?? [])];
    this.next();
  }

  private next(): void {
    const move = this.queue.shift();
    if (!move) {
      this.enter('open', REFLEX.openMs);
      return;
    }
    playSound('warn');
    if (move === 'dash') this.enter('line', 620);
    else if (move === 'leap') this.enter('leap', 900);
    else if (move === 'shoot') this.enter('shoot', 620);
    else {
      this.blink();
      this.enter(move, move === 'rain' ? 2300 : move === 'pillars' ? 1500 : 1900);
    }
  }

  private strike(damage: number, from: Point, knockback: number): void {
    this.world.hero.hurt({ damage, critical: false, from, knockback });
  }

  private cut(): void {
    const { attack, id } = this.job;
    const look = attack.kind === 'melee' ? id : 'assassino';
    const angle = Math.atan2(this.heading.y, this.heading.x);
    playSlash(this.world.scene, look, this.center, angle, this.at.y + 1, true);
  }

  /** O segundo golpe já espera no lado para onde o jogador sempre vai. */
  private mark(): void {
    const { habit } = this;
    if (!habit) return;
    const { x, y } = this.feet;
    const { x: hx, y: hy } = this.heading;
    const to = {
      back: { x: hx, y: hy },
      front: { x: -hx, y: -hy },
      left: { x: -hy, y: hx },
      right: { x: hy, y: -hx },
    }[habit];
    const at = this.world.keep({ x: x + to.x * 62, y: y + to.y * 62 });
    this.spots.push({ ...at, time: 420, whole: 420, reach: 36, damage: REFLEX.damage.guess });
  }

  private volley(): void {
    const { attack } = this.job;
    const { shots, hero, scene } = this.world;
    const { dx, dy } = this.toHero();
    const angle = Math.atan2(dy, dx);
    playSound('shoot');
    const shot =
      attack.kind === 'shot'
        ? { ...attack.shot, speed: Math.min(230, attack.shot.speed), range: 420, homing: false }
        : ({ look: 'agulha', speed: 230, range: 420, radius: 6 } as const);
    for (const turn of [-0.3, 0, 0.3])
      shots.fire(
        shot,
        this.center,
        angle + turn,
        () => [hero],
        (target, from) =>
          target.hurt({ damage: REFLEX.damage.shot, critical: false, from, knockback: 80 }),
      );
    this.body.strike(directionFromVector(dx, dy) ?? 'down', 300);
    playSparks(scene, this.center, ICE_COLORS, 8, this.at.y + 20);
  }

  /** Some em luz e aparece em outro lugar. */
  private blink(): void {
    const { scene, keep } = this.world;
    addPulse(scene, this.at.x, this.at.y - 14, { radius: 50, depth: this.at.y + 20 });
    const { x, y } = MIRROR.floor;
    const angle = Math.random() * Math.PI * 2;
    const to = keep({ x: x + Math.cos(angle) * 130, y: y + Math.sin(angle) * 80 });
    this.at.x = to.x;
    this.at.y = to.y;
    addPulse(scene, to.x, to.y - 14, { radius: 70, depth: to.y + 20 });
    playSound('flicker');
  }

  /** Colunas de luz em cruz, uma volta depois da outra. */
  private cross(): void {
    const lean = Math.random() * Math.PI;
    for (let arm = 0; arm < 4; arm++)
      for (let i = 1; i <= 5; i++) {
        const angle = lean + (arm * Math.PI) / 2;
        this.spots.push({
          x: this.at.x + Math.cos(angle) * i * 52,
          y: this.at.y + Math.sin(angle) * i * 52 * SQUASH,
          time: 620 + i * 130,
          whole: 620 + i * 130,
          reach: 25,
          damage: REFLEX.damage.pillar,
        });
      }
  }

  private dropLight(): void {
    const { facing } = this.world.hero;
    const { x, y } = this.feet;
    const lead = Math.random() < 0.5 ? 40 : 0;
    this.spots.push({
      x: x + facing.x * lead + (Math.random() - 0.5) * 40,
      y: y + facing.y * lead + (Math.random() - 0.5) * 30,
      time: 760,
      whole: 760,
      reach: 32,
      damage: REFLEX.damage.pillar,
    });
  }

  private land(deltaMs: number): void {
    const { marks, scene, hero, onGuess } = this.world;
    this.spots = this.spots.filter((spot) => {
      spot.time -= deltaMs;
      drawMark(marks, spot.x, spot.y, spot.reach, 1 - spot.time / spot.whole);
      if (spot.time > 0) return true;
      const isGuess = spot.damage === REFLEX.damage.guess;
      if (isGuess) {
        const angle = Math.atan2(this.heading.y, this.heading.x);
        playSlash(scene, 'assassino', { x: spot.x, y: spot.y - 13 }, angle, spot.y + 1, true, 1.5);
        playSound('slash');
      } else {
        playSunPillar(scene, spot, 0.55);
        playSound('hit');
      }
      const { x, y } = this.feet;
      if (Math.hypot(x - spot.x, (y - spot.y) / SQUASH) > spot.reach + 4) return false;
      if (isGuess && hero.alive) onGuess();
      this.strike(spot.damage, spot, 170);
      return false;
    });
  }

  private spread(deltaMs: number): void {
    const { marks } = this.world;
    this.rings = this.rings.filter((ring) => {
      ring.time += deltaMs;
      const reach = 16 + ring.time * 0.24;
      marks
        .lineStyle(8, 0xffe2a8, 0.35)
        .strokeEllipse(ring.x, ring.y, reach * 2, reach * 2 * SQUASH)
        .lineStyle(3, 0xffffff, 0.95)
        .strokeEllipse(ring.x, ring.y, reach * 2, reach * 2 * SQUASH);
      const { x, y } = this.feet;
      const far = Math.hypot(x - ring.x, (y - ring.y) / SQUASH);
      if (!ring.hasHit && Math.abs(far - reach) < 10) {
        ring.hasHit = true;
        this.strike(REFLEX.damage.ring, { x: ring.x, y: ring.y }, 150);
      }
      return ring.time < 1700;
    });
  }
}
