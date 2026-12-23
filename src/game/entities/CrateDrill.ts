import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { floatText, playSparks, SQUASH } from '../combat/combatEffects';

const REACH = 26;
const PAUSE_MS = 1000;
const WARN_MS = 1500;
const FALL_MS = 300;
const SKY = 190;
const WOOD = [0xf3d6a2, 0xcc9c69, 0x8b5b3a];

/** Exercício de esquiva: um caixote cai onde o jogador estava, com o mesmo aviso dos chefes. */
export class CrateDrill {
  private readonly mark: Phaser.GameObjects.Graphics;
  private readonly crate: Phaser.GameObjects.Image;
  private spot: Point | undefined;
  private timer = PAUSE_MS;

  constructor(
    private readonly scene: Phaser.Scene,
    texture: string,
    private readonly onDodge: () => void,
  ) {
    this.mark = scene.add.graphics().setDepth(2);
    this.crate = scene.add.image(0, 0, texture).setOrigin(0.5, 1).setVisible(false);
  }

  update(deltaMs: number, hero: Point): void {
    this.timer -= deltaMs;
    if (!this.spot) {
      if (this.timer > 0) return;
      this.spot = { x: hero.x, y: hero.y };
      this.timer = WARN_MS;
      playSound('warn');
    }
    const { x, y } = this.spot;
    const size = REACH * 2;
    const closing = size * (1 + (Math.max(0, this.timer) / WARN_MS) * 0.9);
    this.mark
      .clear()
      .fillStyle(0xff6a5a, 0.28)
      .fillEllipse(x, y, size, size * SQUASH)
      .lineStyle(2, 0xff6a5a, 0.95)
      .strokeEllipse(x, y, size, size * SQUASH)
      .lineStyle(1, 0xff6a5a, 0.7)
      .strokeEllipse(x, y, closing, closing * SQUASH);
    const height = SKY * Math.max(0, this.timer / FALL_MS);
    this.crate
      .setVisible(this.timer < FALL_MS)
      .setPosition(x, y + 4 - height)
      .setDepth(y + 1);
    if (this.timer <= 0) this.land(hero);
  }

  private land(hero: Point): void {
    const { scene, spot } = this;
    if (!spot) return;
    this.spot = undefined;
    this.timer = PAUSE_MS;
    this.mark.clear();
    this.crate.setVisible(false);
    playSound('stomp');
    scene.cameras.main.shake(140, 0.004);
    playSparks(scene, spot, WOOD, 20, spot.y + 4);
    const above = { x: hero.x, y: hero.y - 36 };
    if (Math.hypot(hero.x - spot.x, (hero.y - spot.y) / SQUASH) > REACH) {
      floatText(scene, above, 'Boa!', '#9dff8a');
      this.onDodge();
    } else floatText(scene, above, 'Pegou! De novo.', '#ff9fb4');
  }

  destroy(): void {
    this.mark.destroy();
    this.crate.destroy();
  }
}
