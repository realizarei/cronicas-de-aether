import type * as Phaser from 'phaser';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { bossStore } from '@/shared/stores/bossStore';
import { flash, floatText, playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { seeThrough } from '../effects/motes';

/** No fim da luta, tudo fica mais rápido. */
const RAGE = { below: 0.35, pace: 0.85 };

export interface GiantLook {
  texture: string;
  /** Onde ficam os pés dentro do quadro, de 0 a 1. */
  foot: number;
  shadow: readonly [number, number];
  /** Meia largura e altura do corpo, para ficar transparente quando o herói passa atrás. */
  body: readonly [number, number];
  /** Altura do meio do corpo, onde os golpes encostam. */
  heart: number;
  colors: number[];
}

/** O que todo chefe grande tem: corpo, sombra, passo, dano e a conta do golpe no herói. */
export abstract class Giant implements Target {
  abstract readonly radius: number;
  readonly at: { x: number; y: number };
  protected readonly sprite: Phaser.GameObjects.Sprite;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  protected time = 0;
  protected timer = 0;
  protected whole = 1;
  protected isGone = false;

  constructor(
    protected readonly scene: Phaser.Scene,
    protected readonly hero: Target,
    protected readonly look: GiantLook,
    at: Point,
  ) {
    this.at = { ...at };
    const [wide, tall] = look.shadow;
    this.shadow = scene.add.ellipse(at.x, at.y, wide, tall, 0x0c0814, 0.5).setDepth(3);
    this.sprite = scene.add.sprite(at.x, at.y, look.texture, 0).setOrigin(0.5, look.foot);
    this.draw();
  }

  abstract get alive(): boolean;
  /** Quando o golpe entra inteiro. */
  abstract get isExposed(): boolean;
  /** Parte do golpe que passa fora da brecha. */
  protected abstract readonly guarded: number;
  protected abstract wound(taken: number): void;

  get center(): Point {
    return { x: this.at.x, y: this.at.y - this.look.heart };
  }

  /** Os pés do herói, que é onde o chão machuca. */
  protected get foot(): Point {
    const { x, y } = this.hero.center;
    return { x, y: y + 13 };
  }

  /** Quanto do golpe atual já passou, de 0 a 1. */
  protected get share(): number {
    return 1 - Math.max(0, this.timer) / this.whole;
  }

  hurt({ damage, critical }: Hit): void {
    if (!this.alive || !damage) return;
    const { isExposed, scene } = this;
    const taken = Math.max(1, Math.round(damage * (isExposed ? 1 : this.guarded)));
    const { x, y } = this.center;
    const color = !isExposed ? '#a99cb8' : critical ? '#ffd34d' : '#ffffff';
    floatText(scene, { x, y: y - 50 }, `${taken}`, color, critical && isExposed);
    playSparks(scene, { x, y }, this.look.colors, isExposed ? 12 : 4, this.at.y + 2);
    // Um corpo deste tamanho piscando a cada golpe defendido viraria um clarão na tela.
    if (isExposed) flash(this.sprite, 0xffffff, 45);
    this.wound(taken);
  }

  protected strike(share: number, knockback: number, from: Point): void {
    this.hero.hurt({
      damage: Math.round(heroVitals.stats.maxHealth * share),
      critical: false,
      from,
      knockback,
    });
  }

  protected wait(ms: number): void {
    this.timer = this.whole = ms * this.pace;
  }

  /** Ferido de verdade, ele não espera tanto entre um golpe e outro. */
  private get pace(): number {
    const { name, health, second, maxHealth } = bossStore.getState();
    // Quando são dois, basta um deles estar no fim.
    const least = Math.min(health, second?.health ?? health);
    return name && least < maxHealth * RAGE.below ? RAGE.pace : 1;
  }

  protected turnTo(x: number): void {
    this.sprite.setFlipX(x < this.at.x);
  }

  /** Vira para um lado, em cena. */
  turnFace(isLeft: boolean): void {
    this.sprite.setFlipX(isLeft);
  }

  /** Vai de um lugar a outro no meio de uma cena, sem que nada o alcance. */
  async glideTo(to: Point, ms: number): Promise<void> {
    this.turnTo(to.x);
    await new Promise<void>((resolve) => {
      this.scene.tweens.add({
        targets: this.at,
        x: to.x,
        y: to.y,
        duration: ms,
        ease: 'Sine.easeInOut',
        onUpdate: () => this.draw(),
        onComplete: () => resolve(),
      });
    });
  }

  pose(frame: number): void {
    this.sprite.setFrame(frame);
  }

  draw(): void {
    if (this.isGone) return;
    const [x, y] = [Math.round(this.at.x), Math.round(this.at.y)];
    this.shadow.setPosition(x, y);
    this.sprite.setPosition(x, y).setDepth(y);
    seeThrough(this.sprite, this.foot, ...this.look.body);
  }

  /** Some devagar, no fim da luta. */
  vanish(ms: number): void {
    this.isGone = true;
    this.scene.tweens.add({
      targets: [this.sprite, this.shadow],
      alpha: 0,
      duration: ms,
      onComplete: () => {
        this.sprite.destroy();
        this.shadow.destroy();
      },
    });
  }
}
