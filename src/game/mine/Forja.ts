import type * as Phaser from 'phaser';
import { FORGE_BOSS } from '@/content/forge';
import { FORGE } from '@/content/maps/mine';
import type { Hit, Shot } from '@/core/combat/types';
import { type Ellipse, keepInside, type Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks, SQUASH } from '../combat/combatEffects';
import type { Shots } from '../combat/Shots';
import type { Target } from '../combat/target';
import { drawMark, FIRE_COLORS, IRON_COLORS, mineArt, ROCK_COLORS } from './art';
import type { Fires } from './Fires';

const REACH: Ellipse = { ...FORGE.arena, rx: FORGE.arena.rx - 50, ry: FORGE.arena.ry - 24 };
const FRAME = {
  walk: 0,
  raise: 2,
  slam: 3,
  inhale: 4,
  blow: 5,
  drill: 6,
  open: 8,
  tired: 10,
  off: 11,
};
/** A folga entre o pé e a base do quadro. */
const FLOOR = 5;
const DASH_SPEED = 390;
/** Raspando na parede, a investida acaba mesmo assim. */
const DASH_LIMIT = 1500;
const LANE = 26;
const QUAKES = [54, 104, 156, 208];
const QUAKE_GAP = 130;
const QUAKE_RADIUS = 29;
const EMBER: Shot = { look: 'brasa', speed: 170, range: 330, radius: 7 };

type State = 'walk' | 'raise' | 'slam' | 'inhale' | 'blow' | 'aim' | 'dash' | 'open' | 'done';
const TIMES = { walk: 1150, raise: 760, slam: 720, inhale: 800, blow: 1150, aim: 900, open: 2800 };
const ATTACKS = ['raise', 'inhale', 'aim'] as const;

export interface ForgeFight {
  scene: Phaser.Scene;
  hero: Target;
  shots: Shots;
  fires: Fires;
  /** Tira vida do chefe e diz se acabou. */
  wound: (damage: number) => boolean;
  onEnd: () => void;
}

/** A Forja Viva: martela o chão, cospe brasas e investe com a broca até bater na parede. */
export class Forja implements Target {
  readonly radius = 36;
  isFurious = false;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private readonly marks: Phaser.GameObjects.Graphics;
  private readonly ground: { x: number; y: number };
  private state: State = 'walk';
  private timer = 900;
  private clock = 0;
  private turn = 0;
  private heading: Point = { x: 0, y: 1 };
  private fired = 0;
  private hasHit = false;

  constructor(
    private readonly fight: ForgeFight,
    at: Point,
  ) {
    const { scene } = fight;
    this.ground = { ...at };
    this.shadow = scene.add.ellipse(at.x, at.y, 96, 26, 0x171129, 0.5).setDepth(1);
    this.marks = scene.add.graphics().setDepth(2);
    this.sprite = scene.add.sprite(at.x, at.y, mineArt('forja'), 0).setOrigin(0.5, 1);
    this.place();
  }

  get center(): Point {
    return { x: this.ground.x, y: this.ground.y - 34 };
  }

  get feet(): Point {
    return this.ground;
  }

  get alive(): boolean {
    return this.state !== 'done';
  }

  update(deltaMs: number): void {
    const ms = deltaMs * (this.isFurious ? FORGE_BOSS.furySpeed : 1);
    this.clock += ms;
    this.timer -= ms;
    this.marks.clear();
    this.act(ms);
    this.place();
  }

  /** Durante conversas ela só fica tremendo no lugar. */
  settle(deltaMs: number): void {
    this.clock += deltaMs;
    this.marks.clear();
    this.place();
  }

  hurt({ damage, critical }: Hit): void {
    if (!this.alive || !damage) return;
    const isOpen = this.state === 'open';
    const total = Math.round(damage * (isOpen ? FORGE_BOSS.weakness : 1));
    const { x, y } = this.center;
    const { scene } = this.fight;
    floatText(
      scene,
      { x, y: y - 44 },
      `${total}`,
      isOpen ? '#6ef3e0' : critical ? '#ffd34d' : '#ffffff',
      critical || isOpen,
    );
    playSparks(scene, { x, y }, isOpen ? FIRE_COLORS : IRON_COLORS, 8, this.ground.y + 2);
    flash(this.sprite);
    if (this.fight.wound(total)) {
      this.finish();
      this.fight.onEnd();
    }
  }

  /** Vai perdendo a força, sem conseguir parar sozinha. */
  tire(): void {
    this.sprite.setFrame(FRAME.tired);
  }

  /** Recua até um canto, arrastando as esteiras. */
  retreat({ x, y }: Point, ms: number): Promise<void> {
    return new Promise((resolve) => {
      this.fight.scene.tweens.add({
        targets: this.ground,
        x,
        y,
        duration: ms,
        ease: 'Sine.easeInOut',
        onUpdate: () => this.place(),
        onComplete: () => resolve(),
      });
    });
  }

  sleep(): void {
    this.sprite.setFrame(FRAME.off);
    playSparks(
      this.fight.scene,
      { x: this.ground.x, y: this.ground.y - 116 },
      [0x7c86aa, 0x555d82],
      14,
      this.ground.y,
    );
  }

  private finish(): void {
    this.state = 'done';
    this.marks.clear();
  }

  private act(ms: number): void {
    switch (this.state) {
      case 'walk':
        this.walk(ms);
        break;
      case 'raise':
        this.drawQuakes(1 - this.timer / TIMES.raise);
        if (this.timer <= 0) this.enter('slam');
        break;
      case 'slam':
        this.quake();
        break;
      case 'inhale':
        this.sprite.setScale(1 + (1 - this.timer / TIMES.inhale) * 0.05);
        if (this.timer <= 0) this.enter('blow');
        break;
      case 'blow':
        this.blow();
        break;
      case 'aim':
        this.drawLane(1 - this.timer / TIMES.aim);
        if (this.timer <= 0) this.enter('dash');
        break;
      case 'dash':
        this.dash(ms);
        break;
      case 'open':
        if (this.timer <= 0) this.enter('walk');
        break;
    }
  }

  private enter(state: State): void {
    this.state = state;
    this.timer = state in TIMES ? TIMES[state as keyof typeof TIMES] : 0;
    this.fired = 0;
    this.hasHit = false;
    this.sprite.setScale(1);
    if (state === 'raise' || state === 'inhale' || state === 'aim') {
      this.face();
      playSound('warn');
    }
    if (state === 'dash') playSound('drill');
  }

  private face(): void {
    const { center } = this.fight.hero;
    const [dx, dy] = [center.x - this.ground.x, center.y + 13 - this.ground.y];
    const far = Math.max(1, Math.hypot(dx, dy));
    this.heading = { x: dx / far, y: dy / far };
  }

  private walk(ms: number): void {
    this.face();
    const { center } = this.fight.hero;
    if (Math.hypot(center.x - this.ground.x, center.y - this.ground.y) > 74) {
      const step = (FORGE_BOSS.speed * ms) / 1000;
      this.move(this.heading.x * step, this.heading.y * step);
    }
    if (this.timer > 0) return;
    this.enter(ATTACKS[this.turn % ATTACKS.length] ?? 'raise');
    this.turn += 1;
  }

  private quakeAt(i: number): Point {
    const far = QUAKES[i] ?? 0;
    return {
      x: this.ground.x + this.heading.x * far,
      y: this.ground.y + this.heading.y * far * SQUASH,
    };
  }

  private drawQuakes(share: number): void {
    QUAKES.forEach((_far, i) => {
      const { x, y } = this.quakeAt(i);
      drawMark(this.marks, x, y, QUAKE_RADIUS, share * 1.3 - i * 0.1);
    });
  }

  /** O chão estoura em fila, na direção em que ela olhou. */
  private quake(): void {
    const { scene, hero, fires } = this.fight;
    while (this.fired < QUAKES.length && TIMES.slam - this.timer >= this.fired * QUAKE_GAP) {
      const at = this.quakeAt(this.fired);
      if (!this.fired) playSound('stomp');
      scene.cameras.main.shake(140, 0.005);
      playSparks(scene, { x: at.x, y: at.y - 4 }, ROCK_COLORS, 18, at.y + 2);
      this.strike(at, QUAKE_RADIUS, FORGE_BOSS.damage.quake);
      if (this.isFurious && this.fired % 2)
        fires.toss(
          this.center,
          { x: hero.center.x, y: hero.center.y + 13 },
          FORGE_BOSS.damage.bomb,
          900,
        );
      this.fired += 1;
    }
    for (let i = this.fired; i < QUAKES.length; i++) {
      const { x, y } = this.quakeAt(i);
      drawMark(this.marks, x, y, QUAKE_RADIUS, 1);
    }
    if (this.timer <= 0) this.enter('walk');
  }

  private blow(): void {
    const volleys = this.isFurious ? 4 : 3;
    const gap = TIMES.blow / (volleys + 1);
    if (TIMES.blow - this.timer >= this.fired * gap && this.fired < volleys) {
      this.face();
      const { hero, shots } = this.fight;
      const aim = Math.atan2(this.heading.y, this.heading.x);
      const count = this.fired % 2 ? 6 : 5;
      const mouth = { x: this.ground.x, y: this.ground.y - 24 };
      for (let i = 0; i < count; i++)
        shots.fire(
          EMBER,
          mouth,
          aim + (i - (count - 1) / 2) * 0.3,
          () => [hero],
          (target, from) =>
            target.hurt({ damage: FORGE_BOSS.damage.ember, critical: false, from, knockback: 90 }),
        );
      playSound('shoot');
      this.fired += 1;
    }
    if (this.timer <= 0) this.enter('walk');
  }

  private drawLane(share: number): void {
    const { x, y } = this.ground;
    const [ex, ey] = [x + this.heading.x * 420, y + this.heading.y * 420];
    this.marks
      .lineStyle(LANE * 2, 0xff6a3a, 0.1 + share * 0.16)
      .lineBetween(x, y - 6, ex, ey - 6)
      .lineStyle(3, 0xffd05a, 0.9)
      .lineBetween(x, y - 6, x + (ex - x) * share, y - 6 + (ey - y) * share);
  }

  private dash(ms: number): void {
    const step = (DASH_SPEED * ms) / 1000;
    const before = { ...this.ground };
    this.move(this.heading.x * step, this.heading.y * step);
    playSparks(this.fight.scene, this.ground, ROCK_COLORS, 2, this.ground.y - 1);
    this.strike(this.ground, 44, FORGE_BOSS.damage.drill);
    const moved = Math.hypot(this.ground.x - before.x, this.ground.y - before.y);
    if (moved > step * 0.55 && this.timer > -DASH_LIMIT) return;
    // Bateu na parede: a barriga abre e o que ela tem dentro fica à mostra.
    this.fight.scene.cameras.main.shake(420, 0.01);
    playSound('critical');
    playSparks(this.fight.scene, this.center, IRON_COLORS, 30, this.ground.y + 2);
    this.enter('open');
  }

  private strike(at: Point, radius: number, damage: number): void {
    const { hero } = this.fight;
    if (this.hasHit || !hero.alive) return;
    const { x, y } = hero.center;
    if (Math.hypot(x - at.x, (y + 13 - at.y) / SQUASH) > radius) return;
    this.hasHit = true;
    hero.hurt({ damage, critical: false, from: { x: at.x, y: at.y - 12 }, knockback: 220 });
  }

  private move(x: number, y: number): void {
    Object.assign(this.ground, keepInside({ x: this.ground.x + x, y: this.ground.y + y }, REACH));
  }

  private place(): void {
    const x = Math.round(this.ground.x);
    const y = Math.round(this.ground.y);
    this.shadow.setPosition(x, y);
    this.sprite.setPosition(x, y + FLOOR).setDepth(y);
    if (this.state === 'done') return;
    const flicker = Math.floor(this.clock / 170) % 2;
    const base = {
      walk: FRAME.walk + flicker,
      raise: FRAME.raise,
      slam: FRAME.slam,
      inhale: FRAME.inhale,
      blow: FRAME.blow,
      aim: FRAME.drill + flicker,
      dash: FRAME.drill + flicker,
      open: FRAME.open + flicker,
    }[this.state];
    this.sprite.setFrame(base);
  }
}
