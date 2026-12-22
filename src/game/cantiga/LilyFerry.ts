import type * as Phaser from 'phaser';
import type { Ferry, FerryEnd } from '@/content/maps/cantiga';
import type { Point } from '@/core/movement/ellipse';
import { playSparks } from '../combat/combatEffects';

/** Pixels por segundo. Devagar de propósito: é para olhar o lago. */
const SPEED = 74;
const BOARD = 13;
const CALL = 46;
const FOAM = [0xffffff, 0xffe3b0, 0xf79a86];
const FOAM_EVERY = 110;

/** Folha gigante que leva o jogador de uma margem à outra, e vem buscar quem espera. */
export class LilyFerry {
  private readonly image: Phaser.GameObjects.Image;
  private side: 0 | 1 = 0;
  private armed = false;
  private moving = false;
  private foam = 0;
  private time = Math.random() * 1000;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly ferry: Ferry,
    texture: string,
  ) {
    const { x, y } = this.end;
    this.image = scene.add.image(x, y, texture).setDepth(2);
  }

  /** Onde ela está parada, ou nada se estiver no meio do lago. */
  get dock(): FerryEnd | undefined {
    return this.moving ? undefined : this.end;
  }

  private get end(): FerryEnd {
    return this.ferry.ends[this.side];
  }

  update(deltaMs: number, hero: Point): 'board' | undefined {
    if (this.moving) return undefined;
    this.time += deltaMs;
    this.image.y = Math.round(this.end.y + Math.sin(this.time / 700));
    const other = this.ferry.ends[this.side === 0 ? 1 : 0];
    if (Math.hypot(hero.x - other.shore.x, hero.y - other.shore.y) < CALL) {
      void this.glide(() => {});
      return undefined;
    }
    const inside = Math.hypot(hero.x - this.end.x, (hero.y - this.end.y) * 1.4) < BOARD;
    if (!inside) this.armed = true;
    if (!inside || !this.armed) return undefined;
    this.armed = false;
    return 'board';
  }

  /** Desliza até a outra margem, contando a cada quadro onde está. */
  glide(onMove: (at: Point) => void): Promise<void> {
    const from = this.end;
    this.side = this.side === 0 ? 1 : 0;
    const to = this.end;
    this.moving = true;
    return new Promise((resolve) => {
      this.scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: (Math.hypot(to.x - from.x, to.y - from.y) / SPEED) * 1000,
        ease: 'Sine.easeInOut',
        onUpdate: (tween) => {
          const k = tween.getValue() ?? 1;
          const at = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k };
          this.image.setPosition(Math.round(at.x), Math.round(at.y));
          this.leaveWake(at);
          onMove(at);
        },
        onComplete: () => {
          this.moving = false;
          this.armed = false;
          resolve();
        },
      });
    });
  }

  private leaveWake({ x, y }: Point): void {
    const { now } = this.scene.time;
    if (now - this.foam < FOAM_EVERY) return;
    this.foam = now;
    playSparks(this.scene, { x: x + (Math.random() - 0.5) * 50, y: y + 14 }, FOAM, 2, 1);
  }
}
