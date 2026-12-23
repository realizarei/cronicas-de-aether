import type * as Phaser from 'phaser';
import { type GuideKind, guideFrame, guides } from '@/content/guides';
import type { Point } from '@/core/movement/ellipse';
import { playSparks } from '../combat/combatEffects';
import { addGlow, GOLD } from '../effects/light';

export const GUIDE_SHEET = 'guides';
const NEAR = 24;
const LIGHTS = [0xffffff, 0xffe27a, 0x6ef3e0];
/** Mais perto que isto, a setinha não ajuda. */
const POINT_FROM = 64;

/** O bichinho que acompanha o jogador e aponta o caminho. */
export class Guide {
  private readonly sprite: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private readonly glow: Phaser.GameObjects.Image;
  private readonly arrow: Phaser.GameObjects.Graphics;
  private readonly ground: { x: number; y: number };
  private readonly row: number;
  private time = 0;
  private lift = 0;
  private leaving = false;

  static preload(scene: Phaser.Scene): void {
    const { size } = guideFrame;
    if (!scene.textures.exists(GUIDE_SHEET))
      scene.load.spritesheet(GUIDE_SHEET, 'assets/characters/guides.png', {
        frameWidth: size,
        frameHeight: size,
      });
  }

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly kind: GuideKind,
    { x, y }: Point,
  ) {
    this.row = guides.indexOf(kind);
    this.ground = { x: x - NEAR, y: y + 2 };
    this.shadow = scene.add.ellipse(0, 0, 13, 5, 0x241b45, 0.36).setDepth(1);
    this.glow = addGlow(scene, x, y, { radius: 24, alpha: 0.22, depth: 1, color: GOLD });
    this.sprite = scene.add.image(0, 0, GUIDE_SHEET, this.row * guideFrame.columns);
    this.sprite.setOrigin(0.5, 1);
    this.arrow = scene.add.graphics();
    this.place(false);
  }

  update(deltaMs: number, hero: Point, target?: Point): void {
    if (this.leaving) return;
    this.time += deltaMs;
    const [dx, dy] = [hero.x - this.ground.x, hero.y + 3 - this.ground.y];
    const distance = Math.hypot(dx, dy);
    const moving = distance > NEAR + 2;
    if (moving) {
      const step = (distance - NEAR) * Math.min(1, deltaMs / 190);
      this.ground.x += (dx / distance) * step;
      this.ground.y += (dy / distance) * step;
    }
    if (Math.abs(dx) > 5) this.sprite.setFlipX(dx < 0);
    this.place(moving);
    this.point(hero, target);
  }

  setVisible(visible: boolean): void {
    for (const part of [this.sprite, this.shadow, this.glow, this.arrow]) part.setVisible(visible);
  }

  get position(): Point {
    return { ...this.ground };
  }

  /** Fica de pé onde mandaram, tremendo inteiro. */
  tremble(): void {
    this.leaving = true;
    const { x } = this.sprite;
    this.scene.tweens.add({
      targets: this.sprite,
      x: { from: x - 1, to: x + 1 },
      duration: 42,
      yoyo: true,
      repeat: -1,
    });
  }

  /** Muda de lugar sem brilho nenhum. */
  appearAt(to: Point): void {
    this.leaving = true;
    Object.assign(this.ground, to);
    this.arrow.clear();
    this.setVisible(true);
    this.place(false);
  }

  squash(): void {
    this.scene.tweens.add({
      targets: this.sprite,
      scaleY: { from: 0.25, to: 1 },
      scaleX: { from: 1.7, to: 1 },
      duration: 900,
      ease: 'Elastic.easeOut',
    });
  }

  /** Reaparece ao lado de alguém. */
  comeTo({ x, y }: Point): void {
    Object.assign(this.ground, { x: x - NEAR - 4, y: y + 3 });
    this.arrow.clear();
    this.setVisible(true);
    this.place(false);
    playSparks(this.scene, this.sprite, LIGHTS, 16, y + 20);
  }

  /** Anda sozinho até um ponto, no meio de uma cena. */
  async walkTo(to: Point): Promise<void> {
    this.leaving = true;
    this.arrow.clear();
    const from = { ...this.ground };
    this.sprite.setFlipX(to.x < from.x);
    await new Promise<void>((resolve) => {
      this.scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: Math.hypot(to.x - from.x, to.y - from.y) * 14,
        onUpdate: (tween) => {
          const t = tween.getValue() ?? 1;
          this.time += 16;
          this.ground.x = from.x + (to.x - from.x) * t;
          this.ground.y = from.y + (to.y - from.y) * t;
          this.place(true);
        },
        onComplete: () => resolve(),
      });
    });
    this.place(false);
    this.leaving = false;
  }

  private place(moving: boolean): void {
    const { x, y } = this.ground;
    const { flies } = this.kind;
    this.lift = flies ? 13 + Math.sin(this.time / 330) * 3 : 0;
    const blinking = this.time % 3100 < 150;
    const beat = moving || flies ? Math.floor(this.time / (moving ? 110 : 170)) % 2 : +blinking;
    const frame = (moving || flies ? 2 : 0) + beat;
    const hop = moving && !flies ? beat * 2 : 0;
    this.sprite
      .setFrame(this.row * guideFrame.columns + frame)
      .setPosition(Math.round(x), Math.round(y - this.lift - hop))
      .setDepth(y);
    this.shadow.setPosition(Math.round(x), Math.round(y));
    this.glow.setPosition(x, y - this.lift - 9).setDepth(y - 1);
  }

  /** Setinha dourada em volta do jogador, na direção do próximo passo. */
  private point(hero: Point, target: Point | undefined): void {
    this.arrow.clear();
    if (!target) return;
    const from = { x: hero.x, y: hero.y - 13 };
    const [dx, dy] = [target.x - from.x, target.y - from.y];
    if (Math.hypot(dx, dy) < POINT_FROM) return;
    const angle = Math.atan2(dy, dx);
    const reach = 34 + Math.sin(this.time / 170) * 2.5;
    const at = (along: number, side: number) => ({
      x: Math.round(from.x + Math.cos(angle) * along - Math.sin(angle) * side),
      y: Math.round(from.y + Math.sin(angle) * along + Math.cos(angle) * side),
    });
    const draw = (color: number, grow: number) => {
      const [tip, left, right] = [
        at(reach + 7 + grow, 0),
        at(reach - grow, -5 - grow),
        at(reach - grow, 5 + grow),
      ];
      this.arrow.fillStyle(color, 1).fillTriangle(tip.x, tip.y, left.x, left.y, right.x, right.y);
    };
    this.arrow.setDepth(hero.y + 60);
    draw(0x241b45, 2);
    draw(0xffd34d, 0);
  }

  destroy(): void {
    for (const part of [this.sprite, this.shadow, this.glow, this.arrow]) part.destroy();
  }
}
