import * as Phaser from 'phaser';
import { THEATER } from '@/content/maps/theater';
import { PUPPETEER } from '@/content/puppeteer';
import type { Hit } from '@/core/combat/types';
import { type Ellipse, keepInside, type Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, playSparks, SQUASH } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { rootArt, WOOD_COLORS } from '../roots/art';
import type { Master } from './Master';
import { NeedleRain } from './NeedleRain';
import { drawThread, type Show, type ShowAct, STAGE, showHit, THREAD, throwNeedles } from './show';

const REACH: Ellipse = { x: THEATER.stage.x, y: THEATER.stage.y - 4, rx: 130, ry: 52 };
const BEADS = 6;
const FIST_REACH = 30;
const AIM_MS = 820;
/** Quando a sombra do punho para de seguir. */
const LOCK_MS = 330;
const FALL_MS = 120;
const STUCK_MS = 1150;
const SPIN_WARN_MS = 800;
const SPIN_MS = 3000;
const SPIN_LONG = 104;
/** Metade da grossura do braço girando. Um rolamento atravessa. */
const SPIN_HALF = 9;

type State = 'rest' | 'aim' | 'fall' | 'stuck' | 'wind' | 'spin' | 'rain' | 'bite' | 'over';

interface Hand {
  side: -1 | 1;
  image: Phaser.GameObjects.Image;
  /** Onde a mão está, contando a altura. */
  at: { x: number; y: number };
  beads: Phaser.GameObjects.Image[];
  /** Sem fio, a mão fica pendurada. */
  limp: boolean;
}

/** Primeiro ato: a marionete gigante, mexida pelos fios que descem das mãos do Titereiro. */
export class Marionette implements ShowAct, Target {
  readonly radius = 36;
  private readonly body: Phaser.GameObjects.Image;
  private readonly head: Phaser.GameObjects.Image;
  private readonly hands: [Hand, Hand];
  private readonly threads: Phaser.GameObjects.Graphics;
  private readonly marks: Phaser.GameObjects.Graphics;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private readonly rain: NeedleRain;
  private readonly ground: { x: number; y: number };
  /** O punho cravado no chão também pode ser acertado, por quem não alcança o corpo. */
  private readonly fistTarget: Target;
  private state: State = 'rest';
  private timer = 1100;
  private time = 0;
  private turn = 0;
  private left = 0;
  private striker = 0;
  private mark: Point = { x: 0, y: 0 };
  private angle = 0;
  private spinHit = 0;
  private lift = 0;
  private hidden = false;

  constructor(
    private readonly show: Show,
    private readonly master: Master,
    at: Point,
    hollow: boolean,
    private readonly onSnap: () => void,
    private readonly onBreak: () => void,
  ) {
    const { scene } = show;
    this.ground = { x: at.x, y: at.y };
    this.shadow = scene.add.ellipse(at.x, at.y, 96, 30, 0x1a1033, 0.5).setDepth(1);
    this.marks = scene.add.graphics().setDepth(2);
    this.threads = scene.add.graphics();
    this.body = scene.add
      .image(at.x, at.y, rootArt(hollow ? 'giant-body-empty' : 'giant-body'))
      .setOrigin(0.5, 1);
    this.head = scene.add.image(at.x, at.y, rootArt('giant-head')).setOrigin(0.5, 1);
    const hand = (side: -1 | 1): Hand => ({
      side,
      image: scene.add.image(at.x, at.y, rootArt('giant-hand')).setOrigin(0.5, 0.5),
      at: { x: at.x + side * 74, y: at.y - 50 },
      beads: Array.from({ length: BEADS }, () => scene.add.image(0, 0, rootArt('giant-bead'))),
      limp: false,
    });
    this.hands = [hand(-1), hand(1)];
    this.rain = new NeedleRain(show);
    const stuck = () => this.state === 'stuck';
    const fist = () => this.hand.at;
    this.fistTarget = {
      radius: 20,
      get alive() {
        return stuck();
      },
      get center() {
        return { ...fist() };
      },
      hurt: (hit) => this.hurt(hit, this.hand.image, this.hand.at),
    };
    this.place(0);
  }

  get center(): Point {
    return { x: this.ground.x, y: this.ground.y - 46 };
  }

  get alive(): boolean {
    return this.state !== 'over' && !this.hidden;
  }

  targets(): readonly Target[] {
    return [this, this.fistTarget];
  }

  /** Desce do teto. Usado na apresentação, com o jogo parado. */
  descend(ms: number): Promise<void> {
    const { scene } = this.show;
    this.lift = 300;
    this.place(0);
    return new Promise((resolve) => {
      scene.tweens.add({
        targets: this,
        lift: 0,
        duration: ms,
        ease: 'Bounce.easeOut',
        onComplete: () => resolve(),
      });
    });
  }

  roar(open: boolean): void {
    this.head.setTexture(rootArt(open ? 'giant-head-open' : 'giant-head'));
  }

  update(deltaMs: number): void {
    this.timer -= deltaMs;
    this.act(deltaMs);
    this.rain.update(deltaMs);
    this.place(deltaMs);
    this.pushHeroOut();
  }

  settle(deltaMs: number): void {
    this.place(deltaMs);
  }

  hurt(hit: Hit, part: Phaser.GameObjects.Image = this.body, at: Point = this.center): void {
    if (this.state === 'over') return;
    showHit(this.show, hit, at, WOOD_COLORS, this.ground.y + 60);
    flash(part, 0xffffff, 60);
    if (this.show.wound(hit.damage, 0)) {
      this.state = 'over';
      this.marks.clear();
      this.onBreak();
    }
  }

  /** Metade da vida: o fio da mão esquerda arrebenta. */
  snap(): void {
    const [hand] = this.hands;
    if (hand.limp) return;
    hand.limp = true;
    playSparks(this.show.scene, hand.at, [THREAD, 0xffffff], 24, 5000);
    this.onSnap();
  }

  get isSnapped(): boolean {
    return this.hands[0].limp;
  }

  private get hand(): Hand {
    return this.hands[this.striker === 0 ? 0 : 1];
  }

  private act(deltaMs: number): void {
    switch (this.state) {
      case 'rest':
        this.drift(deltaMs, 16);
        if (this.timer <= 0) this.choose();
        break;
      case 'aim':
        this.aim(deltaMs);
        break;
      case 'fall':
        if (this.timer <= 0) this.smash();
        break;
      case 'stuck':
        if (this.timer <= 0) this.liftFist();
        break;
      case 'wind':
        this.markSpin(1 - Math.max(0, this.timer) / SPIN_WARN_MS);
        if (this.timer <= 0) this.enter('spin', SPIN_MS);
        break;
      case 'spin':
        this.spin(deltaMs);
        break;
      case 'rain':
        if (this.timer > 0) break;
        this.rain.pour(this.isSnapped ? 7 : 5);
        this.left -= 1;
        this.timer = 720;
        if (this.left <= 0) {
          this.master.feel('idle');
          this.enter('rest', 1300);
        }
        break;
      case 'bite':
        if (this.timer > 0) break;
        throwNeedles(
          this.show,
          { x: this.ground.x, y: this.ground.y - 76 },
          {
            count: 7,
            gap: 0.3,
            shift: this.left % 2 ? 0.15 : 0,
            damage: PUPPETEER.damage.needle,
          },
        );
        this.left -= 1;
        this.timer = 520;
        if (this.left <= 0) {
          this.roar(false);
          this.enter('rest', 1100);
        }
        break;
      case 'over':
        break;
    }
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.timer = ms;
    this.marks.clear();
  }

  /** Golpes sempre na mesma ordem, para dar para aprender. */
  private choose(): void {
    const step = this.turn++ % (this.isSnapped ? 4 : 3);
    if (step === 0) {
      this.left = this.isSnapped ? 4 : 3;
      this.liftFist();
    } else if (step === 1) {
      this.angle = 0;
      this.enter('wind', SPIN_WARN_MS);
    } else if (step === 2) {
      this.left = 3;
      this.master.feel('cast');
      this.enter('rain', 500);
    } else {
      this.left = 3;
      this.roar(true);
      this.enter('bite', 620);
    }
  }

  private liftFist(): void {
    this.hand.image.setTexture(rootArt('giant-hand'));
    if (this.left <= 0) {
      this.enter('rest', 900);
      return;
    }
    this.left -= 1;
    this.striker = this.isSnapped ? 1 : 1 - this.striker;
    this.hand.image.setTexture(rootArt('giant-fist'));
    this.enter('aim', this.isSnapped ? AIM_MS - 180 : AIM_MS);
    this.mark = { x: this.show.hero.x, y: this.show.hero.y };
  }

  private aim(deltaMs: number): void {
    const { hero } = this.show;
    if (this.timer > LOCK_MS) {
      const share = Math.min(1, deltaMs / 90);
      this.mark = {
        x: this.mark.x + (hero.x - this.mark.x) * share,
        y: this.mark.y + (hero.y - this.mark.y) * share,
      };
    }
    const locked = this.timer <= LOCK_MS;
    const { x, y } = this.mark;
    this.marks
      .clear()
      .fillStyle(0x1a1033, locked ? 0.62 : 0.38)
      .fillEllipse(x, y, FIST_REACH * 2, FIST_REACH * 2 * SQUASH);
    if (locked)
      this.marks
        .lineStyle(2, THREAD, 1)
        .strokeEllipse(x, y, FIST_REACH * 2, FIST_REACH * 2 * SQUASH);
    if (this.timer <= 0) this.enter('fall', FALL_MS);
  }

  private smash(): void {
    const { hero, target, scene } = this.show;
    const { x, y } = this.mark;
    this.hand.at = { x, y: y - 14 };
    playSound('stomp');
    scene.cameras.main.shake(220, 0.008);
    playSparks(scene, { x, y }, WOOD_COLORS, 22, y + 30);
    if (Math.hypot(hero.x - x, (hero.y - y) / SQUASH) < FIST_REACH)
      target.hurt({
        damage: PUPPETEER.damage.fist,
        critical: false,
        from: { x, y: y - 10 },
        knockback: 240,
      });
    this.enter('stuck', this.left > 0 ? STUCK_MS * 0.45 : STUCK_MS * 1.5);
  }

  private markSpin(share: number): void {
    const { x, y } = this.ground;
    this.marks.clear().lineStyle(1, THREAD, 0.3 + share * 0.7);
    this.marks.strokeEllipse(x, y, SPIN_LONG * 2 * share, SPIN_LONG * 2 * SQUASH * share);
  }

  /** Os braços viram hélices e o corpo vai atrás do jogador. */
  private spin(deltaMs: number): void {
    const { hero, target } = this.show;
    const pace = Math.min(1, (SPIN_MS - this.timer) / 500) * Math.min(1, this.timer / 400);
    this.angle += (deltaMs / 1000) * 3.5 * pace;
    this.drift(deltaMs, 34);
    this.spinHit = Math.max(0, this.spinHit - deltaMs);
    const dx = hero.x - this.ground.x;
    const dy = (hero.y - this.ground.y) / SQUASH;
    const along = Math.abs(dx * Math.cos(this.angle) + dy * Math.sin(this.angle));
    const across = Math.abs(-dx * Math.sin(this.angle) + dy * Math.cos(this.angle));
    if (this.spinHit <= 0 && along < SPIN_LONG && across < SPIN_HALF) {
      this.spinHit = 500;
      target.hurt({
        damage: PUPPETEER.damage.spin,
        critical: false,
        from: { x: this.ground.x, y: this.ground.y - 13 },
        knockback: 170,
      });
    }
    if (this.timer <= 0) this.enter('rest', 1500);
  }

  private drift(deltaMs: number, speed: number): void {
    const { hero } = this.show;
    const [dx, dy] = [hero.x - this.ground.x, hero.y - 26 - this.ground.y];
    const long = Math.max(1, Math.hypot(dx, dy));
    if (long < 30) return;
    const step = (speed * deltaMs) / 1000 / long;
    Object.assign(
      this.ground,
      keepInside({ x: this.ground.x + dx * step, y: this.ground.y + dy * step }, REACH),
    );
  }

  private pushHeroOut(): void {
    if (this.state === 'over') return;
    const { hero } = this.show;
    const dx = hero.x - this.ground.x;
    const dy = (hero.y - this.ground.y) / 0.45;
    const long = Math.hypot(dx, dy);
    if (long >= 34 || long === 0) return;
    const out = keepInside(
      { x: this.ground.x + (dx / long) * 34, y: this.ground.y + (dy / long) * 34 * 0.45 },
      STAGE,
    );
    hero.setPosition(out.x, out.y);
  }

  /** Encaixa as peças: o corpo balança pendurado e cada mão persegue o lugar dela. */
  private place(deltaMs: number): void {
    if (this.hidden) return;
    this.time += deltaMs;
    const spinning = this.state === 'spin';
    const sway = Math.sin(this.time / 520) * 4;
    const x = Math.round(this.ground.x + sway);
    const y = Math.round(this.ground.y);
    const bottom = Math.round(y - this.lift - Math.abs(Math.sin(this.time / 520)) * 3);
    this.shadow.setPosition(this.ground.x, y).setScale(1 - Math.min(0.8, this.lift / 330));
    const { hero } = this.show;
    const behind = hero.y < y && y - hero.y < 110 && Math.abs(hero.x - x) < 56;
    const alpha = behind && this.lift < 40 ? 0.55 : 1;
    this.body.setPosition(x, bottom).setDepth(y).setAlpha(alpha);
    const nod = Math.round(Math.sin(this.time / 260) * 1.5);
    this.head
      .setPosition(x - Math.round(sway / 2), bottom - 66 + nod)
      .setDepth(y + 2)
      .setAlpha(alpha);
    const share = Math.min(1, deltaMs / (this.state === 'fall' ? 40 : 120));
    for (const hand of this.hands) {
      const want = this.wanted(hand, x, bottom);
      if (spinning) hand.at = { ...want };
      hand.at.x += (want.x - hand.at.x) * share;
      hand.at.y += (want.y - hand.at.y) * share;
      const down = hand === this.hand && (this.state === 'stuck' || this.state === 'fall');
      const front = down ? this.mark.y + 1 : spinning ? hand.at.y + 8 : y + 3;
      hand.image.setPosition(Math.round(hand.at.x), Math.round(hand.at.y)).setDepth(front);
      const shoulder = { x: x + hand.side * 36, y: bottom - 82 };
      const long = Math.hypot(hand.at.x - shoulder.x, hand.at.y - shoulder.y);
      hand.beads.forEach((bead, i) => {
        const k = (i + 0.5) / BEADS;
        const sag = Math.sin(k * Math.PI) * Math.max(0, 110 - long) * 0.22;
        bead
          .setPosition(
            Math.round(shoulder.x + (hand.at.x - shoulder.x) * k),
            Math.round(shoulder.y + (hand.at.y - shoulder.y) * k + sag),
          )
          .setDepth(front - 1)
          .setAlpha(alpha);
      });
    }
    this.drawThreads(x, bottom);
  }

  private wanted(hand: Hand, x: number, bottom: number): Point {
    const rest = {
      x: x + hand.side * (72 + Math.sin(this.time / 480 + hand.side) * 4),
      y: bottom - 46 + Math.sin(this.time / 390 + hand.side * 2) * 5,
    };
    if (this.state === 'spin' || this.state === 'wind') {
      const spread = this.state === 'spin' ? 1 : 0.9;
      const angle = this.angle + (hand.side < 0 ? Math.PI : 0);
      return {
        x: this.ground.x + Math.cos(angle) * (SPIN_LONG - 14) * spread,
        y: this.ground.y - 16 + Math.sin(angle) * (SPIN_LONG - 14) * SQUASH * spread,
      };
    }
    if (hand === this.hand && this.state === 'aim')
      return { x: this.mark.x, y: this.mark.y - 112 - (this.timer < LOCK_MS ? 14 : 0) };
    if (hand === this.hand && (this.state === 'fall' || this.state === 'stuck'))
      return { x: this.mark.x, y: this.mark.y - 14 };
    if (hand.limp) return { x: x + hand.side * 46, y: bottom - 6 };
    return rest;
  }

  private drawThreads(x: number, bottom: number): void {
    const [left, right, low, lower] = this.master.hands;
    this.threads.clear().setDepth(this.ground.y - 1);
    if (this.state === 'over' || !left || !right || !low || !lower) return;
    const [a, b] = this.hands;
    if (!a.limp) drawThread(this.threads, left, { x: a.at.x, y: a.at.y - 22 }, -4);
    drawThread(this.threads, right, { x: b.at.x, y: b.at.y - 22 }, -4);
    drawThread(this.threads, low, { x: x - 20, y: bottom - 140 }, 5);
    drawThread(this.threads, lower, { x: x + 20, y: bottom - 140 }, 5);
  }

  /** Sem fios, tudo despenca. As peças ficam pelo chão e a gaiola do peito se abre. */
  async collapse(): Promise<Point> {
    const { scene } = this.show;
    const { x, y } = this.ground;
    this.threads.clear();
    this.hidden = true;
    this.body.setAlpha(1).setTexture(rootArt('giant-body-empty'));
    const fall = (part: Phaser.GameObjects.Image, dx: number, dy: number, angle: number) => {
      part.setAlpha(1).setDepth(y - 2);
      scene.tweens.add({ targets: part, x: x + dx, duration: 760, ease: 'Quad.easeOut' });
      scene.tweens.add({ targets: part, y: y + dy, angle, duration: 760, ease: 'Bounce.easeOut' });
    };
    fall(this.body, 0, 18, 7);
    fall(this.head, 78, 16, 38);
    for (const { side, image, beads } of this.hands) {
      image.setTexture(rootArt('giant-hand'));
      fall(image, side * 96, 6 + side * 14, side * 50);
      beads.forEach((bead, i) => {
        fall(bead, side * (44 + i * 13) + ((i * 29) % 17), ((i * 23) % 40) - 14, 0);
      });
    }
    await new Promise<void>((resolve) => scene.time.delayedCall(260, resolve));
    playSound('stomp');
    scene.cameras.main.shake(420, 0.009);
    for (const dx of [-60, 0, 60]) playSparks(scene, { x: x + dx, y }, WOOD_COLORS, 18, y + 20);
    return { x, y };
  }

  /** Alguém puxa os restos para fora do palco. */
  sweep(): void {
    const { scene } = this.show;
    for (const part of this.pieces)
      scene.tweens.add({
        targets: part,
        y: part.y - 340,
        delay: Phaser.Math.Between(0, 260),
        duration: 700,
        ease: 'Back.easeIn',
        onComplete: () => part.destroy(),
      });
    this.shadow.setVisible(false);
  }

  private get pieces(): Phaser.GameObjects.Image[] {
    return [this.body, this.head, ...this.hands.flatMap(({ image, beads }) => [image, ...beads])];
  }

  destroy(): void {
    this.rain.destroy();
    for (const part of [this.threads, this.marks, this.shadow, ...this.pieces]) part.destroy();
  }
}
