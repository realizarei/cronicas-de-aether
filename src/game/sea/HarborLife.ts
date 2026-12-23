import type * as Phaser from 'phaser';
import { playSparks } from '../combat/combatEffects';
import { FOAM_COLORS, seaArt } from './art';

const FRAME = { frameWidth: 28, frameHeight: 24 };
const GULLS = 6;

interface Gull {
  bird: Phaser.GameObjects.Sprite;
  shadow: Phaser.GameObjects.Ellipse;
  turn: number;
  speed: number;
  wide: number;
  x: number;
  y: number;
}

/** O porto acordado: gaivotas em roda, peixes pulando e bandeirinhas. */
export class HarborLife {
  private readonly gulls: Gull[];
  private time = 0;
  private nextLeap = 900;

  static preload(scene: Phaser.Scene): void {
    scene.load.image(seaArt('bunting'), 'assets/sea/bunting.png');
    for (const name of ['gull', 'leap'])
      scene.load.spritesheet(seaArt(name), `assets/sea/${name}.png`, FRAME);
  }

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly area: { width: number; height: number },
    front: number,
  ) {
    this.gulls = Array.from({ length: GULLS }, (_, i) => ({
      bird: scene.add.sprite(0, 0, seaArt('gull')).setDepth(front - 1),
      shadow: scene.add.ellipse(0, 0, 14, 6, 0x16234a, 0.28).setDepth(1),
      turn: i * 1.9,
      speed: 0.00022 + (i % 3) * 0.00007,
      wide: 90 + i * 34,
      x: area.width * (0.25 + ((i * 0.37) % 0.55)),
      y: area.height * (0.2 + ((i * 0.29) % 0.6)),
    }));
  }

  /** Bandeirinhas de um ponto a outro. */
  hang(x: number, y: number, depth: number): void {
    const flags = this.scene.add.image(x, y, seaArt('bunting')).setOrigin(0.5, 0).setDepth(depth);
    this.scene.tweens.add({
      targets: flags,
      scaleY: 0.86,
      angle: { from: -0.8, to: 0.8 },
      duration: 1300 + (x % 5) * 120,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  update(deltaMs: number): void {
    this.time += deltaMs;
    for (const [i, gull] of this.gulls.entries()) {
      const a = gull.turn + this.time * gull.speed;
      const x = gull.x + Math.cos(a) * gull.wide;
      const y = gull.y + Math.sin(a) * gull.wide * 0.6;
      // Bate asa, depois plana.
      const flaps = Math.sin(this.time / 1400 + i * 2) > -0.2;
      gull.bird
        .setPosition(Math.round(x), Math.round(y - 74))
        .setFrame(flaps ? Math.floor(this.time / 110 + i) % 4 : 1)
        .setAngle(Math.cos(a) * 14);
      gull.shadow.setPosition(x, y);
    }
    this.nextLeap -= deltaMs;
    if (this.nextLeap > 0) return;
    this.nextLeap = 1500 + Math.random() * 2600;
    this.leap();
  }

  private leap(): void {
    const { scrollX, scrollY, width, height } = this.scene.cameras.main;
    const from = {
      x: scrollX + 30 + Math.random() * (width - 80),
      y: scrollY + 60 + Math.random() * (height - 90),
    };
    if (from.x > this.area.width - 40) return;
    const fish = this.scene.add.sprite(from.x, from.y, seaArt('leap'), 0).setDepth(0.62);
    playSparks(this.scene, from, FOAM_COLORS, 5, 0.63);
    this.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 620,
      onUpdate: (tween) => {
        const k = tween.getValue() ?? 1;
        fish
          .setPosition(from.x + k * 38, from.y - Math.sin(k * Math.PI) * 26)
          .setFrame(Math.min(4, Math.floor(k * 5)));
      },
      onComplete: () => {
        playSparks(this.scene, { x: from.x + 38, y: from.y }, FOAM_COLORS, 8, 0.63);
        fish.destroy();
      },
    });
  }
}
