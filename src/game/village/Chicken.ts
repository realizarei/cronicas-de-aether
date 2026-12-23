import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';

const SPEED = 20;
const FLEE = { speed: 74, reach: 34 };

/** Galinha solta: passeia, cisca e corre de quem chega perto. */
export class Chicken {
  static readonly FRAME = { frameWidth: 26, frameHeight: 26 };
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private target: Point;
  private rest: number;
  private clock = 0;

  constructor(
    scene: Phaser.Scene,
    texture: string,
    private readonly home: Point,
    private readonly reach: number,
  ) {
    const { x, y } = this.wander();
    this.target = { x, y };
    this.rest = 500 + Math.random() * 2500;
    this.shadow = scene.add.ellipse(x, y, 15, 5, 0x241b45, 0.35).setDepth(1);
    this.sprite = scene.add.sprite(x, y, texture).setOrigin(0.5, 0.92);
  }

  update(deltaMs: number, hero: Point): void {
    this.clock += deltaMs;
    const { sprite } = this;
    const [fx, fy] = [sprite.x - hero.x, sprite.y - hero.y];
    const gap = Math.hypot(fx, fy) || 1;
    const scared = gap < FLEE.reach;
    if (scared) {
      this.rest = 0;
      this.target = this.pen({ x: sprite.x + (fx / gap) * 50, y: sprite.y + (fy / gap) * 40 });
    }
    const [dx, dy] = [this.target.x - sprite.x, this.target.y - sprite.y];
    const distance = Math.hypot(dx, dy);
    if (distance < 3) {
      this.rest -= deltaMs;
      // Cisca de vez em quando, parada.
      sprite.setFrame(
        Math.floor(this.clock / 1400) % 3 ? 2 + (Math.floor(this.clock / 170) % 2) : 0,
      );
      if (this.rest <= 0) {
        this.target = this.wander();
        this.rest = 1400 + Math.random() * 3200;
      }
    } else {
      const step = Math.min(distance, ((scared ? FLEE.speed : SPEED) * deltaMs) / 1000);
      sprite.x += (dx / distance) * step;
      sprite.y += (dy / distance) * step;
      sprite.setFlipX(dx < 0).setFrame(Math.floor(this.clock / (scared ? 60 : 150)) % 2);
    }
    sprite.setDepth(sprite.y);
    this.shadow.setPosition(Math.round(sprite.x), Math.round(sprite.y));
  }

  private wander(): Point {
    const [angle, k] = [Math.random() * Math.PI * 2, Math.sqrt(Math.random()) * this.reach];
    return { x: this.home.x + Math.cos(angle) * k, y: this.home.y + Math.sin(angle) * k * 0.6 };
  }

  /** Assustada ou não, não sai de perto de casa. */
  private pen(point: Point): Point {
    const [dx, dy] = [point.x - this.home.x, (point.y - this.home.y) / 0.6];
    const far = Math.hypot(dx, dy) / this.reach;
    return far <= 1 ? point : { x: this.home.x + dx / far, y: this.home.y + (dy / far) * 0.6 };
  }
}
