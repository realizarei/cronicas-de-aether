import type * as Phaser from 'phaser';
import { STOPS, type StopId, TRACKS } from '@/content/maps/mine';
import { directionFromVector } from '@/core/movement/direction';
import type { Point } from '@/core/movement/ellipse';
import { pointAlong, smoothTrack } from '@/core/movement/track';
import { playSound } from '@/shared/audio/playSound';
import { playSparks } from '../combat/combatEffects';
import type { Hero } from '../entities/Hero';
import { FIRE_COLORS, mineArt } from './art';

const RIDE_MS = 2900;
/** Vazio, o carrinho vem mais depressa. */
const CALL_MS = 1500;
const CLACK_MS = 190;
/** O herói fica um pouco atrás da borda da frente. */
const SEAT = 9;

const LINES = { ilha: smoothTrack(TRACKS.ilha), fundo: smoothTrack(TRACKS.fundo) };

/** O carrinho que atravessa o abismo. */
export class Cart {
  private readonly back: Phaser.GameObjects.Image;
  private readonly front: Phaser.GameObjects.Image;
  private position: Point;

  constructor(
    private readonly scene: Phaser.Scene,
    public stop: StopId,
  ) {
    this.back = scene.add.image(0, 0, mineArt('cart-back')).setOrigin(0.5, 1);
    this.front = scene.add.image(0, 0, mineArt('cart-front')).setOrigin(0.5, 1);
    this.position = STOPS[stop].cart;
    this.place(this.position);
  }

  get at(): Point {
    return this.position;
  }

  /** Vai até a outra parada, com o herói dentro ou sozinho. */
  async travel(to: StopId, hero?: Hero): Promise<void> {
    const from = this.stop;
    const isBack = to === 'mirante';
    const line = LINES[(isBack ? from : to) as keyof typeof LINES];
    let clack = 0;
    let last = this.position;
    await new Promise<void>((resolve) => {
      this.scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: hero ? RIDE_MS : CALL_MS,
        ease: 'Sine.easeInOut',
        onUpdate: (tween) => {
          const k = tween.getValue() ?? 1;
          const point = pointAlong(line, isBack ? 1 - k : k);
          const [dx, dy] = [point.x - last.x, point.y - last.y];
          this.place(point);
          if (hero && Math.hypot(dx, dy) > 0.4) hero.face(directionFromVector(dx, dy) ?? 'down');
          hero?.setPosition(point.x, point.y - SEAT);
          if (tween.elapsed - clack > CLACK_MS) {
            clack = tween.elapsed;
            playSound('rail');
            playSparks(this.scene, { x: point.x, y: point.y - 3 }, FIRE_COLORS, 3, point.y + 3);
          }
          last = point;
        },
        onComplete: () => resolve(),
      });
    });
    this.stop = to;
    this.place(STOPS[to].cart);
  }

  private place(point: Point): void {
    this.position = point;
    const x = Math.round(point.x);
    const y = Math.round(point.y);
    this.back.setPosition(x, y).setDepth(y - SEAT - 1);
    this.front.setPosition(x, y).setDepth(y + 1);
  }
}
