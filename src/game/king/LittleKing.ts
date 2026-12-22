import type * as Phaser from 'phaser';
import { THRONE } from '@/content/maps/throne';
import type { Hit } from '@/core/combat/types';
import { type Ellipse, keepInside, type Point } from '@/core/movement/ellipse';
import { floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { Crown } from './Crown';
import { type Act, type Fight, GOO_COLORS, KING_ART } from './fight';

const SPEED = 34;
const FEAR = 130;
const REACH: Ellipse = { ...THRONE.arena, rx: THRONE.arena.rx - 30, ry: THRONE.arena.ry - 26 };

/** Quarto ato: o que sobrou do Rei. Só foge, tropeçando na coroa grande demais. */
export class LittleKing implements Act, Target {
  readonly radius = 12;
  alive = true;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  readonly crown: Crown;
  private readonly ground: { x: number; y: number };
  private sigh = 1200;

  constructor(
    private readonly fight: Fight,
    at: Point,
    private readonly onEnd: (at: Point) => void,
  ) {
    const { scene } = fight;
    this.ground = { ...keepInside(at, REACH) };
    this.shadow = scene.add.ellipse(0, 0, 18, 6, 0x16302f, 0.45).setDepth(1);
    this.sprite = scene.add.sprite(0, 0, KING_ART.little).setOrigin(0.5, 1);
    const key = `${KING_ART.little}-shake`;
    if (!scene.anims.exists(key))
      scene.anims.create({
        key,
        frames: scene.anims.generateFrameNumbers(KING_ART.little, { start: 0, end: 3 }),
        frameRate: 14,
        repeat: -1,
      });
    this.sprite.play(key);
    this.crown = new Crown(scene, KING_ART.crown, { x: this.ground.x, y: this.ground.y - 90 });
    this.place();
  }

  get center(): Point {
    return { x: this.ground.x, y: this.ground.y - 8 };
  }

  targets(): readonly Target[] {
    return [this];
  }

  update(deltaMs: number): void {
    const { hero, scene } = this.fight;
    const [dx, dy] = [this.ground.x - hero.x, this.ground.y - hero.y];
    const distance = Math.max(1, Math.hypot(dx, dy));
    if (distance < FEAR) {
      const step = (SPEED * deltaMs) / 1000 / distance;
      const wobble = Math.sin(scene.time.now / 180) * 0.7;
      const next = {
        x: this.ground.x + (dx - dy * wobble) * step,
        y: this.ground.y + (dy + dx * wobble) * step,
      };
      Object.assign(this.ground, keepInside(next, REACH));
    }
    this.sigh -= deltaMs;
    if (this.sigh <= 0) {
      this.sigh = 1700;
      floatText(scene, { x: this.ground.x, y: this.ground.y - 38 }, '...!', '#d9fbff');
    }
    this.place(deltaMs);
  }

  settle(deltaMs: number): void {
    this.place(deltaMs);
  }

  hurt(_hit: Hit): void {
    if (!this.alive) return;
    this.alive = false;
    const { x, y } = this.ground;
    playSparks(this.fight.scene, { x, y: y - 8 }, GOO_COLORS, 40, y + 2);
    this.sprite.setVisible(false);
    this.shadow.setVisible(false);
    this.onEnd({ x, y });
  }

  private place(deltaMs = 16): void {
    const x = Math.round(this.ground.x);
    const y = Math.round(this.ground.y);
    this.shadow.setPosition(x, y);
    this.sprite.setPosition(x, y).setDepth(y);
    if (this.alive) this.crown.rest({ x, y: y - 11 }, y + 1, deltaMs);
  }

  destroy(): void {
    this.sprite.destroy();
    this.shadow.destroy();
  }
}
