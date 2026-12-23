import type * as Phaser from 'phaser';
import { duel } from '@/content/dialogues/chapterThree';
import type { Npc } from '@/content/npcs/types';
import type { Hit } from '@/core/combat/types';
import { directionFromVector } from '@/core/movement/direction';
import { type Ellipse, keepInside, type Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSlash, playSparks, SQUASH } from '../combat/combatEffects';
import { heroClass } from '../combat/heroVitals';
import type { Shots } from '../combat/Shots';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import type { Hero } from '../entities/Hero';
import { Villager } from '../entities/Villager';
import type { HeroController } from '../systems/HeroController';

export const DUEL = {
  health: 2400,
  /** Quanto passa pela guarda dela, e quanto entra com a guarda quebrada. */
  guarded: 0.1,
  open: 1.6,
  openMs: 2200,
  /** Golpes na guarda até ela punir quem não para de apertar. */
  patience: 3,
  halfAt: 0.5,
  damage: { blow: 20, last: 32, lunge: 40, leap: 35, shot: 19 },
  xp: 260,
};
const LIGHT = 0x9fb4ff;
const SHINE = [0xffffff, LIGHT, 0x6ef3e0];
const ROLL_MS = 260;
const ROLL_SPEED = 300;
const REACH = 40;
const SKY = 150;

type State = 'circle' | 'combo' | 'charge' | 'lunge' | 'rise' | 'fall' | 'roll' | 'open' | 'done';

interface World {
  scene: Phaser.Scene;
  hero: Hero;
  target: HeroController;
  shots: Shots;
  floor: Ellipse;
  /** Tira vida dela. Verdadeiro no fim. */
  wound: (damage: number) => boolean;
  /** Quanto resta, de 0 a 1. */
  share: () => number;
  say: (text: string) => void;
  onEnd: () => void;
}

/**
 * Vésper joga como o jogador: a mesma classe, a rolada, o golpe pesado e o pulo. A guarda dela só
 * abre para quem escapa no último instante.
 */
export class Rival implements Target {
  readonly radius = 10;
  readonly body: Villager;
  private readonly job = heroClass();
  /** Quem luta de longe não tem corte próprio, então ela usa o das adagas. */
  private readonly slash = this.job.attack.kind === 'melee' ? this.job.id : 'assassino';
  private readonly marks: Phaser.GameObjects.Graphics;
  private readonly glow: Phaser.GameObjects.Image;
  private readonly ground: { x: number; y: number };
  private state: State = 'circle';
  private timer = 1300;
  private time = 0;
  private turn = 0;
  private left = 0;
  private side = 1;
  private aim = 0;
  private mark: Point = { x: 0, y: 0 };
  private hasHit = false;
  private clangs = 0;
  private clangIn = 0;
  private lift = 0;
  private hints = 0;
  private isSerious = false;

  constructor(
    private readonly world: World,
    npc: Npc,
    at: Point,
  ) {
    const { scene } = world;
    this.ground = { ...at };
    this.body = new Villager(scene, { ...npc, ...at });
    this.marks = scene.add.graphics().setDepth(2);
    this.glow = addGlow(scene, at.x, at.y, { radius: 34, alpha: 0.3, depth: at.y, color: LIGHT });
  }

  get center(): Point {
    return { x: this.ground.x, y: this.ground.y - 13 };
  }

  get feet(): Point {
    return { ...this.ground };
  }

  get alive(): boolean {
    return this.state !== 'done' && this.state !== 'roll' && this.lift < 12;
  }

  stop(): void {
    this.state = 'done';
    this.lift = 0;
    this.marks.clear();
    this.place(0);
  }

  update(deltaMs: number): void {
    if (this.state === 'done') return;
    this.timer -= deltaMs;
    this.clangIn = Math.max(0, this.clangIn - deltaMs);
    if (this.clangIn <= 0) this.clangs = 0;
    this.marks.clear();
    this.act(deltaMs);
    this.place(deltaMs);
  }

  hurt(hit: Hit): void {
    if (!this.alive) return;
    const { scene, wound, share, onEnd, say } = this.world;
    const isOpen = this.state === 'open';
    const damage = Math.max(1, Math.round(hit.damage * (isOpen ? DUEL.open : DUEL.guarded)));
    const { x, y } = this.center;
    const at = { x: x + (Math.random() - 0.5) * 18, y: y - 26 };
    floatText(scene, at, `${damage}`, isOpen ? '#ffd34d' : '#8fa0d8', isOpen && hit.critical);
    playSparks(scene, { x, y }, isOpen ? SHINE : [0xffffff, 0xb0b6cc], isOpen ? 16 : 7, y + 30);
    if (isOpen) flash(this.body, 0xffffff, 70);
    else playSound('critical');
    if (wound(damage)) {
      this.stop();
      onEnd();
      return;
    }
    if (!this.isSerious && share() < DUEL.halfAt) {
      this.isSerious = true;
      say(duel.half);
      this.enter('circle', 300);
      return;
    }
    if (isOpen || !['circle', 'combo'].includes(this.state)) return;
    this.clangs += 1;
    this.clangIn = 1600;
    if (this.clangs >= DUEL.patience) this.punish();
  }

  /** Quem só aperta botão descobre que ela também sabe rolar. */
  private punish(): void {
    this.clangs = 0;
    const text = duel.guard[Math.min(this.hints, duel.guard.length - 1)];
    if (text && this.hints < 4) this.world.say(text);
    this.hints += 1;
    const { hero } = this.world;
    this.aim = Math.atan2(hero.y - this.ground.y, hero.x - this.ground.x);
    this.enter('roll', ROLL_MS);
    playSound('roll');
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.timer = ms;
    this.hasHit = false;
  }

  private act(deltaMs: number): void {
    switch (this.state) {
      case 'circle':
        this.circle(deltaMs);
        if (this.timer <= 0) this.choose();
        break;
      case 'combo':
        this.combo(deltaMs);
        break;
      case 'charge':
        this.charge();
        break;
      case 'lunge':
        this.lunge(deltaMs);
        break;
      case 'rise':
        this.rise();
        break;
      case 'fall':
        this.fall();
        break;
      case 'roll':
        this.slide(this.aim, ROLL_SPEED, deltaMs);
        if (this.timer > 0) break;
        // Sai do outro lado já batendo.
        this.left = 1;
        this.enter('combo', 330);
        break;
      case 'open':
        if (this.timer <= 0) this.enter('circle', 700);
        break;
      case 'done':
        break;
    }
  }

  private choose(): void {
    const step = this.turn++ % (this.isSerious ? 4 : 3);
    this.side = Math.random() < 0.5 ? -1 : 1;
    if (step === 0) {
      this.left = 3;
      this.enter('combo', 420);
    } else if (step === 1) {
      this.enter('charge', this.isSerious ? 720 : 880);
      playSound('shimmer');
    } else if (step === 2) this.enter('rise', 640);
    else {
      this.left = 5;
      this.enter('combo', 340);
    }
  }

  /** Dá a volta, sempre fora do alcance, olhando. */
  private circle(deltaMs: number): void {
    const { hero } = this.world;
    const [dx, dy] = [hero.x - this.ground.x, hero.y - this.ground.y];
    const far = Math.max(1, Math.hypot(dx, dy));
    const want = this.job.attack.kind === 'shot' ? 112 : 72;
    const pull = far > want + 12 ? 1 : far < want - 12 ? -1 : 0;
    const step = ((this.isSerious ? 92 : 76) * deltaMs) / 1000 / far;
    this.move(
      this.ground.x + (dx * pull - dy * 0.8 * this.side) * step,
      this.ground.y + (dy * pull + dx * 0.8 * this.side) * step,
    );
    this.look(true);
  }

  /** A sequência da classe do jogador. O último golpe é o que dói. */
  private combo(deltaMs: number): void {
    const { hero, target, shots, scene } = this.world;
    const { attack } = this.job;
    const [dx, dy] = [hero.x - this.ground.x, hero.y - this.ground.y];
    const far = Math.hypot(dx, dy);
    if (this.timer > 90) this.aim = Math.atan2(target.center.y - this.center.y, dx);
    if (attack.kind === 'melee' && far > 26) this.slide(Math.atan2(dy, dx), 118, deltaMs);
    this.look(true);
    this.telegraph(Math.max(0, 1 - this.timer / 330));
    if (this.timer > 0) return;
    const isLast = this.left === 1;
    this.left -= 1;
    playSound(attack.kind === 'shot' ? 'shoot' : 'slash');
    if (attack.kind === 'shot')
      for (const spread of isLast ? [-0.24, 0, 0.24] : [0])
        shots.fire(
          { ...attack.shot, homing: false, speed: Math.max(170, attack.shot.speed * 0.9) },
          this.center,
          this.aim + spread,
          () => [target],
          (_who, from) => this.strike(isLast ? DUEL.damage.last : DUEL.damage.shot, from),
        );
    else {
      playSlash(scene, this.slash, this.center, this.aim, this.ground.y + 2, isLast, 1.25);
      if (Math.hypot(dx, dy / SQUASH) < REACH + (isLast ? 10 : 0))
        this.strike(isLast ? DUEL.damage.last : DUEL.damage.blow, this.center);
    }
    if (this.isBroken) return;
    if (this.left > 0) this.enter('combo', this.isSerious ? 300 : 370);
    else this.enter('circle', this.isSerious ? 620 : 950);
  }

  /** O golpe pesado: carrega, trava a mira e atravessa. */
  private charge(): void {
    const { hero } = this.world;
    const isLocked = this.timer < 240;
    if (!isLocked) this.aim = Math.atan2(hero.y - this.ground.y, hero.x - this.ground.x);
    this.look(false);
    const { x, y } = this.ground;
    this.marks
      .lineStyle(isLocked ? 18 : 12, isLocked ? 0xffffff : LIGHT, isLocked ? 0.5 : 0.22)
      .lineBetween(x, y - 2, x + Math.cos(this.aim) * 170, y - 2 + Math.sin(this.aim) * 170);
    this.telegraph(1);
    if (this.timer > 0) return;
    playSound('slash');
    this.enter('lunge', 330);
  }

  private lunge(deltaMs: number): void {
    const { hero, scene } = this.world;
    this.slide(this.aim, 520, deltaMs);
    playSparks(scene, this.center, SHINE, 2, this.ground.y);
    const far = Math.hypot(hero.x - this.ground.x, (hero.y - this.ground.y) / SQUASH);
    if (!this.hasHit && far < 24) {
      this.hasHit = true;
      playSlash(scene, this.slash, this.center, this.aim, this.ground.y + 2, true, 1.7);
      this.strike(DUEL.damage.lunge, this.center);
      if (this.isBroken) return;
    }
    if (this.timer <= 0) this.enter('circle', 1000);
  }

  private rise(): void {
    const { hero, floor } = this.world;
    const t = 1 - Math.max(0, this.timer) / 640;
    this.lift = Math.min(1, t * 1.7) * SKY;
    if (this.timer > 170) this.mark = keepInside({ x: hero.x, y: hero.y }, floor);
    this.drawMark(t);
    if (this.timer <= 0) {
      Object.assign(this.ground, this.mark);
      this.enter('fall', 110);
    }
  }

  private fall(): void {
    const { hero, scene } = this.world;
    this.lift = SKY * Math.max(0, this.timer / 110);
    this.drawMark(1);
    if (this.timer > 0) return;
    this.lift = 0;
    playSound('stomp');
    scene.cameras.main.shake(200, 0.009);
    playSparks(scene, this.ground, SHINE, 26, this.ground.y + 20);
    if (Math.hypot(hero.x - this.mark.x, (hero.y - this.mark.y) / SQUASH) < 34)
      this.strike(DUEL.damage.leap, this.ground);
    if (!this.isBroken) this.enter('circle', 850);
  }

  private get isBroken(): boolean {
    return this.state === 'open';
  }

  /** Acertou, errou, ou encontrou alguém que saiu no último instante. */
  private strike(damage: number, from: Point): void {
    const { target } = this.world;
    target.hurt({ damage, critical: false, from, knockback: 150 });
    if (target.hasRiposte && this.state !== 'done') this.breakGuard();
  }

  private breakGuard(): void {
    const { scene, say } = this.world;
    this.enter('open', DUEL.openMs);
    this.lift = 0;
    playSound('critical');
    scene.cameras.main.shake(260, 0.01);
    addPulse(scene, this.ground.x, this.ground.y - 14, { radius: 90, depth: 5000, color: LIGHT });
    playSparks(scene, this.center, SHINE, 40, this.ground.y + 40);
    floatText(
      scene,
      { x: this.ground.x, y: this.ground.y - 48 },
      'Guarda aberta!',
      '#ffe07a',
      true,
    );
    if (this.hints === 0) say(duel.broken);
    this.hints = Math.max(1, this.hints);
  }

  private telegraph(share: number): void {
    this.glow.setAlpha(0.3 + share * 0.6).setScale(1 + share * 0.5);
  }

  private drawMark(share: number): void {
    const { x, y } = this.mark;
    this.marks
      .fillStyle(0x1a1033, 0.3 + share * 0.3)
      .fillEllipse(x, y, 68, 68 * SQUASH)
      .lineStyle(2, LIGHT, 0.5 + share * 0.5)
      .strokeEllipse(x, y, 68, 68 * SQUASH);
  }

  private slide(angle: number, speed: number, deltaMs: number): void {
    const step = (speed * deltaMs) / 1000;
    this.move(this.ground.x + Math.cos(angle) * step, this.ground.y + Math.sin(angle) * step);
  }

  private move(x: number, y: number): void {
    Object.assign(this.ground, keepInside({ x, y }, this.world.floor));
  }

  private look(isMoving: boolean): void {
    const { hero } = this.world;
    const direction = directionFromVector(hero.x - this.ground.x, hero.y - this.ground.y) ?? 'down';
    if (isMoving) this.body.run(direction);
    else this.body.face(direction);
  }

  private place(deltaMs: number): void {
    this.time += deltaMs;
    const { x, y } = this.ground;
    const isOpen = this.state === 'open';
    this.body.settleAt({ x: Math.round(x), y: Math.round(y) });
    this.body.setY(Math.round(y - this.lift));
    this.body.setDepth(y).setAngle(isOpen ? Math.sin(this.time / 90) * 7 : 0);
    this.body.setAlpha(this.state === 'roll' ? 0.5 : 1);
    this.glow.setPosition(x, y - 14 - this.lift).setDepth(y - 1);
    if (!['combo', 'charge'].includes(this.state)) this.telegraph(isOpen ? 0 : 0.1);
  }

  destroy(): void {
    this.marks.destroy();
    this.glow.destroy();
    this.body.leave();
  }
}
