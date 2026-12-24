import type * as Phaser from 'phaser';
import { RELICARIO } from '@/content/vitralia';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks, SQUASH } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Shots } from '../combat/Shots';
import type { Target } from '../combat/target';
import { dreamMark } from '../dream/Nightmare';
import { seeThrough } from '../effects/motes';
import { GLASS_COLORS, vitraliaArt } from './art';

/** 0-1 parado, 2-3 andando, 4 bengala ao alto, 5 arremesso, 6 batida, 7 deslize, 8 caído, 9 ferido. */
const POSE = { idle: 0, breathe: 1, step: 2, other: 3, raise: 4, throw: 5, cane: 6, glide: 7 };
const FALLEN = 8;
const HURT = 9;

export type RelicaryMove = 'bell' | 'choir' | 'shards' | 'cane' | 'glide';
type State = 'walk' | RelicaryMove | 'gliding' | 'open' | 'fallen' | 'fleeing';

/** Combinações de golpes. A mesma nunca vem duas vezes seguidas. */
export const COMBOS: readonly (readonly RelicaryMove[])[] = [
  ['bell', 'shards'],
  ['cane', 'glide'],
  ['shards', 'cane'],
  ['glide', 'bell'],
  ['choir', 'cane'],
  ['choir', 'shards', 'glide'],
  ['shards', 'glide'],
];
/** Enquanto vigia as vitrines de areia, ele só ataca de longe. */
const FROM_AFAR: readonly (readonly RelicaryMove[])[] = [['shards'], ['bell'], ['bell', 'shards']];

export const nextCombo = (
  last: number,
  count: number,
  random: () => number = Math.random,
): number => {
  const pick = Math.floor(random() * (count - (last < 0 ? 0 : 1)));
  return last >= 0 && pick >= last ? pick + 1 : pick;
};

export interface RelicaryWorld {
  scene: Phaser.Scene;
  hero: Target;
  shots: Shots;
  marks: Phaser.GameObjects.Graphics;
  keep: (point: Point) => Point;
  /** O sino também racha o chão. */
  crack: (point: Point) => void;
  wound: (damage: number) => void;
}

const WINDUP = { bell: 1000, choir: 1150, shards: 750, cane: 850, glide: 850 } as const;
const BELL_RADIUS = 30;
/** O coro: sinos em roda, e por último um no meio. */
const CHOIR = { count: 6, reach: 66, radius: 26 };

/** O Relicário: educado, limpo, de luvas. Deixa o sino cair, atira cacos, bate a bengala e desliza. */
export class Relicario implements Target {
  readonly radius = 22;
  readonly at: { x: number; y: number };
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private state: State = 'walk';
  private timer = 1600;
  private whole = 1600;
  private time = 0;
  private queue: RelicaryMove[] = [];
  private last = -1;
  private aim: Point = { x: 0, y: 0 };
  private heading: Point = { x: 0, y: 1 };
  private ring: { x: number; y: number; time: number; hasHit: boolean } | undefined;
  private hasHit = false;
  private isGone = false;
  private flinch = 0;
  private choir: Point[] = [];
  /** `duel` anda e usa tudo; `guard` fica longe; `cornered` luta parado, sem defesa. */
  mode: 'duel' | 'guard' | 'cornered' = 'duel';
  haste = 1;

  constructor(
    private readonly world: RelicaryWorld,
    at: Point,
  ) {
    this.at = { ...at };
    this.shadow = world.scene.add.ellipse(at.x, at.y, 72, 22, 0x0d1d1d, 0.45).setDepth(3);
    this.sprite = world.scene.add.sprite(at.x, at.y, vitraliaArt('boss'), 0).setOrigin(0.5, 0.96);
    this.draw();
  }

  get center(): Point {
    return { x: this.at.x, y: this.at.y - 34 };
  }

  get alive(): boolean {
    return !this.isGone && this.state !== 'fleeing' && this.mode !== 'guard';
  }

  /** Quando o golpe entra inteiro. */
  get isExposed(): boolean {
    return this.mode === 'cornered' || this.state === 'open' || this.state === 'fallen';
  }

  get isStanding(): boolean {
    return !this.isGone && this.state !== 'fallen' && this.state !== 'fleeing';
  }

  hurt({ damage, critical }: Hit): void {
    if (!this.alive || !damage) return;
    const share = this.isExposed ? 1 : RELICARIO.guarded;
    const taken = Math.max(1, Math.round(damage * share));
    const { x, y } = this.center;
    const color = !this.isExposed ? '#9fc4bd' : critical ? '#ffd34d' : '#ffffff';
    floatText(this.world.scene, { x, y: y - 62 }, `${taken}`, color, critical && this.isExposed);
    playSparks(this.world.scene, { x, y }, GLASS_COLORS, this.isExposed ? 12 : 4, this.at.y + 2);
    flash(this.sprite);
    if (this.isExposed) this.flinch = 130;
    this.world.wound(taken);
  }

  /** O chão que ele mesmo vendeu como seguro cede embaixo dele. */
  fallIn(): void {
    if (!this.isStanding) return;
    this.queue = [];
    this.begin('fallen', RELICARIO.fallenMs);
    playSound('shatter');
    this.world.scene.cameras.main.shake(260, 0.008);
    playSparks(this.world.scene, this.at, GLASS_COLORS, 24, this.at.y + 30);
  }

  /** Para o golpe no meio, para uma virada. */
  calm(): void {
    this.state = 'walk';
    this.timer = this.whole = 1500;
    this.queue = [];
    this.last = -1;
    this.ring = undefined;
    this.world.marks.clear();
    this.sprite.setFrame(POSE.idle);
  }

  /** Desliza até outro lugar, sem que nada o alcance. */
  async flee(to: Point, ms: number): Promise<void> {
    this.calm();
    this.state = 'fleeing';
    this.sprite.setFrame(POSE.glide).setFlipX(to.x < this.at.x);
    playSound('glide');
    await new Promise<void>((resolve) => {
      this.world.scene.tweens.add({
        targets: this.at,
        x: to.x,
        y: to.y,
        duration: ms,
        onUpdate: () => this.draw(),
        onComplete: () => resolve(),
      });
    });
    this.calm();
  }

  /** Fecha as asas e volta ao tamanho de gente, para caber na vitrine. */
  fold(ms: number): void {
    this.world.scene.tweens.add({ targets: [this.sprite, this.shadow], scale: 0.4, duration: ms });
  }

  destroy(): void {
    this.isGone = true;
    this.sprite.destroy();
    this.shadow.destroy();
  }

  update(deltaMs: number): void {
    if (this.isGone || this.state === 'fleeing') return;
    this.time += deltaMs;
    this.flinch -= deltaMs;
    this.timer -= deltaMs * this.haste;
    this.drawRing(deltaMs);
    const share = 1 - Math.max(0, this.timer) / this.whole;
    if (this.state === 'walk') this.walk(deltaMs);
    else if (this.state === 'bell') this.windBell(share);
    else if (this.state === 'choir') this.windChoir(share);
    else if (this.state === 'shards') this.windShards(share);
    else if (this.state === 'cane') this.windCane(share);
    else if (this.state === 'glide') this.windGlide(share);
    else if (this.state === 'gliding') this.glide(deltaMs);
    else if (this.timer <= 0) this.next();
    else if (this.state === 'fallen') this.sprite.setFrame(FALLEN);
    else this.sprite.setFrame(POSE.breathe);
    if (this.flinch > 0 && this.state !== 'fallen') this.sprite.setFrame(HURT);
    this.draw();
  }

  private draw(): void {
    const x = Math.round(this.at.x);
    const y = Math.round(this.at.y);
    this.shadow.setPosition(x, y);
    this.sprite.setPosition(x, y).setDepth(y);
    if (!this.isGone) seeThrough(this.sprite, this.heroFoot, 46, 130);
  }

  private begin(state: State, ms: number): void {
    this.state = state;
    this.timer = this.whole = ms;
    this.hasHit = false;
  }

  private get heroFoot(): Point {
    const { x, y } = this.world.hero.center;
    return { x, y: y + 13 };
  }

  private walk(deltaMs: number): void {
    const foot = this.heroFoot;
    const dx = foot.x - this.at.x;
    const dy = foot.y - this.at.y;
    const distance = Math.hypot(dx, dy) || 1;
    if (this.mode === 'duel' && distance > 62) {
      const step = (RELICARIO.walk * this.haste * deltaMs) / 1000;
      this.move((dx / distance) * step, (dy / distance) * step);
      this.sprite.setFrame(Math.floor(this.time / 220) % 2 ? POSE.step : POSE.other);
    } else this.sprite.setFrame(Math.floor(this.time / 420) % 2 ? POSE.breathe : POSE.idle);
    this.sprite.setFlipX(dx < 0);
    if (this.timer <= 0) this.next();
  }

  private move(x: number, y: number): void {
    const next = this.world.keep({ x: this.at.x + x, y: this.at.y + y });
    this.at.x = next.x;
    this.at.y = next.y;
  }

  /** O próximo golpe da combinação, ou uma combinação nova depois de um respiro. */
  private next(): void {
    const move = this.queue.shift();
    if (move) {
      this.start(move);
      return;
    }
    const combos = this.mode === 'guard' ? FROM_AFAR : COMBOS;
    this.last = nextCombo(Math.min(this.last, combos.length - 1), combos.length);
    this.queue = [...(combos[this.last] ?? [])];
    // Preso no canto ou de guarda, ele não desliza nem anda tanto.
    if (this.mode === 'cornered')
      this.queue = this.queue.map((item) => (item === 'glide' ? 'shards' : item));
    this.begin('walk', this.mode === 'guard' ? 1500 : 900);
  }

  private start(move: RelicaryMove): void {
    const target = this.world.keep(this.heroFoot);
    this.begin(move, WINDUP[move]);
    this.aim = this.mode === 'duel' ? target : this.heroFoot;
    this.sprite.setFlipX(this.aim.x < this.at.x);
    const length = Math.hypot(this.aim.x - this.at.x, this.aim.y - this.at.y) || 1;
    this.heading = { x: (this.aim.x - this.at.x) / length, y: (this.aim.y - this.at.y) / length };
    if (move === 'choir')
      this.choir = Array.from({ length: CHOIR.count }, (_, i) => {
        const angle = (i / CHOIR.count) * Math.PI * 2;
        return {
          x: this.aim.x + Math.cos(angle) * CHOIR.reach,
          y: this.aim.y + Math.sin(angle) * CHOIR.reach * SQUASH,
        };
      });
    playSound(move === 'bell' || move === 'choir' ? 'bell' : move === 'shards' ? 'clink' : 'warn');
  }

  private strike(share: number, knockback: number, from: Point): void {
    this.world.hero.hurt({
      damage: Math.round(heroVitals.stats.maxHealth * share),
      critical: false,
      from,
      knockback,
    });
  }

  /** Um sino de vidro cai onde o herói estava. */
  private windBell(share: number): void {
    this.sprite.setFrame(POSE.raise);
    const { x, y } = this.aim;
    dreamMark(this.world.marks, this.aim, BELL_RADIUS, share);
    this.drawBell(this.aim, share);
    if (this.timer > 0) return;
    playSound('shatter');
    playSparks(this.world.scene, this.aim, GLASS_COLORS, 26, y + 30);
    this.world.scene.cameras.main.shake(200, 0.007);
    const foot = this.heroFoot;
    if (Math.hypot(foot.x - x, (foot.y - y) / SQUASH) < BELL_RADIUS)
      this.strike(RELICARIO.damage.bell, 100, this.aim);
    this.world.crack(this.aim);
    this.next();
  }

  /** O sino descendo: a boca larga, o corpo e o badalo. */
  private drawBell({ x, y }: Point, share: number): void {
    const top = y - 150 * (1 - share * share);
    this.world.marks
      .fillStyle(0x7cc6b8, 0.55)
      .fillTriangle(x - 18, top, x + 18, top, x, top - 46)
      .fillStyle(0xb4e3d8, 0.85)
      .fillRect(x - 11, top - 25, 22, 23)
      .fillEllipse(x, top - 25, 22, 20)
      .fillStyle(0xe3f6f0, 1)
      .fillRect(x - 8, top - 28, 3, 25)
      .fillEllipse(x, top, 38, 9)
      .fillStyle(0xd8839f, 1)
      .fillCircle(x, top + 4, 4);
  }

  /** Sinos em volta: o meio está salvo, mas só até o último cair. */
  private windChoir(share: number): void {
    this.sprite.setFrame(POSE.raise);
    for (const spot of this.choir) {
      dreamMark(this.world.marks, spot, CHOIR.radius, share);
      if (share > 0.45) this.drawBell(spot, (share - 0.45) / 0.55);
    }
    if (this.timer > 0) return;
    playSound('shatter');
    this.world.scene.cameras.main.shake(320, 0.011);
    const foot = this.heroFoot;
    for (const spot of this.choir) {
      playSparks(this.world.scene, spot, GLASS_COLORS, 12, spot.y + 30);
      if (this.hasHit || Math.hypot(foot.x - spot.x, (foot.y - spot.y) / SQUASH) >= CHOIR.radius)
        continue;
      this.hasHit = true;
      this.strike(RELICARIO.damage.bell, 100, spot);
    }
    this.choir = [];
    this.begin('bell', 760);
    playSound('bell');
  }

  /** Um leque de cacos. */
  private windShards(share: number): void {
    this.sprite.setFrame(share < 0.5 ? POSE.raise : POSE.throw);
    const { x, y } = this.center;
    const angle = Math.atan2(this.world.hero.center.y - y, this.world.hero.center.x - x);
    this.world.marks.lineStyle(1, 0xe3f6f0, 0.2 + share * 0.6);
    const spread = [-0.5, -0.25, 0, 0.25, 0.5];
    for (const turn of spread)
      this.world.marks.lineBetween(
        x,
        y,
        x + Math.cos(angle + turn) * 46,
        y + Math.sin(angle + turn) * 46,
      );
    if (this.timer > 0) return;
    this.sprite.setFrame(POSE.throw);
    playSound('shoot');
    for (const turn of spread)
      this.world.shots.fire(
        { look: 'agulha', speed: 140, range: 320, radius: 5 },
        { x, y },
        angle + turn,
        () => [this.world.hero],
        (_target, from) => this.strike(RELICARIO.damage.shard, 60, from),
        1,
      );
    this.next();
  }

  /** A bengala bate no chão e o som corre em anel: role por cima. */
  private windCane(share: number): void {
    this.sprite.setFrame(share < 0.75 ? POSE.raise : POSE.cane);
    dreamMark(this.world.marks, this.at, 36, share);
    if (this.timer > 0) return;
    this.sprite.setFrame(POSE.cane);
    playSound('stomp');
    this.world.scene.cameras.main.shake(180, 0.008);
    this.ring = { x: this.at.x, y: this.at.y, time: 0, hasHit: false };
    if (this.queue.length || this.mode === 'guard') this.next();
    else this.begin('open', RELICARIO.openMs);
  }

  private windGlide(share: number): void {
    this.sprite.setFrame(POSE.cane);
    const { x, y } = this.at;
    this.world.marks
      .lineStyle(56, 0xe3f6f0, 0.1 + share * 0.2)
      .lineBetween(x, y, x + this.heading.x * 190, y + this.heading.y * 190)
      .lineStyle(1 + share * 3, 0xe3f6f0, 0.9)
      .lineBetween(x, y, x + this.heading.x * 190, y + this.heading.y * 190);
    if (this.timer > 0) return;
    this.begin('gliding', 600);
    this.sprite.setFrame(POSE.glide);
    playSound('glide');
  }

  /** De meias no vidro: quem sai da frente o deixa passar direto e se arrumando. */
  private glide(deltaMs: number): void {
    const step = (320 * this.haste * deltaMs) / 1000;
    this.move(this.heading.x * step, this.heading.y * step);
    const foot = this.heroFoot;
    if (!this.hasHit && Math.hypot(foot.x - this.at.x, foot.y - this.at.y) < 28) {
      this.hasHit = true;
      this.strike(RELICARIO.damage.glide, 170, this.at);
    }
    if (this.timer > 0) return;
    if (this.hasHit) this.next();
    else {
      this.queue = [];
      this.begin('open', RELICARIO.openMs);
    }
  }

  private drawRing(deltaMs: number): void {
    const { ring } = this;
    if (!ring) return;
    ring.time += deltaMs;
    const reach = 20 + ring.time * 0.17;
    this.world.marks
      .lineStyle(7, 0x7cc6b8, 0.45)
      .strokeEllipse(ring.x, ring.y, reach * 2, reach * 2 * SQUASH)
      .lineStyle(2, 0xe3f6f0, 0.95)
      .strokeEllipse(ring.x, ring.y, reach * 2, reach * 2 * SQUASH);
    const foot = this.heroFoot;
    const gap = Math.hypot(foot.x - ring.x, (foot.y - ring.y) / SQUASH) - reach;
    if (!ring.hasHit && Math.abs(gap) < 9) {
      ring.hasHit = true;
      this.strike(RELICARIO.damage.cane, 120, ring);
    }
    if (ring.time > 1500) this.ring = undefined;
  }
}
