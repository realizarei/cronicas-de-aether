import type * as Phaser from 'phaser';
import { DIAL } from '@/content/maps/horava';
import { MIDNIGHT } from '@/content/mimic';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { drawMark } from '../mine/art';
import type { HeroController } from '../systems/HeroController';
import { BRASS_COLORS, clockArt } from './art';

const { floor } = DIAL;
const TURN = Math.PI * 2;
/** Altura do desenho que fica para fora do chão. */
const WAIST = 164;
type State = 'rest' | 'hands' | 'chime' | 'hours' | 'open' | 'still';
type Move = 'sweep' | 'back' | 'chime' | 'hours';
const COMBOS: readonly (readonly Move[])[] = [
  ['sweep', 'chime'],
  ['hours', 'sweep'],
  ['chime', 'hours'],
  ['sweep', 'back'],
  ['hours', 'chime', 'back'],
];

interface Mark extends Point {
  time: number;
  whole: number;
}
interface Ring {
  time: number;
  hasHit: boolean;
}

interface MidnightWorld {
  scene: Phaser.Scene;
  hero: HeroController;
  marks: Phaser.GameObjects.Graphics;
  wound: (damage: number) => void;
  /** O jogador acertou, com esta força. */
  onStruck: (damage: number) => void;
}

/** A Meia-Noite. O chão é o mostrador dela, e os ponteiros são os braços. */
export class Midnight implements Target {
  readonly radius = 44;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly glow: Phaser.GameObjects.Image;
  private state: State = 'rest';
  private timer = 1600;
  private whole = 1600;
  private time = 0;
  private queue: Move[] = [];
  private last = -1;
  private angles = { hour: -Math.PI / 2, minute: Math.PI / 2 };
  private spin = 0;
  private marks: Mark[] = [];
  private rings: Ring[] = [];
  private ringIn = 0;
  private markIn = 0;

  constructor(private readonly world: MidnightWorld) {
    const { scene } = world;
    const { x, y } = DIAL.giant;
    // Ela sai de dentro do mostrador, da cintura para cima.
    scene.add
      .ellipse(x, y - 8, 214, 58, 0x07060e)
      .setStrokeStyle(4, 0x8c5e34)
      .setDepth(3);
    this.sprite = scene.add
      .sprite(x, y, clockArt('giant'), 0)
      .setCrop(0, 0, 220, WAIST)
      .setOrigin(0.5, WAIST / 244)
      .setDepth(y);
    this.glow = addGlow(scene, x, y - 104, {
      radius: 100,
      alpha: 0.5,
      depth: y - 1,
      color: 0xb8acf0,
    });
  }

  get center(): Point {
    const { x, y } = DIAL.giant;
    return { x, y: y - 44 };
  }

  get alive(): boolean {
    return this.state !== 'still';
  }

  get isOpen(): boolean {
    return this.state === 'open';
  }

  hurt({ damage, critical }: Hit): void {
    if (!this.alive || !damage) return;
    this.world.onStruck(damage);
    this.take(damage, critical, this.isOpen ? '#ffd34d' : '#d4c8f0');
  }

  /** Golpe de um eco ou de uma engrenagem armada. */
  takeFrom(damage: number): void {
    if (this.alive) this.take(damage, false, '#6ef3e0');
  }

  halt(): void {
    this.enter('still', 0);
    this.marks = [];
    this.rings = [];
    this.spin = 0;
  }

  /** Os ponteiros correm para trás, enquanto o jogador volta. */
  rewind(share: number): void {
    this.angles.minute -= 0.42 * share;
    this.angles.hour -= 0.12 * share;
  }

  resume(): void {
    this.marks = [];
    this.rings = [];
    this.queue = [];
    this.enter('rest', 1100);
  }

  update(deltaMs: number, pace: number): void {
    this.time += deltaMs;
    this.timer -= deltaMs * pace;
    this.act(deltaMs * pace);
    this.fallMarks(deltaMs * pace);
    this.growRings(deltaMs * pace);
    this.draw();
  }

  /** Só o desenho, durante as cenas. */
  breathe(deltaMs: number): void {
    this.time += deltaMs;
    this.draw();
  }

  private take(damage: number, critical: boolean, color: string): void {
    const { scene, wound } = this.world;
    const dealt = Math.max(
      1,
      Math.round(damage * (this.isOpen ? MIDNIGHT.exposed : MIDNIGHT.guard)),
    );
    const { x, y } = this.center;
    const at = { x: x + (Math.random() - 0.5) * 70, y: y - 60 - Math.random() * 30 };
    floatText(scene, at, `${dealt}`, color, critical);
    playSparks(scene, { x, y: y - 30 }, BRASS_COLORS, 7, DIAL.giant.y + 20);
    flash(this.sprite, 0xffffff, 50);
    wound(dealt);
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.timer = ms;
    this.whole = Math.max(1, ms);
  }

  private get k(): number {
    return Math.max(0, Math.min(1, 1 - this.timer / this.whole));
  }

  private act(deltaMs: number): void {
    const seconds = deltaMs / 1000;
    switch (this.state) {
      case 'rest':
        this.angles.minute += 0.35 * seconds;
        this.angles.hour += 0.08 * seconds;
        if (this.timer <= 0) this.choose();
        return;
      case 'hands': {
        // Um terço do tempo avisando, parado e aceso. Depois, uma volta e pouco.
        if (this.k < 0.3) return;
        this.angles.minute += this.spin * seconds;
        this.angles.hour += this.spin * 0.45 * seconds;
        this.sweep(this.angles.minute, 1);
        this.sweep(this.angles.hour, 0.62);
        if (this.timer <= 0) this.next();
        return;
      }
      case 'chime':
        this.ringIn -= deltaMs;
        if (this.ringIn <= 0) {
          this.ringIn = 760;
          this.rings.push({ time: 0, hasHit: false });
          playSound('stomp');
          playSound('shimmer');
          this.world.scene.cameras.main.shake(160, 0.006);
        }
        if (this.timer <= 0) this.next();
        return;
      case 'hours':
        this.markIn -= deltaMs;
        if (this.markIn <= 0) {
          this.markIn = 260;
          this.dropHour();
        }
        if (this.timer <= 0) this.next();
        return;
      case 'open':
        if (this.timer <= 0) this.enter('rest', 900);
        return;
      default:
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
      this.enter('open', MIDNIGHT.openMs);
      return;
    }
    playSound('warn');
    if (move === 'sweep' || move === 'back') {
      this.spin = move === 'sweep' ? 3.1 : -3.9;
      this.enter('hands', 3100);
    } else if (move === 'chime') {
      this.ringIn = 620;
      this.enter('chime', 2900);
    } else {
      this.markIn = 200;
      this.enter('hours', 2300);
    }
  }

  /** O ponteiro raspa o chão: dá para pular ou rolar por cima. */
  private sweep(angle: number, long: number): void {
    const { hero } = this.world;
    const u = (hero.center.x - floor.x) / floor.rx;
    const v = (hero.center.y + 13 - floor.y) / floor.ry;
    const along = u * Math.cos(angle) + v * Math.sin(angle);
    const off = Math.abs(u * Math.sin(angle) - v * Math.cos(angle));
    if (along < 0.06 || along > long || off > 0.05) return;
    hero.hurt({
      damage: MIDNIGHT.damage.hand,
      critical: false,
      from: { x: floor.x, y: floor.y },
      knockback: 200,
    });
  }

  /** Cada hora cai onde o jogador está, ou onde ele vai estar. */
  private dropHour(): void {
    const { center, facing } = this.world.hero;
    const lead = Math.random() < 0.4 ? 46 : 0;
    this.marks.push({
      x: center.x + facing.x * lead + (Math.random() - 0.5) * 24,
      y: center.y + 13 + facing.y * lead + (Math.random() - 0.5) * 18,
      time: 820,
      whole: 820,
    });
  }

  private fallMarks(deltaMs: number): void {
    const { hero, scene, marks } = this.world;
    this.marks = this.marks.filter((mark) => {
      mark.time -= deltaMs;
      drawMark(marks, mark.x, mark.y, 32, 1 - mark.time / mark.whole);
      if (mark.time > 0) return true;
      playSound('hit');
      playSparks(scene, mark, BRASS_COLORS, 18, mark.y + 4);
      const { x, y } = hero.center;
      if (Math.hypot(x - mark.x, (y + 13 - mark.y) * 1.6) < 34)
        hero.hurt({
          damage: MIDNIGHT.damage.hour,
          critical: false,
          from: { x: mark.x, y: mark.y },
          knockback: 150,
        });
      return false;
    });
  }

  private growRings(deltaMs: number): void {
    const { hero, marks } = this.world;
    const u = (hero.center.x - floor.x) / floor.rx;
    const v = (hero.center.y + 13 - (floor.y - 40)) / floor.ry;
    const far = Math.hypot(u, v);
    this.rings = this.rings.filter((ring) => {
      ring.time += deltaMs;
      const reach = (ring.time / 1500) * 1.45;
      marks
        .lineStyle(9, 0xffe27a, 0.28)
        .strokeEllipse(floor.x, floor.y - 40, reach * floor.rx * 2, reach * floor.ry * 2)
        .lineStyle(3, 0xfff4c0, 0.95)
        .strokeEllipse(floor.x, floor.y - 40, reach * floor.rx * 2, reach * floor.ry * 2);
      if (!ring.hasHit && Math.abs(far - reach) < 0.04) {
        ring.hasHit = true;
        hero.hurt({
          damage: MIDNIGHT.damage.chime,
          critical: false,
          from: { x: floor.x, y: floor.y - 40 },
          knockback: 150,
        });
      }
      return reach < 1.4;
    });
  }

  private draw(): void {
    const { marks } = this.world;
    const isWarning = this.state === 'hands' && this.k < 0.3;
    const isLive = this.state === 'hands' && !isWarning;
    const hand = (angle: number, long: number, wide: number) => {
      const tip = {
        x: floor.x + Math.cos(angle) * floor.rx * long,
        y: floor.y + Math.sin(angle) * floor.ry * long,
      };
      if (isWarning || isLive)
        marks
          .lineStyle(wide + 12, isLive ? 0xff6a3a : 0xffe27a, isLive ? 0.4 : 0.2 + this.k)
          .lineBetween(floor.x, floor.y, tip.x, tip.y);
      marks
        .lineStyle(wide + 4, 0x1a1426, 1)
        .lineBetween(floor.x, floor.y, tip.x, tip.y)
        .lineStyle(wide, isLive ? 0xfff4c0 : 0xc8923c, 1)
        .lineBetween(floor.x, floor.y, tip.x, tip.y);
    };
    hand(this.angles.hour, 0.6, 9);
    hand(this.angles.minute, 0.97, 6);
    marks
      .fillStyle(0x1a1426)
      .fillCircle(floor.x, floor.y, 13)
      .fillStyle(0xf4cc68)
      .fillCircle(floor.x, floor.y, 9);
    const isUp = this.state === 'chime' || this.state === 'hours' || isWarning;
    this.sprite.setFrame(
      this.isOpen || !this.alive ? 3 : isUp ? 2 : Math.floor(this.time / 520) % 2,
    );
    this.glow.setAlpha(this.isOpen ? 0.2 : 0.42 + Math.sin(this.time / 240) * 0.1);
  }

  /** Doze em ponto, para sempre. */
  strikeTwelve(): void {
    const up = -Math.PI / 2;
    this.angles = { hour: up, minute: up + TURN };
  }

  fade(scene: Phaser.Scene): void {
    scene.tweens.add({
      targets: [this.sprite, this.glow],
      alpha: 0,
      y: '-=30',
      duration: 2200,
      ease: 'Sine.easeIn',
    });
  }
}
