import * as Phaser from 'phaser';
import { clampToUnit, type Direction, directionFromVector } from '@/core/movement/direction';
import { bodyAnimation, createBodyAnimations, loadBodySheet } from './characterBody';

const SOUL = 'soul';
const SOUL_FRAME = 32;
export const SOUL_BODY = SOUL;
const SPEED = 78;

/** O jogador: começa como alma sem forma e depois assume o corpo que escolher. */
export class Hero extends Phaser.GameObjects.Sprite {
  /** Multiplicador da velocidade, para bênçãos e afins. */
  speedFactor = 1;
  private facing: Direction = 'down';
  private bodyName = SOUL;
  /** Enquanto golpeia, andar não vira o corpo nem troca a animação. */
  private striking = false;

  static preload(scene: Phaser.Scene): void {
    if (scene.textures.exists(SOUL)) return;
    scene.load.spritesheet(SOUL, 'assets/sprites/soul.png', {
      frameWidth: SOUL_FRAME,
      frameHeight: SOUL_FRAME,
    });
  }

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, SOUL);
    createBodyAnimations(scene, SOUL);
    this.setOrigin(0.5, 1);
    scene.add.existing(this);
    this.face('down');
    this.on(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      this.striking = false;
    });
  }

  /** Fica parado olhando para a direção. */
  face(direction: Direction): void {
    this.striking = false;
    this.facing = direction;
    this.animate('idle');
  }

  /** Golpeia para a direção, durando `ms`. */
  strike(direction: Direction, ms: number): void {
    this.facing = direction;
    this.striking = true;
    this.play({ key: bodyAnimation(this.bodyName, 'attack', direction), duration: ms });
  }

  /** Corre depressa para a direção, interrompendo o golpe. */
  dash(direction: Direction): void {
    this.striking = false;
    this.facing = direction;
    this.play({ key: bodyAnimation(this.bodyName, 'move', direction), timeScale: 1.8 });
  }

  move(inputX: number, inputY: number, deltaMs: number): void {
    const direction = directionFromVector(inputX, inputY);
    if (direction && direction !== this.facing && !this.striking) {
      this.facing = direction;
      // Alinhar ao pixel faz os dois eixos da diagonal andarem juntos, sem tremor.
      this.setPosition(Math.round(this.x), Math.round(this.y));
    }
    const velocity = clampToUnit(inputX, inputY);
    const step = (SPEED * this.speedFactor * deltaMs) / 1000;
    this.x += velocity.x * step;
    this.y += velocity.y * step;
    if (!this.striking) this.animate(direction ? 'move' : 'idle');
  }

  /** Anda sozinho até o ponto, durante uma cena. */
  walkTo(x: number, y: number): Promise<void> {
    this.facing = directionFromVector(x - this.x, y - this.y) ?? this.facing;
    this.animate('move');
    const distance = Phaser.Math.Distance.Between(this.x, this.y, x, y);
    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: this,
        x,
        y,
        duration: (distance / SPEED) * 800,
        onComplete: () => {
          this.face('down');
          resolve();
        },
      });
    });
  }

  /** Carrega um corpo de public/assets/characters, sem vesti-lo ainda. */
  loadBody(name: string): Promise<void> {
    const { scene } = this;
    if (scene.textures.exists(name)) return Promise.resolve();
    return new Promise((resolve, reject) => {
      loadBodySheet(scene, name);
      scene.load.once(Phaser.Loader.Events.COMPLETE, () => {
        if (scene.textures.exists(name)) resolve();
        else reject(new Error(`Não foi possível carregar o personagem ${name}`));
      });
      scene.load.start();
    });
  }

  /** Assume um corpo já carregado. */
  wearBody(name: string): void {
    createBodyAnimations(this.scene, name);
    this.bodyName = name;
    this.face(this.facing);
  }

  private animate(name: 'idle' | 'move'): void {
    this.anims.timeScale = 1;
    this.play(bodyAnimation(this.bodyName, name, this.facing), true);
  }
}
