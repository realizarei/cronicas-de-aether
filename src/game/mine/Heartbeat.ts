import * as Phaser from 'phaser';
import type { Vent } from '@/content/maps/mine';
import { BURST_MS, beatBetween, pulseAt, type VentPhase, ventPhase } from '@/core/rhythm/heartbeat';
import { playSound } from '@/shared/audio/playSound';
import { playSparks } from '../combat/combatEffects';
import { drawMark, FIRE_COLORS, mineArt } from './art';
import type { Fires } from './Fires';

const VENT_DAMAGE = 24;
const VENT_RADIUS = 17;

/** O coração debaixo da areia: acende as fendas da mina e faz os respiros cuspirem fogo. */
export class Heartbeat {
  /** Com o coração calmo, os respiros não acendem. */
  isAngry: boolean;
  /** 1 é o normal. Mais que isso, o coração dispara. */
  pace = 1;
  private time = 0;
  private readonly marks: Phaser.GameObjects.Graphics;
  private readonly phases: VentPhase[];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly veins: Phaser.GameObjects.Image,
    private readonly vents: readonly Vent[],
    private readonly fires: Fires,
    isAngry = true,
  ) {
    this.isAngry = isAngry;
    this.phases = vents.map(() => 'rest');
    veins.setBlendMode(Phaser.BlendModes.ADD).setDepth(1).setAlpha(0.12);
    for (const { x, y } of vents)
      scene.add
        .image(x, y + 9, mineArt('vent'))
        .setOrigin(0.5, 1)
        .setDepth(1);
    this.marks = scene.add.graphics().setDepth(2);
  }

  /** Quanto a luz está acesa agora, de 0 a 1. */
  get pulse(): number {
    return pulseAt(this.time);
  }

  update(deltaMs: number): void {
    this.beat(deltaMs);
    this.marks.clear();
    this.vents.forEach((vent, i) => {
      const phase = this.isAngry ? ventPhase(this.time, vent.turn) : 'rest';
      if (phase === 'warn') {
        drawMark(this.marks, vent.x, vent.y, VENT_RADIUS, 0.5 + Math.sin(this.time / 60) * 0.5);
        if (Math.random() < deltaMs / 90)
          playSparks(this.scene, { x: vent.x, y: vent.y - 4 }, FIRE_COLORS, 1, vent.y + 1);
      }
      if (phase === 'burst' && this.phases[i] !== 'burst')
        this.fires.light(vent, BURST_MS, VENT_DAMAGE);
      this.phases[i] = phase;
    });
  }

  /** Durante conversas o coração segue batendo, mas ninguém se queima. */
  settle(deltaMs: number): void {
    this.marks.clear();
    this.beat(deltaMs);
  }

  private beat(deltaMs: number): void {
    const before = this.time;
    this.time += deltaMs * this.pace;
    if (beatBetween(before, this.time)) playSound('heart');
    this.veins.setAlpha(0.1 + this.pulse * 0.5);
  }
}
