import type * as Phaser from 'phaser';
import type { Hit } from '@/core/combat/types';
import type { Ellipse, Point } from '@/core/movement/ellipse';
import { aimKick, type Ball, ROLL, rollBall, speedOf, type Table } from '@/core/sea/roll';
import { playSound } from '@/shared/audio/playSound';
import { playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { seaArt, URCHIN_COLORS } from './art';

const LIFT = 14;
/** Parado longe de casa por este tempo, ele se enterra e volta. */
const HOMESICK_MS = 7000;
const FAR = 60;
const ROLLING = { first: 2, count: 4, pxPerFrame: 11 };

/** Ouriço que rola quando leva uma pancada. Não se machuca: até gosta. */
export class Urchin implements Target {
  static readonly FRAME = { frameWidth: 40, frameHeight: 40 };
  readonly radius = 17;
  private ball: Ball;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private rolled = 0;
  private idle = 0;
  private burying = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly home: Point,
    private readonly table: Table,
    /** O que ainda vale a pena acertar. */
    private readonly goals: () => readonly Point[],
    private readonly onBumper: (bumper: Ellipse) => void,
  ) {
    this.ball = { ...home, vx: 0, vy: 0 };
    this.shadow = scene.add.ellipse(home.x, home.y, 24, 8, 0x241b45, 0.35).setDepth(1);
    this.sprite = scene.add.sprite(home.x, home.y, seaArt('urchin')).setOrigin(0.5, 0.86);
  }

  get center(): Point {
    return { x: this.ball.x, y: this.ball.y - LIFT };
  }

  get alive(): boolean {
    return !this.burying;
  }

  get position(): Point {
    return this.ball;
  }

  get isRolling(): boolean {
    return speedOf(this.ball) > 0;
  }

  hurt({ from }: Hit): void {
    if (this.burying) return;
    // Os golpes saem da altura do peito; aqui só importa a direção no chão.
    const angle = aimKick(
      from,
      this.center,
      this.goals().map(({ x, y }) => ({ x, y: y - LIFT })),
    );
    this.ball.vx = Math.cos(angle) * ROLL.kick;
    this.ball.vy = Math.sin(angle) * ROLL.kick;
    this.idle = 0;
    playSound('bounce');
    playSparks(this.scene, this.center, URCHIN_COLORS, 9, this.ball.y + 2);
  }

  /** Bateu num nó: volta um pouco e perde força. */
  rebound(from: Point): void {
    const angle = Math.atan2(this.ball.y - from.y, this.ball.x - from.x);
    this.ball.vx = Math.cos(angle) * 130;
    this.ball.vy = Math.sin(angle) * 130;
  }

  update(deltaMs: number, isHigh: boolean): void {
    if (this.burying) return;
    if (this.isRolling) this.roll(deltaMs, isHigh);
    else this.rest(deltaMs);
    const { x, y } = this.ball;
    this.sprite.setPosition(Math.round(x), Math.round(y)).setDepth(y);
    this.shadow.setPosition(Math.round(x), Math.round(y));
  }

  private roll(deltaMs: number, isHigh: boolean): void {
    // Meio passo por vez, para não furar uma parede fina num quadro longo.
    for (let i = 0; i < 2; i++) {
      const { ball, hit } = rollBall(
        this.ball,
        deltaMs / 2,
        this.table,
        isHigh ? ROLL.waterDrag : ROLL.sandDrag,
      );
      this.ball = ball;
      if (hit === 'wall') playSound('click');
      else if (hit) this.onBumper(hit);
    }
    this.rolled += (speedOf(this.ball) * deltaMs) / 1000;
    const turn = Math.floor(this.rolled / ROLLING.pxPerFrame) % ROLLING.count;
    this.sprite.setFrame(this.isRolling ? ROLLING.first + turn : 0).setFlipX(this.ball.vx < 0);
  }

  private rest(deltaMs: number): void {
    this.idle += deltaMs;
    this.sprite.setFrame(this.idle % 2600 > 2450 ? 1 : 0);
    const { home, ball } = this;
    if (this.idle > HOMESICK_MS && Math.hypot(ball.x - home.x, ball.y - home.y) > FAR)
      this.goHome();
  }

  private goHome(): void {
    this.burying = true;
    const parts = [this.sprite, this.shadow];
    this.scene.tweens.add({
      targets: parts,
      scale: 0,
      duration: 260,
      ease: 'Back.easeIn',
      onComplete: () => {
        this.ball = { ...this.home, vx: 0, vy: 0 };
        this.sprite.setPosition(this.home.x, this.home.y).setDepth(this.home.y);
        this.shadow.setPosition(this.home.x, this.home.y);
        playSparks(this.scene, this.home, [0xfff6dc, 0xd9cfae], 8, this.home.y + 1);
        this.scene.tweens.add({
          targets: parts,
          scale: 1,
          duration: 320,
          ease: 'Back.easeOut',
          onComplete: () => {
            this.burying = false;
            this.idle = 0;
          },
        });
      },
    });
  }
}
