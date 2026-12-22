import type * as Phaser from 'phaser';
import { PUPPETEER } from '@/content/puppeteer';
import type { Hit } from '@/core/combat/types';
import { type Ellipse, keepInside, type Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import type { Master } from './Master';
import { NeedleRain } from './NeedleRain';
import { drawThread, type Show, type ShowAct, STAGE, showHit, THREAD, throwNeedles } from './show';

const REACH: Ellipse = { ...STAGE, rx: STAGE.rx - 30, ry: STAGE.ry - 14 };
const COLORS = [0xffffff, 0x8f6bb0, 0xe2557c];
const LASH_AIM_MS = 900;
const LASH_LOCK_MS = 300;
const LASH_HALF = 11;
const LASH_LONG = 330;
/** Golpes que ele aceita levar antes de escapar para o alto. */
const PATIENCE = 8;
const RISE_MS = 340;
const AWAY_MS = 420;
const HINT_EVERY = 800;

type State =
  'rest' | 'needles' | 'rain' | 'lash' | 'hold' | 'stunned' | 'rise' | 'away' | 'drop' | 'over';

/** Segundo ato: sem marionete, ele amarra o jogador. Arrebentar os fios é o que o deixa aberto. */
export class Finale implements ShowAct, Target {
  readonly radius = 18;
  private readonly threads: Phaser.GameObjects.Graphics;
  private readonly rain: NeedleRain;
  private state: State = 'rest';
  private timer = 1200;
  private turn = 0;
  private left = 0;
  private hits = 0;
  private aim = 0;
  private needleIn = 0;
  private hintIn = 0;

  constructor(
    private readonly show: Show,
    private readonly master: Master,
    private readonly events: {
      onTangle: () => void;
      onBreakFree: () => void;
      onWin: () => void;
    },
  ) {
    this.threads = show.scene.add.graphics();
    this.rain = new NeedleRain(show);
  }

  get center(): Point {
    return this.master.center;
  }

  get alive(): boolean {
    return !['rise', 'away', 'drop', 'over'].includes(this.state);
  }

  targets(): readonly Target[] {
    return [this];
  }

  update(deltaMs: number): void {
    this.timer -= deltaMs;
    this.threads.clear().setDepth(5000);
    this.act(deltaMs);
    this.rain.update(deltaMs);
    this.master.place(deltaMs);
  }

  settle(deltaMs: number): void {
    this.master.place(deltaMs);
  }

  hurt(hit: Hit): void {
    if (!this.alive) return;
    const { master, show } = this;
    showHit(show, hit, this.center, COLORS, master.ground.y + 2);
    flash(master.sprite, 0xffffff, 60);
    if (show.wound(hit.damage, 0)) {
      show.target.release();
      this.state = 'over';
      this.threads.clear();
      master.feel('stunned');
      this.events.onWin();
      return;
    }
    if (this.state === 'stunned' || this.state === 'hold') return;
    this.hits += 1;
    if (this.hits >= PATIENCE) this.enter('rise', RISE_MS);
  }

  /** Abaixo de parte da vida ele encurta as pausas e joga agulhas junto com o laço. */
  furious = false;

  private act(deltaMs: number): void {
    switch (this.state) {
      case 'rest':
        this.drift(deltaMs);
        if (this.timer <= 0) this.choose();
        break;
      case 'needles':
        if (this.timer > 0) break;
        this.throwFan();
        this.left -= 1;
        this.timer = 460;
        if (this.left <= 0) this.enter('rest', this.furious ? 500 : 900);
        break;
      case 'rain':
        if (this.timer > 0) break;
        this.rain.pour(this.furious ? 8 : 6);
        this.left -= 1;
        this.timer = 700;
        if (this.left <= 0) this.enter('rest', 700);
        break;
      case 'lash':
        this.lash();
        break;
      case 'hold':
        this.hold(deltaMs);
        break;
      case 'stunned':
        if (this.timer <= 0) this.enter('rise', RISE_MS);
        break;
      case 'rise':
        this.master.lift = 300 * (1 - Math.max(0, this.timer) / RISE_MS) ** 2;
        if (this.timer <= 0) this.enter('away', AWAY_MS);
        break;
      case 'away':
        if (this.timer <= 0) this.comeDown();
        break;
      case 'drop':
        this.master.lift = 300 * Math.max(0, this.timer / RISE_MS) ** 2;
        if (this.timer <= 0) this.enter('rest', this.furious ? 250 : 500);
        break;
      case 'over':
        break;
    }
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.timer = ms;
    if (state === 'rest') this.master.feel('idle');
    if (state === 'needles' || state === 'rain' || state === 'lash') this.master.feel('cast');
    if (state === 'stunned') this.master.feel('stunned');
    if (state === 'rise') {
      this.hits = 0;
      this.master.feel('laugh');
    }
    if (state === 'rest' || state === 'stunned') this.master.lift = 0;
  }

  /** O laço vem sempre depois de um ataque comum. */
  private choose(): void {
    const step = this.turn++ % 4;
    if (step % 2 === 1) {
      this.enter('lash', LASH_AIM_MS);
      if (this.furious) this.rain.pour(4);
    } else if (step === 0) {
      this.left = this.furious ? 4 : 3;
      this.enter('needles', 480);
    } else {
      this.left = this.furious ? 3 : 2;
      this.enter('rain', 420);
    }
  }

  private throwFan(): void {
    throwNeedles(
      this.show,
      { x: this.master.ground.x, y: this.master.ground.y - 48 },
      {
        count: 5,
        gap: 0.27,
        shift: this.left % 2 ? 0.13 : 0,
        damage: PUPPETEER.damage.needle,
      },
    );
  }

  /** Uma linha acompanha o jogador, trava e então os fios disparam por ela. */
  private lash(): void {
    const { hero, target, scene } = this.show;
    const from = { x: this.master.ground.x, y: this.master.ground.y - 30 };
    const chest = target.center;
    if (this.timer > LASH_LOCK_MS) this.aim = Math.atan2(chest.y - from.y, chest.x - from.x);
    const [ux, uy] = [Math.cos(this.aim), Math.sin(this.aim)];
    const tip = { x: from.x + ux * LASH_LONG, y: from.y + uy * LASH_LONG };
    const locked = this.timer <= LASH_LOCK_MS;
    if (this.timer > 0) {
      this.threads.lineStyle(locked ? 3 : 1, THREAD, locked ? 0.95 : 0.55);
      this.threads.lineBetween(from.x, from.y, tip.x, tip.y);
      return;
    }
    playSound('stomp');
    scene.cameras.main.shake(120, 0.004);
    for (const spread of [-14, -5, 5, 14])
      drawThread(
        this.threads,
        from,
        { x: tip.x - uy * spread, y: tip.y + ux * spread },
        0,
        0xffffff,
        1,
      );
    const [dx, dy] = [chest.x - from.x, chest.y - from.y];
    const along = dx * ux + dy * uy;
    const across = Math.abs(dy * ux - dx * uy);
    const caught = along > 0 && along < LASH_LONG && across < LASH_HALF + target.radius;
    if (caught && target.tangle(PUPPETEER.rolls, () => this.breakFree())) {
      playSparks(scene, chest, [THREAD, 0xffffff], 20, hero.y + 20);
      this.enter('hold', PUPPETEER.holdMs);
      this.master.feel('laugh');
      this.needleIn = 1500;
      this.hintIn = 0;
      this.events.onTangle();
      return;
    }
    // Errou: ele demora para recolher os fios.
    this.enter('rest', this.furious ? 900 : 1500);
  }

  private hold(deltaMs: number): void {
    const { hero, target } = this.show;
    const jerk = Math.sin(this.timer / 90) * 3;
    const ends = [
      { x: hero.x - 7, y: hero.y - 14 },
      { x: hero.x + 7, y: hero.y - 14 },
      { x: hero.x - 4, y: hero.y - 24 },
      { x: hero.x + 4, y: hero.y - 24 },
    ];
    this.master.hands.forEach((hand, i) => {
      const end = ends[i];
      if (end) drawThread(this.threads, hand, end, jerk * (i % 2 ? 1 : -1), THREAD, 1);
    });
    this.hintIn -= deltaMs;
    if (this.hintIn <= 0) {
      this.hintIn = HINT_EVERY;
      floatText(
        this.show.scene,
        { x: hero.x, y: hero.y - 36 },
        'Passos trocados! Role!',
        '#ff9fb4',
      );
    }
    this.needleIn -= deltaMs;
    if (this.needleIn <= 0) {
      this.needleIn = this.furious ? 1300 : 1700;
      throwNeedles(
        this.show,
        { x: this.master.ground.x, y: this.master.ground.y - 48 },
        {
          count: 3,
          gap: 0.34,
          damage: PUPPETEER.damage.needle,
        },
      );
    }
    if (this.timer > 0) return;
    // Cansou de brincar: joga o jogador no chão.
    target.release();
    const { x, y } = target.center;
    target.hurt({
      damage: PUPPETEER.damage.throw,
      critical: false,
      from: { x, y: y - 10 },
      knockback: 200,
    });
    this.enter('rest', 900);
  }

  private breakFree(): void {
    if (this.state !== 'hold') return;
    const { scene, target } = this.show;
    playSparks(scene, target.center, [THREAD, 0xffffff], 34, 5000);
    playSparks(scene, this.center, [THREAD, 0xffffff], 34, 5000);
    playSound('stomp');
    scene.cameras.main.shake(260, 0.008);
    this.hits = 0;
    this.enter('stunned', PUPPETEER.stunMs);
    this.events.onBreakFree();
  }

  /** Volta do alto no lado oposto ao do jogador. */
  private comeDown(): void {
    const { hero } = this.show;
    const side = hero.x > STAGE.x ? -1 : 1;
    Object.assign(
      this.master.ground,
      keepInside(
        { x: STAGE.x + side * (70 + Math.random() * 60), y: STAGE.y + (Math.random() - 0.6) * 60 },
        REACH,
      ),
    );
    this.enter('drop', RISE_MS);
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
  }
}
