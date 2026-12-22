import * as Phaser from 'phaser';
import { OASIS, OASIS_PROPS } from '@/content/maps/oasis';
import type { Point } from '@/core/movement/ellipse';
import { addGlow } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { oasisArt, WATER_COLORS } from './art';

const DARK = 0x9a8ee6;
const LAMP = 0xffb060;
const WATER_ALPHA = 0.22;
const DUSK_MS = 2600;

/** A noite da festa e o dedo de água que chega com ela. Depois da festa, os dois ficam. */
export class Dusk {
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly front: number,
  ) {}

  /** Escurece e acende as lanternas. Com `ms` zero, já aparece assim. */
  fall(ms = DUSK_MS): void {
    const { scene, front } = this;
    const veil = scene.add
      .rectangle(0, 0, OASIS.width, OASIS.height, DARK)
      .setOrigin(0)
      .setBlendMode(Phaser.BlendModes.MULTIPLY)
      .setDepth(front - 2)
      .setAlpha(0);
    const lights = OASIS_PROPS.flatMap(({ kind, x, y }) => {
      const spots: [Point, number][] = [];
      if (kind === 'pole') spots.push([{ x: x - 8, y: y - 47 }, 46], [{ x: x + 8, y: y - 47 }, 46]);
      if (kind.startsWith('house')) spots.push([{ x, y: y - 52 }, 62]);
      if (kind === 'ship') spots.push([{ x: x + 72, y: y - 74 }, 60], [{ x, y: y - 26 }, 110]);
      return spots.map(([at, radius]) =>
        addGlow(scene, at.x, at.y, { radius, alpha: 0, depth: front - 1, color: LAMP }),
      );
    });
    if (ms) {
      scene.tweens.add({ targets: veil, alpha: 1, duration: ms });
      scene.tweens.add({ targets: lights, alpha: 0.6, delay: ms * 0.5, duration: ms * 0.6 });
    } else {
      veil.setAlpha(1);
      for (const light of lights) light.setAlpha(0.6);
    }
  }

  /** A água sobe devagar sobre o sal e fica brilhando. */
  flood(ms = 4200): void {
    const { scene } = this;
    const water = scene.add
      .image(0, 0, oasisArt('water'))
      .setOrigin(0)
      .setDepth(0.8)
      .setAlpha(ms ? 0 : WATER_ALPHA);
    if (ms) scene.tweens.add({ targets: water, alpha: WATER_ALPHA, duration: ms });
    scene.tweens.add({
      targets: water,
      x: 3,
      y: 2,
      duration: 2300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    const { x, y, rx, ry } = OASIS.mirror;
    scene.add
      .particles(0, 0, pixelTexture(scene), {
        x: { min: x - rx * 0.8, max: x + rx * 0.8 },
        y: { min: y - ry * 0.75, max: y + ry * 0.75 },
        lifespan: { min: 600, max: 1500 },
        alpha: { values: [0, 1, 0] },
        scaleX: { min: 2, max: 8 },
        scaleY: 1,
        tint: WATER_COLORS,
        frequency: 26,
      })
      .setDepth(this.front - 1.5);
  }
}
