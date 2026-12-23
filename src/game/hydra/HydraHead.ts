import type * as Phaser from 'phaser';
import { type HeadKind, HYDRA, type HydraMove } from '@/content/hydra';
import { HYDRA_MAP } from '@/content/maps/hydra';
import type { Hit } from '@/core/combat/types';
import { type Ellipse, keepInside, type Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks, SQUASH } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { drawMark } from '../mine/art';
import { seaArt } from '../sea/art';

const FRAME = { idle: [0, 1], aim: 2, roar: 3, bite: 4, dizzy: 5, dead: 6 } as const;
const SPARKS: Record<HeadKind, number[]> = {
  stone: [0xc9d3ce, 0x93a5a4, 0xe6dcc0],
  water: [0xffffff, 0xc9fff2, 0x7be8dc],
  abyss: [0xffffff, 0xd3d3ea, 0xff8aa0],
};
const LINKS = 8;
const HOVER = 44;
const HIGH = 104;
const DASH = 600;
const TUNNEL = 138;

type State =
  | 'hidden'
  | 'rise'
  | 'idle'
  | 'aim'
  | 'slam'
  | 'sink'
  | 'tunnel'
  | 'warn'
  | 'erupt'
  | 'roar'
  | 'line'
  | 'dash'
  | 'suck'
  | 'snap'
  | 'open'
  | 'gulp'
  | 'back'
  | 'trapped'
  | 'dead';

/** O que a cabeça precisa da arena. */
export interface Lair {
  scene: Phaser.Scene;
  hero: Target;
  marks: Phaser.GameObjects.Graphics;
  /** Puxa o herói na direção do ponto. */
  drag: (to: Point, step: number) => void;
  wound: (kind: HeadKind, damage: number) => void;
  /** Uma concha aberta perto dali se fecha nela. */
  bait: (head: HydraHead, at: Point) => boolean;
  rocks: (count: number) => void;
  ring: (from: Point) => void;
}

const FLOOR: Ellipse = HYDRA_MAP.floor;

/** Uma cabeça da Hidra, com o pescoço saindo do buraco dela. */
export class HydraHead implements Target {
  readonly radius: number;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly neck: Phaser.GameObjects.Image[];
  private readonly hole: Point;
  private readonly size: number;
  private at: { x: number; y: number };
  private lift = -40;
  private state: State = 'hidden';
  private timer = 0;
  private whole = 1;
  private time = 0;
  private queue: HydraMove[] = [];
  private move: HydraMove = 'slam';
  private aim: { x: number; y: number };
  private heading = { x: 1, y: 0 };
  private hasHit = false;
  private from = { x: 0, y: 0, lift: 0 };

  constructor(
    private readonly lair: Lair,
    readonly kind: HeadKind,
  ) {
    const { scene } = lair;
    this.hole = HYDRA_MAP.holes[kind];
    this.at = { ...this.hole };
    this.aim = { ...this.hole };
    this.size = kind === 'abyss' ? 1.3 : 1;
    this.radius = 42 * this.size;
    this.neck = Array.from({ length: LINKS }, (_, i) =>
      scene.add
        .image(0, 0, seaArt(`neck-${kind}`))
        .setScale(this.size * (0.72 + (i / LINKS) * 0.34))
        .setVisible(false),
    );
    this.sprite = scene.add
      .sprite(0, 0, seaArt(`head-${kind}`), 0)
      .setOrigin(0.5, 0.72)
      .setScale(this.size)
      .setVisible(false);
  }

  get center(): Point {
    return { x: this.at.x, y: this.at.y - 26 * this.size - this.lift };
  }

  /** Onde ela encosta no chão. */
  get ground(): Point {
    return { ...this.at };
  }

  get alive(): boolean {
    return !['hidden', 'tunnel', 'warn', 'line', 'trapped', 'dead'].includes(this.state);
  }

  /** Livre para receber outra sequência. */
  get isIdle(): boolean {
    return this.state === 'idle' && !this.queue.length && this.timer <= 0;
  }

  get isOpen(): boolean {
    return this.state === 'open';
  }

  get isOut(): boolean {
    return this.state === 'trapped' || this.state === 'dead';
  }

  /** Caída de boca aberta. */
  get isFallen(): boolean {
    return this.state === 'dead';
  }

  hurt({ damage, critical }: Hit): void {
    if (!this.alive || !damage) return;
    const { scene, wound } = this.lair;
    const dealt = Math.max(1, Math.round(damage * (this.isOpen ? HYDRA.open : HYDRA.guarded)));
    const { x, y } = this.center;
    floatText(
      scene,
      { x: x + (Math.random() - 0.5) * 30, y: y - 40 },
      `${dealt}`,
      this.isOpen ? '#ffd34d' : '#a9b8d8',
      critical && this.isOpen,
    );
    playSparks(scene, { x, y }, SPARKS[this.kind], this.isOpen ? 14 : 6, this.at.y + 20);
    if (this.isOpen) flash(this.sprite, 0xffffff, 70);
    wound(this.kind, dealt);
  }

  rise(): void {
    this.at = { ...this.hole };
    this.lift = -40;
    this.queue = [];
    this.enter('rise', 1100);
    playSound('gate');
  }

  /** Volta para dentro do buraco. */
  retreat(): void {
    this.queue = [];
    this.enter('back', 420);
    this.move = 'burrow';
    this.lair.scene.time.delayedCall(440, () => {
      if (!this.isOut) this.enter('hidden', 0);
    });
  }

  attack(moves: readonly HydraMove[]): void {
    this.queue = [...moves];
  }

  /** De guarda aberta por um tempo, ali mesmo. */
  gasp(ms: number): void {
    this.queue = [];
    this.enter('open', ms);
  }

  /** Boca aberta, engolindo o mar, até a onda acabar. */
  gulp(): void {
    this.queue = [];
    this.enter('gulp', Number.POSITIVE_INFINITY);
  }

  trap(): void {
    this.queue = [];
    this.enter('trapped', 0);
  }

  /** Cai de boca aberta. O corpo dela vira abrigo. */
  die(): void {
    this.queue = [];
    this.at = { ...keepInside(this.at, inset(FLOOR, 74)) };
    this.lift = 0;
    this.enter('dead', 0);
    playSound('stomp');
    this.lair.scene.cameras.main.shake(500, 0.012);
    playSparks(this.lair.scene, this.at, SPARKS[this.kind], 60, this.at.y + 60);
  }

  update(deltaMs: number, pace = 1): void {
    const ms = deltaMs * pace;
    this.time += deltaMs;
    this.timer -= ms;
    this.act(ms);
    this.draw();
  }

  /** Só o corpo respirando, com a cena parada. */
  settle(deltaMs: number): void {
    this.time += deltaMs;
    if (this.state === 'rise') {
      this.timer -= deltaMs;
      this.act(deltaMs);
    }
    this.draw();
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.timer = ms;
    this.whole = Math.max(1, ms);
    this.hasHit = false;
    this.from = { ...this.at, lift: this.lift };
  }

  private get share(): number {
    return Math.max(0, Math.min(1, 1 - this.timer / this.whole));
  }

  private get heroFeet(): Point {
    const { x, y } = this.lair.hero.center;
    return { x, y: y + 13 };
  }

  private act(ms: number): void {
    const k = this.share;
    switch (this.state) {
      case 'rise':
        this.lift = -40 + (HOVER + 40) * k;
        if (k >= 1) this.enter('idle', 500);
        return;
      case 'idle':
        this.at.x = this.hole.x + Math.sin(this.time / 900) * 16;
        this.at.y = this.hole.y + 12;
        this.lift = HOVER + Math.sin(this.time / 640) * 5;
        if (this.timer <= 0) this.next();
        return;
      case 'gulp':
        this.lift += (HOVER + 14 - this.lift) * Math.min(1, ms / 300);
        return;
      case 'aim':
        this.stalk(ms);
        return;
      case 'slam':
        this.lift = HIGH * (1 - k * k);
        if (k >= 1) this.land(HYDRA.damage.slam, 54);
        return;
      case 'sink':
        this.lift = this.from.lift - (this.from.lift + 60) * k;
        if (k >= 1) this.enter('tunnel', 1700);
        return;
      case 'tunnel':
        this.tunnel(ms);
        return;
      case 'warn':
        drawMark(this.lair.marks, this.at.x, this.at.y, 50, k);
        if (k < 1) return;
        this.enter('erupt', 220);
        this.strikeAround(HYDRA.damage.burrow, 50);
        return;
      case 'erupt':
        this.lift = -40 + 110 * k;
        if (k >= 1) this.rest();
        return;
      case 'roar':
        if (k >= 0.6 && !this.hasHit) {
          this.hasHit = true;
          if (this.move === 'rocks') this.lair.rocks(5);
          else this.lair.ring(this.center);
        }
        if (k >= 1) this.rest(true);
        return;
      case 'line':
        this.showLine(k);
        if (k >= 1) this.enter('dash', 1600);
        return;
      case 'dash':
        this.dash(ms);
        return;
      case 'suck':
        this.suck(ms, k);
        return;
      case 'snap':
        if (k >= 1) this.gasp(2100);
        return;
      case 'open':
        this.lift += (6 - this.lift) * Math.min(1, ms / 120);
        if (k >= 1) this.enter('back', 460);
        return;
      case 'back':
        this.at.x = this.from.x + (this.hole.x - this.from.x) * k;
        this.at.y = this.from.y + (this.hole.y + 12 - this.from.y) * k;
        this.lift = this.from.lift + (HOVER - this.from.lift) * k;
        if (k >= 1) this.enter('idle', 420);
        return;
      default:
        return;
    }
  }

  /** O próximo golpe da sequência. */
  private next(): void {
    const move = this.queue.shift();
    if (!move) return;
    this.move = move;
    if (move === 'slam' || move === 'slam-late') {
      this.enter('aim', move === 'slam' ? 760 : 1240);
      playSound('warn');
    } else if (move === 'burrow') {
      this.enter('sink', 380);
      playSound('drill');
    } else if (move === 'rocks' || move === 'ring') {
      this.enter('roar', 900);
      playSound('gate');
    } else if (move === 'whirl') {
      this.enter('suck', 2300);
      playSound('wind');
    } else this.lineUp(move === 'lunge' ? 680 : 1120);
  }

  /** Emenda o próximo golpe, ou fica de guarda aberta. */
  private rest(isBrief = false): void {
    if (this.queue.length) this.next();
    else if (isBrief) this.enter('back', 460);
    else this.enter('open', 1900);
  }

  private stalk(ms: number): void {
    const { marks } = this.lair;
    const isLocked = this.timer < 230;
    const feet = this.heroFeet;
    if (!isLocked) this.aim = { ...keepInside(feet, inset(FLOOR, 24)) };
    const pull = Math.min(1, ms / 130);
    this.at.x += (this.aim.x - this.at.x) * pull;
    this.at.y += (this.aim.y - this.at.y) * pull;
    this.lift += (HIGH - this.lift) * pull;
    drawMark(marks, this.aim.x, this.aim.y, 54 * this.size, this.share);
    if (this.timer > 0) return;
    this.at = { ...this.aim };
    this.enter('slam', 130);
  }

  private land(damage: number, reach: number): void {
    this.lift = 0;
    if (this.lair.bait(this, this.at)) return;
    this.strikeAround(damage, reach * this.size);
    this.rest();
  }

  private strikeAround(damage: number, reach: number): void {
    const { scene, hero } = this.lair;
    playSound('stomp');
    scene.cameras.main.shake(260, 0.011);
    playSparks(scene, this.at, SPARKS[this.kind], 36, this.at.y + 40);
    const feet = this.heroFeet;
    if (Math.hypot(feet.x - this.at.x, (feet.y - this.at.y) / SQUASH) < reach)
      hero.hurt({ damage, critical: false, from: this.at, knockback: 260 });
  }

  private tunnel(ms: number): void {
    const feet = this.heroFeet;
    const [dx, dy] = [feet.x - this.at.x, feet.y - this.at.y];
    const far = Math.max(1, Math.hypot(dx, dy));
    const step = Math.min(far, (TUNNEL * ms) / 1000);
    this.at.x += (dx / far) * step;
    this.at.y += (dy / far) * step;
    playSparks(this.lair.scene, this.at, SPARKS.stone, 2, this.at.y);
    this.lair.marks
      .fillStyle(0x55707f, 0.8)
      .fillEllipse(this.at.x, this.at.y, 58 + Math.sin(this.time / 40) * 5, 26);
    if (this.timer > 0 && far > 12) return;
    this.enter('warn', 430);
    playSound('warn');
  }

  /** Some na água e aparece de um lado, já apontando. */
  private lineUp(ms: number): void {
    const feet = this.heroFeet;
    const side = feet.x > FLOOR.x ? -1 : 1;
    const flip = Math.random() < 0.3 ? -1 : 1;
    this.at = { x: FLOOR.x + side * flip * (FLOOR.rx + 24), y: feet.y };
    this.lift = -50;
    this.enter('line', ms);
    playSound('splash');
  }

  private showLine(k: number): void {
    const feet = this.heroFeet;
    if (k < 0.7) {
      const [dx, dy] = [feet.x - this.at.x, feet.y - this.at.y];
      const far = Math.max(1, Math.hypot(dx, dy));
      this.heading = { x: dx / far, y: dy / far };
    }
    const { marks, scene } = this.lair;
    const end = { x: this.at.x + this.heading.x * 760, y: this.at.y + this.heading.y * 760 };
    marks
      .lineStyle(k < 0.7 ? 34 : 46, k < 0.7 ? 0x7be8dc : 0xffffff, k < 0.7 ? 0.24 : 0.5)
      .lineBetween(this.at.x, this.at.y, end.x, end.y);
    playSparks(scene, this.at, SPARKS.water, 2, this.at.y);
  }

  private dash(ms: number): void {
    const step = (DASH * ms) / 1000;
    this.at.x += this.heading.x * step;
    this.at.y += this.heading.y * step;
    this.lift = 10;
    const { scene, hero, bait } = this.lair;
    playSparks(scene, this.at, SPARKS.water, 3, this.at.y);
    const feet = this.heroFeet;
    if (!this.hasHit && Math.hypot(feet.x - this.at.x, (feet.y - this.at.y) * 1.2) < 40) {
      this.hasHit = true;
      hero.hurt({
        damage: HYDRA.damage.lunge,
        critical: false,
        from: { x: this.at.x - this.heading.x * 30, y: this.at.y - this.heading.y * 30 },
        knockback: 280,
      });
    }
    if (bait(this, this.at)) return;
    const isOut = Math.hypot((this.at.x - FLOOR.x) / FLOOR.rx, (this.at.y - FLOOR.y) / FLOOR.ry);
    const isLeaving = (this.at.x - FLOOR.x) * this.heading.x > 0;
    if (!(isOut > 0.98 && isLeaving) && this.timer > 0) return;
    if (this.queue.length) this.next();
    else {
      this.at = { ...keepInside(this.at, inset(FLOOR, 54)) };
      this.gasp(2000);
    }
  }

  private suck(ms: number, k: number): void {
    const { scene, hero, drag, marks } = this.lair;
    const pull = Math.min(1, ms / 260);
    this.at.x += (FLOOR.x - this.at.x) * pull;
    this.at.y += (FLOOR.y - this.at.y) * pull;
    this.lift += (18 - this.lift) * pull;
    drag(this.at, ((38 + 44 * k) * ms) / 1000);
    marks.lineStyle(2, 0xc9fff2, 0.6);
    for (let i = 0; i < 4; i++) {
      const r = 200 * (1 - ((this.time / 900 + i / 4) % 1));
      marks.strokeEllipse(this.at.x, this.at.y, r * 2, r * 2 * SQUASH);
    }
    drawMark(marks, this.at.x, this.at.y, 64, k);
    if (k < 1) return;
    playSound('stomp');
    scene.cameras.main.shake(240, 0.01);
    playSparks(scene, this.at, SPARKS.water, 40, this.at.y + 40);
    const feet = this.heroFeet;
    if (Math.hypot(feet.x - this.at.x, (feet.y - this.at.y) / SQUASH) < 64)
      hero.hurt({ damage: HYDRA.damage.snap, critical: false, from: this.at, knockback: 320 });
    this.enter('snap', 220);
  }

  private get frame(): number {
    switch (this.state) {
      case 'aim':
      case 'warn':
        return FRAME.aim;
      case 'roar':
      case 'suck':
      case 'gulp':
      case 'erupt':
      case 'dash':
        return FRAME.roar;
      case 'slam':
      case 'snap':
        return FRAME.bite;
      case 'open':
        return FRAME.dizzy;
      case 'dead':
        return FRAME.dead;
      default:
        return FRAME.idle[Math.floor(this.time / 420) % 2] ?? 0;
    }
  }

  private draw(): void {
    const isShown = !['hidden', 'tunnel', 'warn', 'line', 'trapped'].includes(this.state);
    const { x, y } = this.at;
    // Saindo do buraco, só aparece o que já passou da borda.
    const rising = this.lift < 0 ? Math.max(0, 1 + this.lift / 60) : 1;
    this.sprite
      .setVisible(isShown)
      .setFrame(this.frame)
      .setPosition(Math.round(x), Math.round(y - Math.max(0, this.lift)))
      .setScale(this.size, this.size * Math.max(0.05, rising))
      .setAngle(this.state === 'open' ? Math.sin(this.time / 110) * 5 : 0)
      .setDepth(y + 14);
    const hasNeck = isShown && !['dash', 'dead'].includes(this.state);
    const head = { x, y: y - Math.max(0, this.lift) - 12 };
    const arch = Math.min(head.y, this.hole.y) - 34;
    this.neck.forEach((link, i) => {
      const t = i / LINKS;
      const s = 1 - t;
      const sway = Math.sin(this.time / 500 + i * 0.7) * 5 * t;
      link
        .setVisible(hasNeck)
        .setPosition(
          s * s * this.hole.x + 2 * s * t * ((this.hole.x + head.x) / 2) + t * t * head.x + sway,
          s * s * (this.hole.y + 14) + 2 * s * t * arch + t * t * head.y,
        )
        .setDepth(this.hole.y + 6 + (y - this.hole.y) * t * 0.98);
    });
  }
}

function inset({ x, y, rx, ry }: Ellipse, by: number): Ellipse {
  return { x, y, rx: rx - by, ry: ry - by * 0.7 };
}
