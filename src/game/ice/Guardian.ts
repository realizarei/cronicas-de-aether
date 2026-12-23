import type * as Phaser from 'phaser';
import { GUARDIAN } from '@/content/frost';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSlash, playSparks, SQUASH } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addPulse } from '../effects/light';
import { drawMark } from '../mine/art';
import { ICE_COLORS, iceArt } from './art';

const POSE = { idle: 0, breathe: 1, raise: 2, cut: 3, thrust: 4, kneel: 5 } as const;
const COLUMNS = 6;
const WALK = 58;
type Move = 'combo' | 'heavy' | 'thrust' | 'slam';
type State =
  'walk' | 'swing' | 'cut' | 'heavy' | 'line' | 'dash' | 'leap' | 'fall' | 'open' | 'kneel';
/** Os quatro golpes do treino do Ivo, na ordem em que se aprende. */
const DRILLS: readonly (readonly Move[])[] = [
  ['combo', 'heavy'],
  ['thrust', 'combo'],
  ['slam', 'heavy'],
  ['thrust', 'slam'],
  ['combo', 'thrust', 'heavy'],
  ['slam', 'thrust', 'combo'],
];

export interface GuardWorld {
  scene: Phaser.Scene;
  hero: Target;
  marks: Phaser.GameObjects.Graphics;
  keep: (point: Point) => Point;
  wound: (damage: number) => void;
}

/** O Último Guardião. Os golpes são os do prólogo, perfeitos. Só a resposta certa abre a guarda. */
export class Guardian implements Target {
  readonly radius = 26;
  readonly at: { x: number; y: number };
  /** Quanto o elmo já rachou, de 0 a 3. */
  cracks = 0;
  /** Sem vida, e ainda de pé: nada mais entra. */
  isSpent = false;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private state: State = 'walk';
  private timer = 1500;
  private whole = 1500;
  private time = 0;
  private queue: Move[] = [];
  private last = -1;
  private swings = 0;
  private heading: Point = { x: 0, y: 1 };
  private aim: Point = { x: 0, y: 0 };
  private lift = 0;
  private hasHit = false;
  /** O jogador apanhou nesta sequência. */
  private hasLanded = false;
  private ring: { x: number; y: number; time: number; hasHit: boolean } | undefined;

  constructor(
    private readonly world: GuardWorld,
    at: Point,
  ) {
    this.at = { ...at };
    this.shadow = world.scene.add.ellipse(at.x, at.y, 70, 22, 0x0c1228, 0.45).setDepth(1);
    this.sprite = world.scene.add.sprite(at.x, at.y, iceArt('guardian'), 0).setOrigin(0.5, 0.95);
    this.draw();
  }

  get center(): Point {
    return { x: this.at.x, y: this.at.y - 30 };
  }

  get alive(): boolean {
    return this.state !== 'kneel' && this.lift < 20;
  }

  hurt({ damage, critical }: Hit): void {
    if (!this.alive || !damage) return;
    const { scene, wound } = this.world;
    const { x, y } = this.center;
    const at = { x: x + (Math.random() - 0.5) * 34, y: y - 44 };
    playSparks(scene, { x, y }, ICE_COLORS, 8, this.at.y + 10);
    if (this.isSpent) {
      floatText(scene, at, '0', '#b4ecfa');
      return;
    }
    const isOpen = this.state === 'open';
    const dealt = Math.max(1, Math.round(damage * (isOpen ? GUARDIAN.exposed : GUARDIAN.guard)));
    floatText(scene, at, `${dealt}`, isOpen ? '#ffd34d' : '#b4ecfa', critical);
    flash(this.sprite, 0xffffff, 60);
    wound(dealt);
  }

  kneel(): void {
    this.enter('kneel', 0);
    this.lift = 0;
    this.ring = undefined;
    this.queue = [];
  }

  rise(): void {
    this.isSpent = true;
    this.enter('walk', 900);
  }

  hide(): void {
    this.sprite.setVisible(false);
    this.shadow.setVisible(false);
  }

  update(deltaMs: number, pace: number): void {
    this.time += deltaMs;
    this.timer -= deltaMs * pace;
    this.act(deltaMs * pace);
    this.spread(deltaMs);
    this.draw();
  }

  breathe(deltaMs: number): void {
    this.time += deltaMs;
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

  private get feet(): Point {
    const { x, y } = this.world.hero.center;
    return { x, y: y + 13 };
  }

  private face(): number {
    const { x, y } = this.feet;
    const [dx, dy] = [x - this.at.x, y - this.at.y];
    const far = Math.max(1, Math.hypot(dx, dy));
    this.heading = { x: dx / far, y: dy / far };
    return far;
  }

  private act(deltaMs: number): void {
    const { marks, scene, keep } = this.world;
    const seconds = deltaMs / 1000;
    switch (this.state) {
      case 'walk': {
        const far = this.face();
        if (far > 58) this.shift(WALK, seconds);
        if (this.timer <= 0) this.choose();
        return;
      }
      case 'swing': {
        // O terceiro corte demora mais. É nele que quem decorou o ritmo cai.
        if (this.k < 0.6) this.face();
        this.fan(74, 1.15, this.k);
        if (this.timer > 0) return;
        const isLast = this.swings <= 1;
        playSound('slash');
        const angle = Math.atan2(this.heading.y, this.heading.x);
        playSlash(scene, 'guerreiro', this.center, angle, this.at.y + 2, isLast, 1.9);
        this.shift(isLast ? 260 : 130, 0.1);
        this.sweep(82, 1.15, isLast ? GUARDIAN.damage.last : GUARDIAN.damage.slash);
        this.swings -= 1;
        this.enter('cut', 190);
        return;
      }
      case 'cut':
        if (this.timer > 0) return;
        if (this.swings > 0) this.enter('swing', this.swings === 1 ? 640 : 340);
        else this.next();
        return;
      case 'heavy':
        if (this.k < 0.8) {
          this.face();
          this.aim = {
            x: this.at.x + this.heading.x * 44,
            y: this.at.y + this.heading.y * 34,
          };
        }
        drawMark(marks, this.aim.x, this.aim.y, 78, this.k);
        if (this.timer > 0) return;
        playSound('stomp');
        playSound('critical');
        scene.cameras.main.shake(320, 0.014);
        playSparks(scene, this.aim, ICE_COLORS, 46, this.aim.y + 6);
        this.pound(this.aim, 78, GUARDIAN.damage.heavy);
        this.enter('cut', 420);
        return;
      case 'line': {
        const isLocked = this.k > 0.72;
        if (!isLocked) this.face();
        const { x, y } = this.at;
        marks
          .lineStyle(40, isLocked ? 0xffffff : 0x74c4ea, isLocked ? 0.45 : 0.24)
          .lineBetween(x, y, x + this.heading.x * 270, y + this.heading.y * 270);
        if (this.timer > 0) return;
        playSound('drill');
        this.enter('dash', 380);
        return;
      }
      case 'dash': {
        this.shift(700, seconds);
        const { x, y } = this.feet;
        if (!this.hasHit && Math.hypot(x - this.at.x, y - this.at.y) < 38)
          this.land(GUARDIAN.damage.thrust, 240);
        if (this.timer <= 0) this.next();
        return;
      }
      case 'leap':
        this.lift = Math.min(170, this.lift + deltaMs * 0.42);
        if (this.k < 0.7) this.aim = keep(this.feet);
        this.at.x += (this.aim.x - this.at.x) * Math.min(1, seconds * 7);
        this.at.y += (this.aim.y - this.at.y) * Math.min(1, seconds * 7);
        drawMark(marks, this.aim.x, this.aim.y, 54, this.k);
        if (this.timer <= 0) this.enter('fall', 130);
        return;
      case 'fall':
        this.lift = Math.max(0, 170 * (this.timer / this.whole));
        if (this.timer > 0) return;
        this.lift = 0;
        playSound('stomp');
        scene.cameras.main.shake(280, 0.013);
        playSparks(scene, this.at, ICE_COLORS, 40, this.at.y + 6);
        this.pound(this.at, 50, GUARDIAN.damage.slam);
        this.ring = { x: this.at.x, y: this.at.y, time: 0, hasHit: false };
        this.enter('cut', 620);
        return;
      case 'open':
        if (this.timer <= 0) this.enter('walk', 700);
        return;
      default:
    }
  }

  private choose(): void {
    let pick = Math.floor(Math.random() * DRILLS.length);
    if (pick === this.last) pick = (pick + 1) % DRILLS.length;
    this.last = pick;
    this.hasLanded = false;
    this.queue = [...(DRILLS[pick] ?? [])];
    this.next();
  }

  private next(): void {
    const move = this.queue.shift();
    if (!move) {
      this.rest();
      return;
    }
    playSound('warn');
    if (move === 'combo') {
      this.swings = 3;
      this.enter('swing', 520);
    } else if (move === 'heavy') this.enter('heavy', 1150);
    else if (move === 'thrust') this.enter('line', 780);
    else {
      this.lift = 1;
      this.enter('leap', 900);
    }
  }

  /** Respondeu a tudo certo: ele abre a guarda, como no treino. */
  private rest(): void {
    const { scene } = this.world;
    if (!this.hasLanded && !this.isSpent) {
      playSound('shimmer');
      floatText(scene, { x: this.at.x, y: this.at.y - 104 }, 'Boa postura!', '#ffe27a', true);
      addPulse(scene, this.at.x, this.at.y - 40, {
        radius: 70,
        depth: this.at.y + 20,
        color: 0xffe27a,
      });
      this.enter('open', GUARDIAN.openMs);
    } else this.enter('open', GUARDIAN.shortMs);
  }

  private shift(speed: number, seconds: number): void {
    const to = this.world.keep({
      x: this.at.x + this.heading.x * speed * seconds,
      y: this.at.y + this.heading.y * speed * seconds,
    });
    this.at.x = to.x;
    this.at.y = to.y;
  }

  private land(damage: number, knockback: number): void {
    this.hasHit = true;
    const before = this.world.hero;
    if (before.alive) before.hurt({ damage, critical: false, from: this.at, knockback });
  }

  /** O controle avisa quando um golpe entrou de verdade. */
  noteLanded(): void {
    this.hasLanded = true;
  }

  private fan(reach: number, half: number, share: number): void {
    const { marks } = this.world;
    const angle = Math.atan2(this.heading.y, this.heading.x);
    marks
      .fillStyle(0x74c4ea, 0.14 + share * 0.3)
      .slice(this.at.x, this.at.y - 8, reach, angle - half, angle + half)
      .fillPath();
  }

  private sweep(reach: number, half: number, damage: number): void {
    const { x, y } = this.feet;
    const [dx, dy] = [x - this.at.x, y - this.at.y];
    const off = Math.atan2(dy, dx) - Math.atan2(this.heading.y, this.heading.x);
    const turn = Math.abs(Math.atan2(Math.sin(off), Math.cos(off)));
    if (Math.hypot(dx, dy) < reach && turn < half) this.land(damage, 170);
  }

  private pound(at: Point, reach: number, damage: number): void {
    const { x, y } = this.feet;
    if (Math.hypot(x - at.x, (y - at.y) / SQUASH) < reach) this.land(damage, 260);
  }

  private spread(deltaMs: number): void {
    const { ring } = this;
    if (!ring) return;
    ring.time += deltaMs;
    const reach = 40 + ring.time * 0.27;
    this.world.marks
      .lineStyle(8, 0xb4ecfa, 0.35)
      .strokeEllipse(ring.x, ring.y, reach * 2, reach * 2 * SQUASH)
      .lineStyle(3, 0xffffff, 0.95)
      .strokeEllipse(ring.x, ring.y, reach * 2, reach * 2 * SQUASH);
    const { x, y } = this.feet;
    if (!ring.hasHit && Math.abs(Math.hypot(x - ring.x, (y - ring.y) / SQUASH) - reach) < 11) {
      ring.hasHit = true;
      this.world.hero.hurt({
        damage: GUARDIAN.damage.slash,
        critical: false,
        from: { x: ring.x, y: ring.y },
        knockback: 140,
      });
    }
    if (ring.time > 1100) this.ring = undefined;
  }

  private draw(): void {
    const pose = {
      walk: Math.floor(this.time / 420) % 2,
      swing: POSE.raise,
      cut: POSE.cut,
      heavy: POSE.raise,
      line: POSE.thrust,
      dash: POSE.thrust,
      leap: POSE.raise,
      fall: POSE.cut,
      open: POSE.kneel,
      kneel: POSE.kneel,
    }[this.state];
    const shake = this.state === 'heavy' && this.k > 0.8 ? Math.sin(this.time / 16) * 2 : 0;
    this.sprite
      .setFrame(this.cracks * COLUMNS + pose)
      .setPosition(Math.round(this.at.x + shake), Math.round(this.at.y - this.lift))
      .setDepth(this.at.y + (this.lift > 10 ? 200 : 0))
      .setFlipX(this.heading.x < -0.2);
    this.shadow.setPosition(this.at.x, this.at.y - 2).setScale(1 - this.lift / 340);
  }
}
