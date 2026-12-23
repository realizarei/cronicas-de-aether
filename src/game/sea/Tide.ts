import type * as Phaser from 'phaser';
import { isSwimming, type TidePhase, type TideState, tideAt } from '@/core/sea/tide';
import { playSound } from '@/shared/audio/playSound';
import { pixelTexture } from '../effects/textures';
import { FOAM_COLORS, seaArt } from './art';

const DEEPEST = 0.6;
const GAUGE = { x: 462, y: 96, width: 12, height: 64 };

/** A água que cobre e descobre tudo, com a tábua de maré no canto da tela. */
export class Tide {
  /** Acima do chão e abaixo de quem anda. */
  static readonly DEPTH = 0.6;
  private state: TideState;
  private readonly water: Phaser.GameObjects.TileSprite;
  private readonly glints: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly gauge: Phaser.GameObjects.Graphics;

  constructor(
    scene: Phaser.Scene,
    area: { width: number; height: number },
    /** Até onde a praia fica seca. */
    top: number,
    front: number,
    private time = 0,
    private readonly onTurn: (phase: TidePhase) => void = () => {},
  ) {
    this.state = tideAt(time);
    this.water = scene.add
      .tileSprite(0, top, area.width, area.height - top, seaArt('water'))
      .setOrigin(0)
      .setDepth(Tide.DEPTH);
    this.glints = scene.add
      .particles(0, 0, pixelTexture(scene), {
        x: { min: 0, max: area.width },
        y: { min: top + 10, max: area.height },
        lifespan: { min: 600, max: 1500 },
        alpha: { values: [0, 0.9, 0] },
        scaleX: { min: 2, max: 8 },
        scaleY: 1,
        tint: FOAM_COLORS,
        frequency: 14,
        quantity: 2,
      })
      .setDepth(Tide.DEPTH + 0.05);
    this.gauge = scene.add
      .graphics()
      .setScrollFactor(0)
      .setDepth(front + 4);
    this.draw();
  }

  get level(): number {
    return this.state.level;
  }

  get phase(): TidePhase {
    return this.state.phase;
  }

  get isHigh(): boolean {
    return isSwimming(this.state.level);
  }

  update(deltaMs: number): void {
    const before = this.state.phase;
    this.time += deltaMs;
    this.state = tideAt(this.time);
    this.water.tilePositionX += deltaMs * 0.008;
    this.water.tilePositionY += deltaMs * 0.004 + Math.sin(this.time / 900) * 0.05;
    if (this.state.phase !== before) {
      if (this.state.phase === 'falling' || this.state.phase === 'rising') playSound('wave');
      this.onTurn(this.state.phase);
    }
    this.draw();
  }

  private draw(): void {
    const { level, left, phase } = this.state;
    this.water.setAlpha(level * DEEPEST);
    this.glints.setAlpha(level);
    const { x, y, width, height } = GAUGE;
    const full = Math.round((height - 4) * level);
    const top = y + height - 2 - full;
    this.gauge
      .clear()
      .fillStyle(0x120d30, 0.85)
      .fillRect(x - 2, y - 2, width + 4, height + 4)
      .fillStyle(0xf3e3c0)
      .fillRect(x, y, width, height)
      .fillStyle(0x3fc4cf)
      .fillRect(x + 2, top, width - 4, full)
      .fillStyle(0xffffff)
      .fillRect(x + 2, top, width - 4, full ? 2 : 0);
    // Um risquinho anda até a hora de a maré virar.
    if (phase === 'full' || phase === 'dry')
      this.gauge
        .fillStyle(left < 0.25 ? 0xf2695f : 0xffc861)
        .fillRect(x - 6, y + Math.round((height - 4) * (phase === 'full' ? 1 - left : left)), 5, 4);
  }
}
