import type * as Phaser from 'phaser';
import { SKYFALL } from '@/content/maps/altoraio';
import { TEMPEST } from '@/content/tempest';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { BOLT_COLORS, skyArt } from './art';

export const DRAGON_FRAME = { frameWidth: 152, frameHeight: 112 };
export const COIL_FRAME = { frameWidth: 48, frameHeight: 50 };
const FACE = { shut: 0, open: 1, volt: 2, dizzy: 3, calm: 4 } as const;
const COILS = 13;
const GAP = 21;
const { floor } = SKYFALL;

type State = 'circle' | 'aim' | 'dash' | 'spit' | 'wrap' | 'volt' | 'open' | 'held' | 'guest';
type Move = 'bite' | 'late' | 'spit' | 'wrap' | 'volt';
const COMBOS: readonly (readonly Move[])[] = [
  ['bite', 'bite'],
  ['volt', 'late'],
  ['wrap', 'bite'],
  ['spit', 'late', 'bite'],
  ['volt', 'spit'],
  ['bite', 'wrap'],
];

export interface DragonWorld {
  scene: Phaser.Scene;
  hero: Target;
  marks: Phaser.GameObjects.Graphics;
  wound: (damage: number) => void;
  /** Cospe destroços, vindos de baixo. */
  rocks: (count: number) => void;
  /** Raios em pé, nestas colunas. */
  columns: (xs: readonly number[]) => void;
}

/** Tempestade: uma cabeça e um corpo comprido que a segue, sem nunca pousar. */
export class Dragon implements Target {
  readonly radius = 34;
  readonly at: { x: number; y: number };
  private readonly head: Phaser.GameObjects.Sprite;
  private readonly body: (Phaser.GameObjects.Sprite | Phaser.GameObjects.Image)[] = [];
  private readonly spots: { x: number; y: number }[];
  private readonly glow: Phaser.GameObjects.Image;
  private angle = 0;
  private state: State = 'circle';
  private timer = 1800;
  private whole = 1800;
  private time = 0;
  private queue: Move[] = [];
  private last = -1;
  private heading: Point = { x: 1, y: 0 };
  private hasHit = false;
  private goal: Point | undefined;

  constructor(
    private readonly world: DragonWorld,
    at: Point,
  ) {
    const { scene } = world;
    this.at = { ...at };
    this.spots = Array.from({ length: COILS + 1 }, (_, i) => ({ x: at.x - i * GAP, y: at.y }));
    for (let i = 0; i <= COILS; i++) {
      const image =
        i === COILS
          ? scene.add.image(0, 0, skyArt('tail')).setOrigin(1, 0.5)
          : scene.add.sprite(0, 0, skyArt('coil'), i === 2 ? 1 : i % 2 ? 2 : 0);
      image.setScale(1.22 - i * 0.055);
      this.body.push(image);
    }
    this.head = scene.add.sprite(at.x, at.y, skyArt('dragon'), 0).setOrigin(0.42, 0.52);
    this.glow = addGlow(scene, at.x, at.y, {
      radius: 90,
      alpha: 0.4,
      depth: 1,
      color: 0x5aa8f0,
    });
    this.draw();
  }

  get center(): Point {
    return this.at;
  }

  get alive(): boolean {
    return this.state !== 'held' && this.state !== 'guest';
  }

  get isOpen(): boolean {
    return this.state === 'open';
  }

  hurt({ damage, critical }: Hit): void {
    if (!this.alive || !damage) return;
    const { scene, wound } = this.world;
    const dealt = Math.max(1, Math.round(damage * (this.isOpen ? TEMPEST.exposed : TEMPEST.guard)));
    const spot = { x: this.at.x + (Math.random() - 0.5) * 40, y: this.at.y - 28 };
    floatText(scene, spot, `${dealt}`, this.isOpen ? '#ffe27a' : '#c9e8ff', critical);
    playSparks(scene, this.at, BOLT_COLORS, 8, this.at.y + 60);
    flash(this.head, 0xffffff, 60);
    wound(dealt);
  }

  /** Alguém caiu em cima da cabeça dele, ou um raio achou o caminho. */
  stun(damage: number, text: string): void {
    const { scene, wound } = this.world;
    playSound('critical');
    scene.cameras.main.shake(320, 0.013);
    scene.cameras.main.flash(110, 232, 251, 255);
    floatText(scene, { x: this.at.x, y: this.at.y - 46 }, text, '#ffe27a', true);
    playSparks(scene, this.at, BOLT_COLORS, 44, this.at.y + 80);
    flash(this.head, 0xffffff, 160);
    wound(damage);
    this.queue = [];
    this.enter('open', TEMPEST.openMs);
  }

  /** Fica no lugar, de boca aberta, com o pedaço brilhando na garganta. */
  hold(at: Point): void {
    this.enter('held', 0);
    this.goal = at;
  }

  /** Chega perto, curioso. */
  visit(at: Point): void {
    this.enter('guest', 0);
    this.goal = at;
  }

  get hasArrived(): boolean {
    return !this.goal || Math.hypot(this.goal.x - this.at.x, this.goal.y - this.at.y) < 16;
  }

  update(deltaMs: number, pace: number): void {
    this.time += deltaMs;
    this.timer -= deltaMs * pace;
    this.act(deltaMs * pace);
    this.trail();
    this.draw();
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

  private act(deltaMs: number): void {
    const { hero, marks, rocks } = this.world;
    const seconds = deltaMs / 1000;
    switch (this.state) {
      case 'circle': {
        const t = this.time / 1000;
        const to = {
          x: floor.x + Math.cos(t * 0.95) * floor.rx * 0.86,
          y: floor.y - 26 + Math.sin(t * 1.45) * floor.ry * 0.72,
        };
        this.steer(to, 205, seconds);
        if (this.timer <= 0) this.choose();
        return;
      }
      case 'aim': {
        if (this.k < 0.72) {
          const [dx, dy] = [hero.center.x - this.at.x, hero.center.y - this.at.y];
          const far = Math.max(1, Math.hypot(dx, dy));
          this.heading = { x: dx / far, y: dy / far };
          this.angle = Math.atan2(dy, dx);
        }
        const { x, y } = this.at;
        const isLocked = this.k >= 0.72;
        marks
          .lineStyle(54, isLocked ? 0xffffff : 0x5aa8f0, isLocked ? 0.34 : 0.16 + this.k * 0.12)
          .lineBetween(x, y, x + this.heading.x * 620, y + this.heading.y * 620);
        // Recua antes do bote, como quem puxa o ar.
        this.at.x -= this.heading.x * 26 * seconds;
        this.at.y -= this.heading.y * 26 * seconds;
        if (this.timer > 0) return;
        this.enter('dash', 620);
        playSound('drill');
        return;
      }
      case 'dash':
        this.at.x += this.heading.x * 700 * seconds;
        this.at.y += this.heading.y * 700 * seconds;
        this.touch(40, TEMPEST.damage.bite, 300);
        this.scrape();
        if (this.timer <= 0) this.next();
        return;
      case 'spit':
        this.steer({ x: floor.x + Math.sin(this.time / 420) * 90, y: floor.y - 120 }, 190, seconds);
        if (this.k > 0.5 && !this.hasHit) {
          this.hasHit = true;
          playSound('gate');
          rocks(7);
        }
        if (this.timer <= 0) this.next();
        return;
      case 'volt':
        this.steer({ x: floor.x, y: floor.y - 128 }, 210, seconds);
        if (this.timer <= 0) this.next();
        return;
      case 'wrap': {
        // Fecha a roda em volta do herói. Dá para rolar por entre os gomos.
        const turn = this.time / 300;
        const reach = 138 - this.k * 80;
        const { x, y } = hero.center;
        this.steer(
          { x: x + Math.cos(turn) * reach, y: y + Math.sin(turn) * reach * 0.82 },
          520,
          seconds,
          14,
        );
        this.scrape();
        if (this.timer <= 0) this.next();
        return;
      }
      case 'open':
        this.steer({ x: floor.x, y: floor.y + 10 + Math.sin(this.time / 260) * 8 }, 60, seconds);
        if (this.timer <= 0) this.enter('circle', 1100);
        return;
      default:
        if (this.goal && !this.hasArrived) this.steer(this.goal, 240, seconds, 8);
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
      this.enter('circle', 2100);
      return;
    }
    playSound('warn');
    if (move === 'bite') this.enter('aim', 760);
    else if (move === 'late') this.enter('aim', 1240);
    else if (move === 'spit') this.enter('spit', 1300);
    else if (move === 'wrap') this.enter('wrap', 2500);
    else {
      this.enter('volt', 1500);
      const { x } = this.world.hero.center;
      this.world.columns([x, x - 120, x + 120, x - 240, x + 240]);
    }
  }

  /** Vira aos poucos, para o corpo sempre fazer curva. */
  private steer(to: Point, speed: number, seconds: number, turn = 4.6): void {
    const [dx, dy] = [to.x - this.at.x, to.y - this.at.y];
    const far = Math.hypot(dx, dy);
    const wanted = Math.atan2(dy, dx);
    const off = Math.atan2(Math.sin(wanted - this.angle), Math.cos(wanted - this.angle));
    this.angle += Math.max(-turn * seconds, Math.min(turn * seconds, off));
    const step = Math.min(far, speed * seconds);
    this.at.x += Math.cos(this.angle) * step;
    this.at.y += Math.sin(this.angle) * step;
  }

  private touch(reach: number, damage: number, knockback: number): void {
    const { hero } = this.world;
    const { x, y } = hero.center;
    if (this.hasHit || Math.hypot(x - this.at.x, y - this.at.y) > reach) return;
    this.hasHit = true;
    hero.hurt({ damage, critical: false, from: this.at, knockback });
  }

  /** O corpo também machuca, quando ele passa com vontade. */
  private scrape(): void {
    const { hero } = this.world;
    const { x, y } = hero.center;
    for (const spot of this.spots.slice(1, COILS - 2))
      if (Math.hypot(x - spot.x, y - spot.y) < 19) {
        hero.hurt({ damage: TEMPEST.damage.body, critical: false, from: spot, knockback: 200 });
        return;
      }
  }

  /** Cada gomo segue o da frente, à mesma distância. */
  private trail(): void {
    let front: Point = this.at;
    for (const spot of this.spots) {
      const [dx, dy] = [front.x - spot.x, front.y - spot.y];
      const far = Math.max(0.01, Math.hypot(dx, dy));
      if (far > GAP) {
        spot.x = front.x - (dx / far) * GAP;
        spot.y = front.y - (dy / far) * GAP;
      }
      // Tudo ali está caindo: o corpo sobe um pouco, como fita no vento.
      spot.y -= 0.35;
      front = spot;
    }
  }

  private draw(): void {
    const { at, angle, state } = this;
    const isLeft = Math.cos(angle) < 0;
    const face =
      state === 'open'
        ? FACE.dizzy
        : state === 'guest'
          ? FACE.calm
          : state === 'volt'
            ? FACE.volt
            : state === 'aim' || state === 'dash' || state === 'spit' || state === 'held'
              ? FACE.open
              : FACE.shut;
    const shake = state === 'aim' && this.k > 0.72 ? Math.sin(this.time / 18) * 2 : 0;
    this.head
      .setFrame(face)
      .setPosition(Math.round(at.x + shake), Math.round(at.y))
      .setFlipY(isLeft)
      .setRotation(angle)
      .setDepth(at.y + 30);
    this.glow
      .setPosition(at.x, at.y)
      .setAlpha(state === 'volt' ? 0.9 : 0.3 + Math.sin(this.time / 200) * 0.08);
    let front: Point = at;
    for (const [i, image] of this.body.entries()) {
      const spot = this.spots[i];
      if (!spot) continue;
      const turn = Math.atan2(front.y - spot.y, front.x - spot.x);
      image
        .setPosition(Math.round(spot.x), Math.round(spot.y))
        .setRotation(turn)
        .setFlipY(Math.cos(turn) < 0)
        .setDepth(spot.y + 10 - i * 0.1);
      front = spot;
    }
  }
}
