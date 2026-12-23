import * as Phaser from 'phaser';
import { AZHAR } from '@/content/maps/azhar';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import type { Target } from '../combat/target';

const WARN_MS = 950;
const SWEEP_MS = 2300;
const LENGTH = 560;
const HALF = 11;
const DAMAGE = 36;
const AGAIN_MS = 800;
/** De onde até onde o feixe varre, em radianos abaixo da horizontal. */
const SWEEP = { from: 0.06, to: 0.5 };

/** O olhar de Azhar: o olho bom solta um feixe de sol que varre o rosto. */
export class Gaze {
  private time = 0;
  /** Uma vez de cima para baixo, outra de baixo para cima. */
  private isRising = false;
  private immune = 0;
  private wasSweeping = false;
  private readonly drawing: Phaser.GameObjects.Graphics;

  constructor(
    scene: Phaser.Scene,
    private readonly hero: Target,
    front: number,
  ) {
    this.drawing = scene.add.graphics().setDepth(front).setBlendMode(Phaser.BlendModes.ADD);
  }

  update(deltaMs: number, restMs: number | null): void {
    this.drawing.clear();
    this.immune = Math.max(0, this.immune - deltaMs);
    if (restMs === null) {
      this.time = 0;
      return;
    }
    this.time += deltaMs;
    const now = this.time - restMs;
    if (now < 0) return;
    const eye = AZHAR.eyes[0];
    if (!eye) return;
    const k = Math.max(0, (now - WARN_MS) / SWEEP_MS);
    if (k >= 1) {
      this.time = 0;
      this.isRising = !this.isRising;
      this.wasSweeping = false;
      return;
    }
    const share = this.isRising ? 1 - k : k;
    const angle = SWEEP.from + (SWEEP.to - SWEEP.from) * share;
    const end = { x: eye.x + Math.cos(angle) * LENGTH, y: eye.y + Math.sin(angle) * LENGTH };
    if (now < WARN_MS) {
      const blink = 0.25 + Math.abs(Math.sin(now / 80)) * 0.4;
      this.line(eye, end, 3, 0xffe07a, blink);
      return;
    }
    if (!this.wasSweeping) {
      this.wasSweeping = true;
      playSound('gate');
    }
    this.line(eye, end, HALF * 3.4, 0xff9f40, 0.2);
    this.line(eye, end, HALF * 2, 0xffd05a, 0.5);
    this.line(eye, end, HALF * 0.8, 0xffffff, 0.95);
    this.burn(eye, end);
  }

  clear(): void {
    this.drawing.clear();
    this.time = 0;
  }

  private line(from: Point, to: Point, width: number, color: number, alpha: number): void {
    this.drawing.lineStyle(width, color, alpha).lineBetween(from.x, from.y, to.x, to.y);
  }

  private burn(from: Point, to: Point): void {
    if (this.immune || !this.hero.alive) return;
    const { x, y } = this.hero.center;
    const [dx, dy] = [to.x - from.x, to.y - from.y];
    const k = ((x - from.x) * dx + (y - from.y) * dy) / (dx * dx + dy * dy);
    if (k < 0 || k > 1) return;
    const near = { x: from.x + dx * k, y: from.y + dy * k };
    if (Math.hypot(x - near.x, y - near.y) > HALF + 6) return;
    this.immune = AGAIN_MS;
    this.hero.hurt({ damage: DAMAGE, critical: false, from: near, knockback: 120 });
  }
}
