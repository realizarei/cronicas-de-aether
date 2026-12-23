import type * as Phaser from 'phaser';
import { daraStrung } from '@/content/dialogues/chapterTwo';
import type { Npc } from '@/content/npcs/types';
import { PUPPETEER } from '@/content/puppeteer';
import type { Hit } from '@/core/combat/types';
import { keepInside, type Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks, SQUASH } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { Villager } from '../entities/Villager';
import type { Master } from './Master';
import { NeedleRain } from './NeedleRain';
import type { Scissors } from './Scissors';
import { drawThread, type Show, type ShowAct, STAGE, THREAD } from './show';

const CORDS = 4;
const AIM_MS = 820;
const LOCK_MS = 260;
const DASH_MS = 520;
const DASH_SPEED = 350;
const LEAP_AIM_MS = 900;
const LEAP_REACH = 32;
const SKY = 210;

type State = 'stalk' | 'aim' | 'dash' | 'tired' | 'leap' | 'dangle' | 'over';

/** Segundo ato: a Dara, viva, mexida pelos fios. Bater nela dói nela. */
export class StrungDara implements ShowAct, Target {
  readonly radius = 12;
  readonly body: Villager;
  private readonly threads: Phaser.GameObjects.Graphics;
  private readonly marks: Phaser.GameObjects.Graphics;
  private readonly rain: NeedleRain;
  private readonly ground: { x: number; y: number };
  private state: State = 'stalk';
  private timer = 1300;
  private time = 0;
  private turn = 0;
  private cords = CORDS;
  private aim = 0;
  private lift = 0;
  private mark: Point = { x: 0, y: 0 };
  private hasHit = false;
  private complaints = 0;

  constructor(
    private readonly show: Show,
    private readonly master: Master,
    private readonly scissors: Scissors,
    dara: Npc,
    at: Point,
    private readonly events: {
      onPain: (text: string) => void;
      onCut: (left: number) => void;
      onFree: () => void;
    },
  ) {
    const { scene } = show;
    this.ground = { ...at };
    this.body = new Villager(scene, { ...dara, ...at });
    this.threads = scene.add.graphics();
    this.marks = scene.add.graphics().setDepth(2);
    this.rain = new NeedleRain(show);
  }

  get center(): Point {
    return { x: this.ground.x, y: this.ground.y - 14 };
  }

  get alive(): boolean {
    return this.state !== 'over' && this.lift < 20;
  }

  targets(): readonly Target[] {
    return [this];
  }

  update(deltaMs: number): void {
    this.timer -= deltaMs;
    this.marks.clear();
    this.act(deltaMs);
    this.rain.update(deltaMs);
    this.place(deltaMs);
  }

  settle(deltaMs: number): void {
    this.place(deltaMs);
  }

  /** O golpe acerta uma pessoa. Ela não cai, mas lembra. */
  hurt({ damage, critical }: Hit): void {
    if (!this.alive) return;
    const { x, y } = this.center;
    floatText(this.show.scene, { x, y: y - 26 }, `${damage}`, '#ff8a7a', critical);
    flash(this.body, 0xff5a5a, 90);
    playSound('hurt');
    this.show.wound(damage, Math.round(PUPPETEER.daraHealth * 0.08));
    const line = daraStrung.hurt[Math.floor(this.complaints / 3) % daraStrung.hurt.length];
    if (this.complaints % 3 === 0 && line) this.events.onPain(line);
    this.complaints += 1;
  }

  private act(deltaMs: number): void {
    switch (this.state) {
      case 'stalk':
        this.stalk(deltaMs);
        if (this.timer <= 0) this.choose();
        break;
      case 'aim':
        this.takeAim();
        break;
      case 'dash':
        this.dash(deltaMs);
        break;
      case 'leap':
        this.leap(deltaMs);
        break;
      case 'tired':
      case 'dangle':
        if (this.timer <= 0) this.enter('stalk', this.cords > 2 ? 900 : 550);
        break;
      case 'over':
        break;
    }
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.timer = ms;
  }

  /** Duas investidas e um salto. A cada fio a menos, menos espera. */
  private choose(): void {
    const step = this.turn++ % 3;
    if (step === 2) {
      this.enter('leap', LEAP_AIM_MS);
      return;
    }
    if (step === 1 && this.cords < CORDS) this.rain.pour(4);
    this.enter('aim', AIM_MS);
  }

  private stalk(deltaMs: number): void {
    const { hero } = this.show;
    const [dx, dy] = [hero.x - this.ground.x, hero.y - this.ground.y];
    const long = Math.max(1, Math.hypot(dx, dy));
    // Fica a uma distância de investida, dando a volta aos trancos.
    const pull = long > 120 ? 1 : long < 84 ? -1 : 0;
    const jerk = 0.5 + Math.max(0, Math.sin(this.time / 130)) * 1.3;
    const step = (58 * jerk * deltaMs) / 1000 / long;
    this.move(
      this.ground.x + (dx * pull - dy * 0.7) * step,
      this.ground.y + (dy * pull + dx * 0.7) * step,
    );
    this.body.lookAt(hero);
  }

  private takeAim(): void {
    const { hero } = this.show;
    const isLocked = this.timer <= LOCK_MS;
    if (!isLocked) this.aim = Math.atan2(hero.y - this.ground.y, hero.x - this.ground.x);
    const long = (DASH_SPEED * DASH_MS) / 1000;
    const { x, y } = this.ground;
    const tip = { x: x + Math.cos(this.aim) * long, y: y + Math.sin(this.aim) * long };
    this.marks
      .lineStyle(isLocked ? 22 : 16, isLocked ? 0xff6a5a : THREAD, isLocked ? 0.42 : 0.2)
      .lineBetween(x, y - 2, tip.x, tip.y - 2)
      .lineStyle(1, 0xffffff, isLocked ? 0.9 : 0.4)
      .lineBetween(x, y - 2, tip.x, tip.y - 2);
    this.body.lookAt(hero);
    if (this.timer > 0) return;
    playSound('slash');
    this.hasHit = false;
    this.enter('dash', DASH_MS);
  }

  private dash(deltaMs: number): void {
    const { hero, target, scene } = this.show;
    const step = (DASH_SPEED * deltaMs) / 1000;
    this.move(this.ground.x + Math.cos(this.aim) * step, this.ground.y + Math.sin(this.aim) * step);
    if (Math.floor(this.time / 40) % 2)
      playSparks(scene, { x: this.ground.x, y: this.ground.y - 4 }, [THREAD, 0xffffff], 2, 3);
    // Passou pela tesoura: um fio a menos.
    if (this.scissors.snapAt(this.ground)) {
      this.cut();
      return;
    }
    const [dx, dy] = [hero.x - this.ground.x, (hero.y - this.ground.y) / SQUASH];
    if (!this.hasHit && Math.hypot(dx, dy) < 20) {
      this.hasHit = true;
      target.hurt({
        damage: PUPPETEER.damage.dash,
        critical: false,
        from: { x: this.ground.x, y: this.ground.y - 13 },
        knockback: 210,
      });
    }
    if (this.timer <= 0) this.enter('tired', 950);
  }

  private cut(): void {
    const { scene } = this.show;
    this.cords -= 1;
    playSparks(scene, { x: this.ground.x, y: this.ground.y - 40 }, [THREAD, 0xffffff], 34, 5000);
    if (this.cords <= 0) {
      this.state = 'over';
      this.events.onFree();
      return;
    }
    this.enter('dangle', 1700);
    this.events.onCut(this.cords);
  }

  /** Puxada para o alto e largada em cima do jogador. */
  private leap(deltaMs: number): void {
    const { hero, target, scene } = this.show;
    if (this.timer > 340) {
      this.lift = Math.min(SKY, this.lift + (deltaMs * SKY) / 260);
      this.mark = keepInside({ x: hero.x, y: hero.y }, STAGE);
    } else if (this.timer < 120) this.lift = Math.max(0, SKY * (this.timer / 120));
    const { x, y } = this.mark;
    if (this.lift > SKY * 0.6 || this.timer <= 340) {
      this.ground.x = x;
      this.ground.y = y;
      this.marks
        .fillStyle(0x1a1033, this.timer <= 340 ? 0.62 : 0.34)
        .fillEllipse(x, y, LEAP_REACH * 2, LEAP_REACH * 2 * SQUASH);
      if (this.timer <= 340)
        this.marks
          .lineStyle(2, THREAD, 1)
          .strokeEllipse(x, y, LEAP_REACH * 2, LEAP_REACH * 2 * SQUASH);
    }
    if (this.timer > 0) return;
    this.lift = 0;
    playSound('stomp');
    scene.cameras.main.shake(220, 0.008);
    playSparks(scene, this.ground, [0xe2b083, 0xa06a50], 20, y + 10);
    if (Math.hypot(hero.x - x, (hero.y - y) / SQUASH) < LEAP_REACH)
      target.hurt({
        damage: PUPPETEER.damage.leap,
        critical: false,
        from: { x, y: y - 12 },
        knockback: 220,
      });
    this.enter('tired', 900);
  }

  private move(x: number, y: number): void {
    Object.assign(this.ground, keepInside({ x, y }, STAGE));
  }

  private place(deltaMs: number): void {
    this.time += deltaMs;
    const { x, y } = this.ground;
    const isLimp = this.state === 'dangle' || this.state === 'tired';
    const sway = Math.sin(this.time / (isLimp ? 240 : 110)) * (isLimp ? 9 : 4);
    this.body.setPosition(Math.round(x), Math.round(y - this.lift)).setAngle(sway);
    this.body.setDepth(y);
    this.threads.clear().setDepth(5000);
    if (this.state === 'over') {
      this.body.setAngle(0);
      return;
    }
    // Pulsos, ombros: os que sobraram, dos punhos dele até ela.
    const ends: readonly Point[] = [
      { x: x - 9, y: y - 12 - this.lift },
      { x: x + 9, y: y - 12 - this.lift },
      { x: x - 5, y: y - 26 - this.lift },
      { x: x + 5, y: y - 26 - this.lift },
    ];
    this.master.hands.forEach((hand, i) => {
      const end = ends[i];
      if (end && i < this.cords) drawThread(this.threads, hand, end, isLimp ? 14 : -3, THREAD, 1);
    });
  }

  destroy(): void {
    this.rain.destroy();
    this.threads.destroy();
    this.marks.destroy();
    this.body.leave();
  }
}
