import type * as Phaser from 'phaser';
import { BANQUET } from '@/content/maps/banquet';
import type { Hit } from '@/core/combat/types';
import { bounceInside } from '@/core/movement/bounce';
import type { Point } from '@/core/movement/ellipse';
import type { Rect } from '@/core/movement/rect';
import { playSound } from '@/shared/audio/playSound';
import { playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { banquetArt, CHINA_COLORS } from './art';

const SPEED = 190;
const RETURN_SPEED = 460;
const BOUNCES = 3;
const REACH = 15;
/** Altura do voo acima da toalha. */
const FLIGHT = 12;
const HOST_REACH = 46;
const FIELD: Rect = { ...BANQUET.floor, top: BANQUET.floor.top - 4 };

/** Um prato voando. Quica na borda da mesa e pode ser rebatido de volta. */
class Dish implements Target {
  readonly radius = 17;
  isReturned = false;
  isBroken = false;
  bounces = BOUNCES;
  readonly sprite: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Ellipse;

  constructor(
    scene: Phaser.Scene,
    public at: Point,
    public heading: Point,
  ) {
    this.shadow = scene.add.ellipse(at.x, at.y, 26, 10, 0x4a1638, 0.35).setDepth(1);
    this.sprite = scene.add.image(at.x, at.y - FLIGHT, banquetArt('plate'));
  }

  get center(): Point {
    return { x: this.at.x, y: this.at.y - FLIGHT };
  }

  get alive(): boolean {
    return !this.isReturned && !this.isBroken;
  }

  hurt(_hit: Hit): void {
    if (!this.alive) return;
    this.isReturned = true;
    this.sprite.setTint(0xffe07a);
    playSound('critical');
  }

  place(deltaMs: number): void {
    const { x, y } = this.at;
    this.sprite
      .setPosition(x, y - FLIGHT)
      .setDepth(y + 2)
      .setAngle(this.sprite.angle + deltaMs * (this.isReturned ? 1.5 : 0.6));
    this.shadow.setPosition(x, y);
  }

  destroy(): void {
    this.sprite.destroy();
    this.shadow.destroy();
  }
}

export class Dishes {
  private list: Dish[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hero: Target,
    private readonly damage: number,
    /** Onde está quem jogou, para o prato rebatido achar o caminho. */
    private readonly host: () => Point,
    private readonly onReturn: () => void,
  ) {}

  targets(): readonly Target[] {
    return this.list;
  }

  throwAt(from: Point, angle: number): void {
    this.list.push(new Dish(this.scene, { ...from }, { x: Math.cos(angle), y: Math.sin(angle) }));
  }

  update(deltaMs: number): void {
    this.list = this.list.filter((dish) => {
      this.move(dish, deltaMs);
      if (!dish.isBroken) return true;
      playSparks(this.scene, dish.center, CHINA_COLORS, 14, dish.at.y + 4);
      playSound('pop');
      dish.destroy();
      return false;
    });
  }

  clear(): void {
    for (const dish of this.list) dish.destroy();
    this.list = [];
  }

  private move(dish: Dish, deltaMs: number): void {
    const seconds = deltaMs / 1000;
    if (dish.isReturned) {
      const to = this.host();
      const [dx, dy] = [to.x - dish.at.x, to.y - dish.at.y];
      const far = Math.max(1, Math.hypot(dx, dy));
      dish.heading = { x: dx / far, y: dy / far };
      if (far < HOST_REACH) {
        dish.isBroken = true;
        this.onReturn();
      }
    }
    const speed = dish.isReturned ? RETURN_SPEED : SPEED;
    dish.at = {
      x: dish.at.x + dish.heading.x * speed * seconds,
      y: dish.at.y + dish.heading.y * speed * seconds,
    };
    dish.place(deltaMs);
    if (dish.isReturned || dish.isBroken) return;
    const { heading, hit } = bounceInside(dish.at, dish.heading, FIELD);
    dish.heading = heading;
    if (hit) {
      dish.bounces -= 1;
      playSound('click');
      if (dish.bounces < 0) dish.isBroken = true;
    }
    const { center } = this.hero;
    if (!this.hero.alive || Math.hypot(center.x - dish.at.x, center.y + 13 - dish.at.y) > REACH)
      return;
    dish.isBroken = true;
    this.hero.hurt({ damage: this.damage, critical: false, from: dish.center, knockback: 150 });
  }
}
