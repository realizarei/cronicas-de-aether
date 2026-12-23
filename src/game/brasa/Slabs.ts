import type * as Phaser from 'phaser';
import { CRATER, SLABS } from '@/content/maps/brasaforte';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { playSparks } from '../combat/combatEffects';
import { brasaArt, LAVA_COLORS } from './art';

const TIMES = { every: 2500, hot: 1500, sunk: 4300, rise: 600 };
/** Quantas placas podem estar fora ao mesmo tempo. */
const MOST = 6;
const { rx, ry } = CRATER.slab;

type State = 'solid' | 'hot' | 'sunk' | 'rise';
interface Slab {
  at: Point;
  image: Phaser.GameObjects.Image;
  state: State;
  timer: number;
}

/** O chão da cratera. Depois da virada, some em pedaços. */
export class Slabs {
  private readonly slabs: Slab[];
  private next = 1200;
  isBreaking = false;

  constructor(private readonly scene: Phaser.Scene) {
    this.slabs = SLABS.map((at) => ({
      at,
      image: scene.add.image(at.x, at.y + 10, brasaArt('slab')).setDepth(0.2 + at.y / 10000),
      state: 'solid' as State,
      timer: 0,
    }));
  }

  /** Se dá para pisar ali. */
  isSafe({ x, y }: Point): boolean {
    return this.slabs.some(
      ({ at, state }) =>
        (state === 'solid' || state === 'hot') &&
        Math.hypot((x - at.x) / rx, (y - at.y) / ry) < 1.03,
    );
  }

  nearest({ x, y }: Point): Point {
    const firm = this.slabs.filter(({ state }) => state === 'solid');
    const [best] = firm.sort(
      (a, b) => Math.hypot(a.at.x - x, a.at.y - y) - Math.hypot(b.at.x - x, b.at.y - y),
    );
    return best?.at ?? CRATER.spawn;
  }

  update(deltaMs: number, hero: Point): void {
    for (const slab of this.slabs) this.age(slab, deltaMs);
    if (!this.isBreaking) return;
    this.next -= deltaMs;
    if (this.next > 0) return;
    this.next = TIMES.every;
    const out = this.slabs.filter(({ state }) => state !== 'solid').length;
    const firm = this.slabs.filter(({ state }) => state === 'solid');
    // Uma embaixo do jogador, para ninguém ficar parado, e outra em qualquer lugar.
    const under = firm.find(({ at }) => Math.hypot((hero.x - at.x) / rx, (hero.y - at.y) / ry) < 1);
    const other = firm[Math.floor(Math.random() * firm.length)];
    for (const slab of new Set([under, other])) if (slab && out + 2 <= MOST) this.heat(slab);
  }

  /** Acabou: tudo firme de novo. */
  calm(): void {
    this.isBreaking = false;
    for (const slab of this.slabs) {
      this.scene.tweens.killTweensOf(slab.image);
      slab.state = 'solid';
      slab.image
        .setTexture(brasaArt('slab'))
        .setPosition(slab.at.x, slab.at.y + 10)
        .setAlpha(1);
    }
  }

  private heat(slab: Slab): void {
    slab.state = 'hot';
    slab.timer = TIMES.hot;
    slab.image.setTexture(brasaArt('slab-hot'));
    playSound('warn');
  }

  private age(slab: Slab, deltaMs: number): void {
    if (slab.state === 'solid') return;
    slab.timer -= deltaMs;
    const { image, at } = slab;
    if (slab.state === 'hot') {
      image.setX(at.x + (Math.random() - 0.5) * 2.4);
      if (slab.timer > 0) return;
      slab.state = 'sunk';
      slab.timer = TIMES.sunk;
      playSound('sink');
      playSparks(this.scene, at, LAVA_COLORS, 26, at.y);
      this.scene.tweens.add({ targets: image, y: at.y + 34, alpha: 0, duration: 420 });
    } else if (slab.state === 'sunk' && slab.timer <= 0) {
      slab.state = 'rise';
      slab.timer = TIMES.rise;
      image.setTexture(brasaArt('slab')).setX(at.x);
      this.scene.tweens.add({ targets: image, y: at.y + 10, alpha: 1, duration: TIMES.rise });
    } else if (slab.state === 'rise' && slab.timer <= 0) slab.state = 'solid';
  }
}
