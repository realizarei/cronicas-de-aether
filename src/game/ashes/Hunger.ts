import type * as Phaser from 'phaser';
import type { Hit, SkillEffect } from '@/core/combat/types';
import { type Ellipse, keepInside, type Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { castEffect } from '../combat/castSkill';
import { flash, floatText, playSlash, playSparks, SQUASH } from '../combat/combatEffects';
import { favoriteSkills, type Habit } from '../combat/habits';
import { heroClass } from '../combat/heroVitals';
import type { Shots } from '../combat/Shots';
import type { Target } from '../combat/target';
import { addGlow, GOLD } from '../effects/light';
import type { Hero } from '../entities/Hero';
import { CHEST, STALKER } from '../forest/Stalker';

export const HUNGER = {
  health: 9000,
  /** Parte da vida em que ele começa a copiar, em que o guia grita, e de onde não passa. */
  mimicAt: 0.76,
  guideAt: 0.56,
  floor: 0.5,
  damage: { slam: 66, sweep: 48, rush: 56, blow: 30 },
  /** Quanto o jogador fica sem bater até ele perceber. */
  spareMs: 2600,
  /** Batendo sem parar, acaba do mesmo jeito. */
  limitMs: 13000,
};
const WALK = 20;
const FACE = 23;
const BREATHE = [28, 29, 30, 31];
const GRAB = [32, 33, 34, 35];
const PACE = 58;
const ROLL = { ms: 300, speed: 330, everyMs: 2400 };
const DARK = [0x08060d, 0x1f1a30, 0x4a4268];

type State =
  | 'walk'
  | 'aim'
  | 'slam'
  | 'sweepUp'
  | 'sweep'
  | 'rushUp'
  | 'rush'
  | 'roll'
  | 'castUp'
  | 'cast'
  | 'open'
  | 'still';
type Move = 'slam' | 'late' | 'sweep' | 'rush' | 'cast';
const COMBOS: readonly (readonly Move[])[] = [
  ['slam', 'slam'],
  ['sweep', 'late'],
  ['rush', 'sweep'],
  ['slam', 'slam', 'late'],
];
const MIMIC: readonly (readonly Move[])[] = [
  ['cast', 'slam'],
  ['rush', 'cast'],
  ['sweep', 'cast', 'late'],
];

interface World {
  scene: Phaser.Scene;
  hero: Hero;
  target: Target;
  shots: Shots;
  floor: Ellipse;
  share: () => number;
  wound: (damage: number) => void;
  /** Uma das luzes do peito sentiu o golpe. */
  onCry: () => void;
  /** Ele acabou de usar um golpe do jogador. */
  onMimic: () => void;
}

/** O Devorador, agora com sangue na barra. A cada golpe que leva, alguém grita lá dentro. */
export class Hunger implements Target {
  readonly radius = 32;
  readonly position: { x: number; y: number };
  /** Tempo desde o último golpe do jogador. */
  sinceHit = 0;
  private readonly body: Phaser.GameObjects.Image;
  private readonly marks: Phaser.GameObjects.Graphics;
  private readonly lights: Phaser.GameObjects.Image[];
  private state: State = 'walk';
  private timer = 1200;
  private whole = 1200;
  private time = 0;
  private queue: Move[] = [];
  private last = -1;
  private rollIn = 0;
  private skills = 0;
  private heading = { x: 0, y: 1 };
  private mark: Point = { x: 0, y: 0 };
  private hasHit = false;

  constructor(
    private readonly world: World,
    at: Point,
  ) {
    const { scene } = world;
    this.position = { ...at };
    this.marks = scene.add.graphics().setDepth(2);
    this.body = scene.add.image(at.x, at.y, STALKER.key, FACE).setOrigin(0.5, 1);
    this.lights = CHEST.map(() =>
      addGlow(scene, at.x, at.y, { radius: 10, alpha: 0.95, depth: at.y + 1, color: GOLD }),
    );
    this.place();
  }

  get center(): Point {
    return { x: this.position.x, y: this.position.y - 44 };
  }

  get alive(): boolean {
    return this.state !== 'still' && this.state !== 'roll';
  }

  hurt({ damage, critical }: Hit): void {
    if (!this.alive || !damage) return;
    const { scene, share, wound, onCry, onMimic } = this.world;
    this.sinceHit = 0;
    const canRoll = share() < HUNGER.mimicAt && this.rollIn <= 0 && this.state === 'walk';
    if (canRoll) {
      this.rollIn = ROLL.everyMs;
      const { hero } = this.world;
      const side = Math.random() < 0.5 ? 1 : -1;
      const angle = Math.atan2(hero.y - this.position.y, hero.x - this.position.x) + side * 1.7;
      this.heading = { x: Math.cos(angle), y: Math.sin(angle) };
      this.enter('roll', ROLL.ms);
      playSound('roll');
      onMimic();
      return;
    }
    const isOpen = this.state === 'open';
    const dealt = Math.max(1, Math.round(damage * (isOpen ? 1.2 : 0.7)));
    const { x, y } = this.center;
    const isStuck = share() <= HUNGER.floor + 0.001;
    floatText(
      scene,
      { x: x + (Math.random() - 0.5) * 30, y: y - 40 },
      isStuck ? '...' : `${dealt}`,
      isOpen ? '#ffd34d' : '#e6dcff',
      critical && isOpen,
    );
    playSparks(scene, { x, y: y - 50 }, [0xffe07a, ...DARK], 12, this.position.y + 2);
    flash(this.body, 0x6a5f8a, 60);
    for (const light of this.lights)
      scene.tweens.add({ targets: light, scale: 1.8, duration: 90, yoyo: true });
    wound(dealt);
    onCry();
  }

  halt(): void {
    this.enter('still', 0);
    this.marks.clear();
    this.body.setFrame(FACE);
  }

  update(deltaMs: number): void {
    if (this.state === 'still') return;
    this.time += deltaMs;
    this.timer -= deltaMs;
    this.rollIn -= deltaMs;
    this.sinceHit += deltaMs;
    this.marks.clear();
    this.act(deltaMs);
    const spot = keepInside(this.position, this.world.floor);
    this.position.x = spot.x;
    this.position.y = spot.y;
    this.place();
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
    const { hero, floor, scene } = this.world;
    switch (this.state) {
      case 'walk':
        this.walk(deltaMs);
        return;
      case 'aim':
        if (this.timer > 180) this.mark = keepInside({ x: hero.x, y: hero.y }, floor);
        this.shade(this.mark, 50, this.timer > 180 ? 0.5 : 0.88);
        this.body.setFrame(BREATHE[Math.floor(this.time / 120) % 4] ?? FACE);
        if (this.timer <= 0) this.enter('slam', 190);
        return;
      case 'slam':
        this.body.setFrame(GRAB[Math.min(3, Math.floor(this.k * 4))] ?? FACE);
        this.position.x += (this.mark.x - this.position.x) * this.k * 0.5;
        this.position.y += (this.mark.y - 8 - this.position.y) * this.k * 0.5;
        this.shade(this.mark, 50, 0.9);
        if (this.timer > 0) return;
        this.strike(this.mark, 50, HUNGER.damage.slam);
        this.next();
        return;
      case 'sweepUp':
        this.shade(this.position, 96, 0.24 + this.k * 0.4);
        this.body.setFrame(GRAB[0] ?? FACE).setAngle(-6 * this.k);
        if (this.timer > 0) return;
        this.enter('sweep', 240);
        playSound('slash');
        for (const turn of [0, 1.6, 3.1, 4.7])
          playSlash(scene, 'assassino', this.center, turn, this.position.y + 4, true, 2.4);
        this.strike(this.position, 96, HUNGER.damage.sweep);
        return;
      case 'sweep':
        this.body.setAngle(8 * (1 - this.k));
        if (this.timer <= 0) this.next();
        return;
      case 'rushUp':
        this.showLane();
        if (this.timer > 0) return;
        this.enter('rush', 420);
        playSound('wind');
        return;
      case 'rush':
        this.rush(deltaMs);
        return;
      case 'roll':
        this.position.x += (this.heading.x * ROLL.speed * deltaMs) / 1000;
        this.position.y += (this.heading.y * ROLL.speed * deltaMs) / 1000;
        this.body.setAlpha(0.45).setAngle(this.k * 360 * Math.sign(this.heading.x || 1));
        if (this.timer > 0) return;
        this.body.setAlpha(1).setAngle(0);
        // Ele também aprendeu a devolver.
        this.queue = ['sweep'];
        this.next();
        return;
      case 'castUp':
        this.gather();
        if (this.timer > 0) return;
        this.castStolen();
        this.enter('cast', 700);
        return;
      case 'cast':
        if (this.timer <= 0) this.next();
        return;
      case 'open':
        this.body.setFrame(BREATHE[Math.floor(this.time / 200) % 4] ?? FACE);
        if (this.timer <= 0) this.enter('walk', 900);
        return;
      default:
        return;
    }
  }

  private walk(deltaMs: number): void {
    const { hero, scene, share } = this.world;
    const [dx, dy] = [hero.x - this.position.x, hero.y - 10 - this.position.y];
    const far = Math.max(1, Math.hypot(dx, dy));
    if (far > 52) {
      this.position.x += (dx / far) * PACE * (deltaMs / 1000);
      this.position.y += (dy / far) * PACE * (deltaMs / 1000);
    }
    this.body.setFlipX(dx > 0).setFrame(Math.floor(this.time / 78) % WALK);
    if (Math.floor(this.time / 780) !== Math.floor((this.time - deltaMs) / 780)) {
      scene.cameras.main.shake(140, 0.004);
      playSound('sink');
    }
    if (this.timer > 0) return;
    const combos = share() < HUNGER.mimicAt ? [...COMBOS, ...MIMIC, ...MIMIC] : COMBOS;
    let pick = Math.floor(Math.random() * combos.length);
    if (pick === this.last) pick = (pick + 1) % combos.length;
    this.last = pick;
    this.queue = [...(combos[pick] ?? [])];
    this.next();
  }

  /** O próximo golpe, ou a brecha. */
  private next(): void {
    this.body.setAngle(0).setFlipX(false);
    const move = this.queue.shift();
    if (!move) {
      this.enter('open', 1700);
      return;
    }
    const { hero } = this.world;
    this.mark = { x: hero.x, y: hero.y };
    if (move === 'slam') this.enter('aim', 620);
    else if (move === 'late') this.enter('aim', 1080);
    else if (move === 'sweep') this.enter('sweepUp', 560);
    else if (move === 'rush') this.enter('rushUp', 640);
    else this.enter('castUp', 780);
    playSound('warn');
  }

  private strike(at: Point, reach: number, damage: number): void {
    const { scene, target } = this.world;
    playSound('stomp');
    scene.cameras.main.shake(260, 0.012);
    playSparks(scene, at, DARK, 32, at.y + 20);
    const { x, y } = target.center;
    if (Math.hypot(x - at.x, (y + 13 - at.y) / SQUASH) < reach)
      target.hurt({ damage, critical: false, from: at, knockback: 240 });
  }

  private showLane(): void {
    const { hero } = this.world;
    const [dx, dy] = [hero.x - this.position.x, hero.y - this.position.y];
    const far = Math.max(1, Math.hypot(dx, dy));
    if (this.k < 0.72) this.heading = { x: dx / far, y: dy / far };
    const { x, y } = this.position;
    this.marks
      .lineStyle(this.k < 0.72 ? 40 : 54, 0x08060d, 0.3 + this.k * 0.4)
      .lineBetween(x, y - 4, x + this.heading.x * 230, y - 4 + this.heading.y * 230);
    this.body.setFrame(GRAB[0] ?? FACE);
  }

  private rush(deltaMs: number): void {
    const step = (560 * deltaMs) / 1000;
    this.position.x += this.heading.x * step;
    this.position.y += this.heading.y * step;
    this.body.setFrame(GRAB[2] ?? FACE).setFlipX(this.heading.x > 0);
    const { target } = this.world;
    const { x, y } = target.center;
    if (!this.hasHit && Math.hypot(x - this.position.x, y + 13 - this.position.y) < 36) {
      this.hasHit = true;
      target.hurt({
        damage: HUNGER.damage.rush,
        critical: false,
        from: this.position,
        knockback: 280,
      });
    }
    if (this.timer <= 0) this.next();
  }

  /** A luz corre para dentro dele, na cor de quem ele copia. */
  private gather(): void {
    const { x, y } = this.center;
    this.body.setFrame(BREATHE[Math.floor(this.time / 80) % 4] ?? FACE);
    this.marks.lineStyle(3, 0xffe07a, 0.5 + this.k * 0.5);
    for (let i = 0; i < 3; i++) {
      const r = 90 * (1 - ((this.k * 2 + i / 3) % 1));
      this.marks.strokeEllipse(x, y + 40, r * 2, r * 2 * SQUASH);
    }
  }

  /** As habilidades do jogador, da que ele mais usa para a que menos usa. */
  private castStolen(): void {
    const { scene, shots, target, onMimic, hero } = this.world;
    const order = favoriteSkills();
    const habit: Habit = order[this.skills % order.length] ?? 'skill';
    this.skills += 1;
    const job = heroClass();
    const source = { skill: job.skill, star: job.starSkill, bond: job.starSkill, forge: job.skill }[
      habit
    ];
    playSound('skill');
    onMimic();
    const { x, y } = this.center;
    const angle = Math.atan2(target.center.y - y, target.center.x - x);
    const isAttack = (effect: SkillEffect) => effect.kind === 'burst' || effect.kind === 'volley';
    const effects = source.effects.filter(isAttack);
    for (const effect of effects.length ? effects : job.skill.effects.filter(isAttack))
      castEffect(effect, {
        scene,
        shots,
        feet: () => ({ ...this.position }),
        hand: { x, y },
        aim: { x: hero.x, y: hero.y },
        angle,
        targets: () => [target],
        strike: (who, from, { damage, knockback }) =>
          who.hurt({
            damage: Math.round(Math.min(60, 12 + HUNGER.damage.blow * damage)),
            critical: false,
            from,
            knockback: Math.min(200, knockback),
          }),
        heal: () => {},
      });
  }

  private shade({ x, y }: Point, reach: number, alpha: number): void {
    this.marks
      .fillStyle(0x08060d, alpha)
      .fillEllipse(x, y, reach * 2, reach * 2 * SQUASH)
      .lineStyle(2, 0xb0603a, alpha)
      .strokeEllipse(x, y, reach * 2, reach * 2 * SQUASH);
  }

  private place(): void {
    const { x, y } = this.position;
    this.body.setPosition(Math.round(x), Math.round(y)).setDepth(y);
    const side = this.body.flipX ? -1 : 1;
    this.lights.forEach((light, i) => {
      const [dx, dy] = CHEST[i] ?? [0, 0];
      light.setPosition(x + dx * side, y + dy).setDepth(y + 1);
    });
  }

  destroy(): void {
    for (const part of [this.body, this.marks, ...this.lights]) part.destroy();
  }
}
