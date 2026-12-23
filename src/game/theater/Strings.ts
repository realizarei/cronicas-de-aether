import type * as Phaser from 'phaser';
import { PUPPETEER } from '@/content/puppeteer';
import type { Hit } from '@/core/combat/types';
import { type Ellipse, keepInside, type Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import type { Cord } from '../systems/HeroController';
import type { Master } from './Master';
import { NeedleRain } from './NeedleRain';
import { Potion } from './Potion';
import type { Scissors } from './Scissors';
import { drawThread, type Show, type ShowAct, STAGE, showHit, THREAD, throwNeedles } from './show';

const REACH: Ellipse = { ...STAGE, rx: STAGE.rx - 30, ry: STAGE.ry - 14 };
const COLORS = [0xffffff, 0x7a5a86, 0xe2557c];
const ALL: readonly Cord[] = ['hand', 'sides', 'depth'];
/** O que cada fio cortado devolve. */
const FREED: Record<Cord, string> = {
  sides: 'Esquerda e direita voltaram!',
  depth: 'Cima e baixo voltaram!',
  hand: 'A mão é sua de novo!',
};
const LASH_AIM_MS = 950;
const LASH_LOCK_MS = 320;
const LASH_HALF = 11;
const LASH_LONG = 330;

type State = 'bound' | 'rest' | 'needles' | 'rain' | 'lash' | 'open' | 'over';

/** Terceiro ato: os fios são do jogador. As tesouras devolvem um comando de cada vez. */
export class Strings implements ShowAct, Target {
  readonly radius = 18;
  private readonly threads: Phaser.GameObjects.Graphics;
  private readonly rain: NeedleRain;
  private readonly potion: Potion;
  private state: State = 'rest';
  private timer = 0;
  private turn = 0;
  private left = 0;
  private aim = 0;
  private needleIn = 1600;
  private rainIn = 4200;

  constructor(
    private readonly show: Show,
    private readonly master: Master,
    private readonly scissors: Scissors,
    private readonly events: {
      guideAt: () => Point | undefined;
      onThrow: () => void;
      onBind: () => void;
      onFree: () => void;
      onDone: () => void;
    },
  ) {
    this.threads = show.scene.add.graphics().setDepth(5000);
    this.rain = new NeedleRain(show);
    this.potion = new Potion(show, { from: events.guideAt, onThrow: events.onThrow });
    this.bind();
  }

  get center(): Point {
    return this.master.center;
  }

  /** Enquanto puxa os fios, nada chega até ele. */
  get alive(): boolean {
    return this.state !== 'bound' && this.state !== 'over';
  }

  targets(): readonly Target[] {
    return [this];
  }

  update(deltaMs: number): void {
    this.timer -= deltaMs;
    this.threads.clear();
    this.act(deltaMs);
    this.rain.update(deltaMs);
    this.potion.update(deltaMs);
    this.master.place(deltaMs);
  }

  settle(deltaMs: number): void {
    this.master.place(deltaMs);
  }

  hurt(hit: Hit): void {
    if (!this.alive) return;
    const { master, show } = this;
    const damage = Math.round(hit.damage * (this.state === 'open' ? 1.5 : 1));
    showHit(show, { ...hit, damage }, this.center, COLORS, master.ground.y + 2);
    flash(master.sprite, 0xffffff, 60);
    if (!show.wound(damage, Math.round(PUPPETEER.health * PUPPETEER.finaleAt))) return;
    this.state = 'over';
    show.target.release();
    this.threads.clear();
    this.events.onDone();
  }

  private bind(): void {
    this.state = 'bound';
    this.show.target.bind(ALL);
    this.master.feel('laugh');
    this.needleIn = 1500;
    this.rainIn = 4200;
    this.events.onBind();
  }

  private act(deltaMs: number): void {
    switch (this.state) {
      case 'bound':
        this.pull(deltaMs);
        break;
      case 'rest':
        this.drift(deltaMs);
        if (this.timer <= 0) this.choose();
        break;
      case 'needles':
        if (this.timer > 0) break;
        this.fan(5, 0.27);
        this.left -= 1;
        this.timer = 460;
        if (this.left <= 0) this.enter('rest', 700);
        break;
      case 'rain':
        if (this.timer > 0) break;
        this.rain.pour(6);
        this.left -= 1;
        this.timer = 700;
        if (this.left <= 0) this.enter('rest', 600);
        break;
      case 'lash':
        this.lash();
        break;
      case 'open':
        if (this.timer <= 0) this.enter('rest', 500);
        break;
      case 'over':
        break;
    }
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.timer = ms;
    if (state === 'open') this.master.feel('stunned');
    else this.master.feel(state === 'rest' ? 'idle' : 'cast');
  }

  /** Os fios puxam o jogador, e cada tesoura solta um. */
  private pull(deltaMs: number): void {
    const { hero, target, scene } = this.show;
    const count = target.cordCount;
    const jerk = Math.sin(this.show.scene.time.now / 90) * 3;
    const ends = [
      { x: hero.x - 8, y: hero.y - 14 },
      { x: hero.x + 8, y: hero.y - 14 },
      { x: hero.x, y: hero.y - 27 },
    ];
    for (let i = 0; i < count; i++) {
      const [hand, end] = [this.master.hands[i], ends[i]];
      if (hand && end) drawThread(this.threads, hand, end, jerk * (i % 2 ? 1 : -1), THREAD, 1);
    }
    if (this.scissors.snapAt({ x: hero.x, y: hero.y })) {
      const cord = target.cutCord();
      playSparks(scene, target.center, [THREAD, 0xffffff], 26, 5000);
      if (cord) floatText(scene, { x: hero.x, y: hero.y - 46 }, FREED[cord], '#a6fff0', true);
      if (target.cordCount === 0) {
        this.breakFree();
        return;
      }
    }
    this.needleIn -= deltaMs;
    this.rainIn -= deltaMs;
    if (this.needleIn <= 0) {
      this.needleIn = 2000;
      this.fan(3, 0.34);
    }
    if (this.rainIn <= 0) {
      this.rainIn = 5200;
      this.rain.pour(4);
    }
  }

  /** O tranco derruba quem estava do outro lado dos fios. */
  private breakFree(): void {
    const { scene, target } = this.show;
    playSparks(scene, this.center, [THREAD, 0xffffff], 40, 5000);
    playSound('stomp');
    scene.cameras.main.shake(300, 0.009);
    target.release();
    this.enter('open', PUPPETEER.stunMs);
    this.events.onFree();
  }

  private choose(): void {
    const step = this.turn++ % 3;
    if (step === 0) {
      this.left = 3;
      this.enter('needles', 480);
    } else if (step === 1) {
      this.left = 2;
      this.enter('rain', 420);
    } else this.enter('lash', LASH_AIM_MS);
  }

  private fan(count: number, gap: number): void {
    const from = { x: this.master.ground.x, y: this.master.ground.y - 48 };
    const shift = this.left % 2 ? 0.13 : 0;
    throwNeedles(this.show, from, { count, gap, shift, damage: PUPPETEER.damage.needle });
  }

  /** Uma linha acompanha o jogador, trava, e então os fios disparam por ela. */
  private lash(): void {
    const { target, scene } = this.show;
    const from = { x: this.master.ground.x, y: this.master.ground.y - 30 };
    const chest = target.center;
    if (this.timer > LASH_LOCK_MS) this.aim = Math.atan2(chest.y - from.y, chest.x - from.x);
    const [ux, uy] = [Math.cos(this.aim), Math.sin(this.aim)];
    const tip = { x: from.x + ux * LASH_LONG, y: from.y + uy * LASH_LONG };
    const isLocked = this.timer <= LASH_LOCK_MS;
    if (this.timer > 0) {
      this.threads.lineStyle(isLocked ? 3 : 1, THREAD, isLocked ? 0.95 : 0.55);
      this.threads.lineBetween(from.x, from.y, tip.x, tip.y);
      return;
    }
    playSound('stomp');
    scene.cameras.main.shake(120, 0.004);
    const [dx, dy] = [chest.x - from.x, chest.y - from.y];
    const along = dx * ux + dy * uy;
    const isOnLine =
      along > 0 && along < LASH_LONG && Math.abs(dy * ux - dx * uy) < LASH_HALF + target.radius;
    if (isOnLine && target.canBeCaught) {
      playSparks(scene, chest, [THREAD, 0xffffff], 20, 5000);
      this.bind();
      return;
    }
    // Errou: fica aberto enquanto recolhe os fios.
    this.enter('open', 2300);
  }

  /** Mantém distância, de lado para o jogador. */
  private drift(deltaMs: number): void {
    const { hero } = this.show;
    const { ground } = this.master;
    const [dx, dy] = [ground.x - hero.x, ground.y - hero.y];
    const long = Math.max(1, Math.hypot(dx, dy));
    const push = long < 60 ? 1 : long > 130 ? -1 : 0;
    const step = (34 * deltaMs) / 1000 / long;
    const next = {
      x: ground.x + (dx * push - dy * 0.6) * step,
      y: ground.y + (dy * push + dx * 0.6) * step,
    };
    Object.assign(ground, keepInside(next, REACH));
  }

  destroy(): void {
    this.show.target.release();
    this.threads.destroy();
    this.rain.destroy();
    this.potion.destroy();
  }
}
