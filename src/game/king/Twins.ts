import type * as Phaser from 'phaser';
import { KING, KING_FRAME } from '@/content/king';
import { THRONE } from '@/content/maps/throne';
import type { Hit, Shot } from '@/core/combat/types';
import { type Ellipse, keepInside, type Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { flash, floatText, playSparks, SQUASH } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { type Act, type Fight, GOO_COLORS, KING_ART, showDamage } from './fight';

const HEALTH = KING.burstAt / 2;
/** Tempo para derrubar o segundo antes de o primeiro se levantar. */
const REVIVE_MS = 7500;
const REVIVED = 0.45;
const AIM_MS = 720;
const AIR_MS = 480;
const REST_MS = 1150;
const LEAP = 96;
const CRUSH = 36;
const GLOB: Shot = { look: 'gosma', speed: 104, range: 260, radius: 6 };
const REACH: Ellipse = {
  ...THRONE.arena,
  rx: THRONE.arena.rx - 34,
  ry: THRONE.arena.ry - 30,
};

type State = 'rest' | 'aim' | 'leap' | 'down';

/** Metade do Rei. Uma pula, a outra cospe, e as duas trocam de papel. */
class Half implements Target {
  readonly radius = 26;
  health = HEALTH;
  private state: State = 'rest';
  private timer: number;
  private lift = 0;
  private from: Point;
  private to: Point;
  private readonly ground: { x: number; y: number };
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private readonly mark: Phaser.GameObjects.Graphics;

  constructor(
    private readonly fight: Fight,
    at: Point,
    private turn: number,
    private readonly onHurt: () => void,
  ) {
    const { scene } = fight;
    this.ground = { ...at };
    this.from = at;
    this.to = at;
    this.timer = 900 + turn * 700;
    this.shadow = scene.add.ellipse(at.x, at.y, 72, 22, 0x07060e, 0.5).setDepth(1);
    this.mark = scene.add.graphics().setDepth(2);
    this.sprite = scene.add
      .sprite(at.x, at.y, KING_ART.twin)
      .setOrigin(0.5, 1 - KING_FRAME.floor / KING_FRAME.height)
      .setFlipX(turn === 1);
  }

  get center(): Point {
    return { x: this.ground.x, y: this.ground.y - 24 };
  }

  get alive(): boolean {
    return !this.isDown;
  }

  get isDown(): boolean {
    return this.state === 'down';
  }

  hurt(hit: Hit): void {
    if (this.isDown) return;
    const { x, y } = this.center;
    this.health = Math.max(0, this.health - hit.damage);
    showDamage(this.fight, hit, x, y - 24, this.ground.y + 2);
    flash(this.sprite, 0xffffff, 60);
    if (!this.health) this.fall();
    this.onHurt();
  }

  update(deltaMs: number): void {
    this.timer -= deltaMs;
    if (this.state === 'down') this.recover();
    else if (this.state === 'rest' && this.timer <= 0) this.act();
    else if (this.state === 'aim' && this.timer <= 0) {
      this.state = 'leap';
      this.timer = AIR_MS;
    } else if (this.state === 'leap') this.leap();
    this.draw();
  }

  private act(): void {
    const { hero, shots, target } = this.fight;
    this.turn += 1;
    if (this.turn % 2) {
      const from = { x: this.ground.x, y: this.ground.y - 18 };
      const aim = Math.atan2(target.center.y - from.y, target.center.x - from.x);
      for (let i = -1; i <= 1; i++)
        shots.fire(
          GLOB,
          from,
          aim + i * 0.3,
          () => [target],
          (hero, origin) =>
            hero.hurt({ damage: KING.damage.glob, critical: false, from: origin, knockback: 90 }),
        );
      this.timer = REST_MS;
      return;
    }
    const [dx, dy] = [hero.x - this.ground.x, hero.y - this.ground.y];
    const share = Math.min(1, LEAP / Math.max(1, Math.hypot(dx, dy)));
    this.from = { ...this.ground };
    this.to = keepInside({ x: this.ground.x + dx * share, y: this.ground.y + dy * share }, REACH);
    this.state = 'aim';
    this.timer = AIM_MS;
    playSound('warn');
  }

  private leap(): void {
    const t = Math.min(1, 1 - Math.max(0, this.timer) / AIR_MS);
    this.lift = Math.sin(t * Math.PI) * 42;
    this.ground.x = this.from.x + (this.to.x - this.from.x) * t;
    this.ground.y = this.from.y + (this.to.y - this.from.y) * t;
    if (this.timer > 0) return;
    this.lift = 0;
    this.state = 'rest';
    this.timer = REST_MS;
    const { hero, target, scene } = this.fight;
    const { x, y } = this.ground;
    playSound('stomp');
    scene.cameras.main.shake(140, 0.005);
    playSparks(scene, { x, y }, GOO_COLORS, 14, y + 4);
    if (Math.hypot(hero.x - x, (hero.y - y) / SQUASH) < CRUSH)
      target.hurt({
        damage: Math.round(KING.damage.crush * 0.8),
        critical: false,
        from: { x, y },
        knockback: 200,
      });
  }

  private fall(): void {
    this.state = 'down';
    this.timer = REVIVE_MS;
    this.lift = 0;
    playSound('sink');
    playSparks(this.fight.scene, this.ground, GOO_COLORS, 34, this.ground.y + 4);
  }

  private recover(): void {
    if (this.timer > 0) return;
    this.health = Math.round(HEALTH * REVIVED);
    this.state = 'rest';
    this.timer = 500;
    playSound('heal');
    const { x, y } = this.ground;
    floatText(this.fight.scene, { x, y: y - 50 }, 'De pé!', '#b8e85a', true);
    this.onHurt();
  }

  private draw(): void {
    const { x, y } = this.ground;
    const [px, py] = [Math.round(x), Math.round(y)];
    const beat = Math.floor(this.fight.scene.time.now / 190) % 4;
    const looks: Record<State, number> = { rest: beat, aim: 5, leap: 6, down: 8 };
    this.sprite
      .setPosition(px, py - Math.round(this.lift))
      .setDepth(y)
      .setFrame(looks[this.state])
      .setScale(1, this.isDown ? 0.5 : 1);
    this.sprite.setAlpha(this.isDown ? 0.75 : 1);
    this.shadow.setPosition(px, py).setScale(1 - this.lift / 120);
    this.mark.clear();
    if (this.state === 'aim' || this.state === 'leap') {
      const left = (this.state === 'aim' ? this.timer + AIR_MS : this.timer) / (AIM_MS + AIR_MS);
      const size = CRUSH * 2;
      const closing = size * (1 + Math.max(0, left) * 0.9);
      this.mark
        .fillStyle(0xff6a5a, 0.3)
        .fillEllipse(this.to.x, this.to.y, size, size * SQUASH)
        .lineStyle(2, 0xff6a5a, 0.95)
        .strokeEllipse(this.to.x, this.to.y, size, size * SQUASH)
        .lineStyle(1, 0xff6a5a, 0.7)
        .strokeEllipse(this.to.x, this.to.y, closing, closing * SQUASH);
    }
    // Um arco que se completa até ele se levantar.
    if (this.isDown) {
      const share = 1 - Math.max(0, this.timer) / REVIVE_MS;
      this.mark
        .lineStyle(3, 0x2a1c28, 0.9)
        .strokeCircle(px, py - 26, 15)
        .lineStyle(3, 0xb8e85a, 1)
        .beginPath()
        .arc(px, py - 26, 15, -Math.PI / 2, -Math.PI / 2 + share * Math.PI * 2)
        .strokePath();
    }
  }

  destroy(): void {
    for (const part of [this.sprite, this.shadow, this.mark]) part.destroy();
  }
}

/** Terceiro ato: o Rei em dois. Um levanta o outro se os dois não caírem quase juntos. */
export class Twins implements Act {
  private readonly halves: readonly Half[];
  private isOver = false;

  constructor(
    fight: Fight,
    center: Point,
    private readonly onEnd: (at: Point) => void,
  ) {
    this.halves = [-1, 1].map(
      (side, i) =>
        new Half(fight, { x: center.x + side * 88, y: center.y + 6 }, i, () => this.count()),
    );
    this.count();
  }

  targets(): readonly Target[] {
    return this.isOver ? [] : this.halves;
  }

  update(deltaMs: number): void {
    if (this.isOver) return;
    for (const half of this.halves) half.update(deltaMs);
  }

  private count(): void {
    if (this.isOver || !this.halves) return;
    const left = this.halves.reduce((sum, half) => sum + half.health, 0);
    bossStore.setState({ health: Math.max(1, left) });
    if (!this.halves.every((half) => half.isDown)) return;
    this.isOver = true;
    const [last] = this.halves;
    this.onEnd({ x: last?.center.x ?? 0, y: (last?.center.y ?? 0) + 24 });
  }

  destroy(): void {
    for (const half of this.halves) half.destroy();
  }
}
