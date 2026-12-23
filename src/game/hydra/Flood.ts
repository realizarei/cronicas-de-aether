import type * as Phaser from 'phaser';
import { HYDRA_MAP } from '@/content/maps/hydra';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';

const TIMES = { inhale: 2900, hold: 620, wave: 1050 };
const PULL = [18, 60] as const;
const TOP = 150;

export interface FloodWorld {
  scene: Phaser.Scene;
  heroAt: () => Point;
  mouth: () => Point;
  drag: (to: Point, step: number) => void;
  isSheltered: () => boolean;
  /** Pegou alguém do lado de fora. */
  onDrown: () => void;
  onTide: (level: 0 | 1) => void;
  onDone: () => void;
}

/** Ela engole o mar inteiro e cospe de volta. Só dentro de uma boca vencida se escapa. */
export class Flood {
  private readonly drawing: Phaser.GameObjects.Graphics;
  private stage: keyof typeof TIMES = 'inhale';
  private time = 0;
  private hasPassed = false;

  constructor(
    private readonly world: FloodWorld,
    front: number,
  ) {
    this.drawing = world.scene.add.graphics().setDepth(front - 1);
    world.onTide(0);
    playSound('wind');
  }

  /** Falso quando a onda acabou. */
  update(deltaMs: number): boolean {
    this.time += deltaMs;
    const { scene, mouth, drag, isSheltered, heroAt, onDrown, onTide, onDone } = this.world;
    const k = Math.min(1, this.time / TIMES[this.stage]);
    this.drawing.clear();
    if (this.stage === 'inhale') {
      const to = mouth();
      if (!isSheltered()) drag(to, ((PULL[0] + (PULL[1] - PULL[0]) * k) * deltaMs) / 1000);
      this.drawing.lineStyle(2, 0xc9fff2, 0.55);
      for (let i = 0; i < 22; i++) {
        const angle = 0.2 + ((i * 0.618) % 1) * (Math.PI - 0.4);
        const far = 340 * (1 - ((this.time / 700 + i * 0.37) % 1)) + 40;
        const [c, s] = [Math.cos(angle), Math.sin(angle)];
        this.drawing.lineBetween(
          to.x + c * far,
          to.y + s * far,
          to.x + c * (far + 34),
          to.y + s * (far + 34),
        );
      }
    }
    if (this.stage === 'wave') {
      const y = TOP + (HYDRA_MAP.height - TOP) * k;
      this.drawing
        .fillStyle(0x3fc4cf, 0.72)
        .fillRect(0, TOP, HYDRA_MAP.width, y - TOP)
        .fillStyle(0xc9fff2, 0.95)
        .fillRect(0, y - 16, HYDRA_MAP.width, 10)
        .fillStyle(0xffffff, 1)
        .fillRect(0, y - 6, HYDRA_MAP.width, 7);
      for (let x = 0; x < HYDRA_MAP.width; x += 26)
        this.drawing.fillCircle(x + Math.sin(this.time / 50 + x) * 6, y, 9);
      if (!this.hasPassed && y > heroAt().y) {
        this.hasPassed = true;
        if (!isSheltered()) onDrown();
      }
    }
    if (k < 1) return true;
    this.time = 0;
    if (this.stage === 'inhale') {
      this.stage = 'hold';
      playSound('heart');
      return true;
    }
    if (this.stage === 'hold') {
      this.stage = 'wave';
      onTide(1);
      playSound('wave');
      playSound('stomp');
      scene.cameras.main.shake(1000, 0.014);
      return true;
    }
    this.drawing.destroy();
    onDone();
    return false;
  }

  clear(): void {
    this.drawing.destroy();
  }
}
