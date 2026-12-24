import type * as Phaser from 'phaser';
import type { Npc } from '@/content/npcs/types';
import { SAND } from '@/content/vitralia';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addPulse, GOLD } from '../effects/light';
import { Villager } from '../entities/Villager';
import { GLASS_COLORS, SAND_COLORS, vitraliaArt } from './art';
import { isOnSide, judgeBlow, nextSide, type SandState } from './sandRules';

/** Golpes muito juntos são o mesmo golpe. */
const SAME_BLOW = 260;

const DOT = { down: [0, 3], left: [-21, -22], right: [21, -22], up: [0, -55] } as const;

/** Uma vitrine que se enche de areia, com alguém querido dentro. */
export class SandCase implements Target {
  readonly radius = 17;
  readonly state: SandState = { sand: 0, hits: 0, side: 'down', dim: SAND.dimMs };
  isOpen = false;
  private other: SandCase | undefined;
  private since = 0;
  private time = 0;
  private readonly glass: Phaser.GameObjects.Sprite;
  private readonly fill: Phaser.GameObjects.Graphics;
  private readonly light: Phaser.GameObjects.Graphics;
  readonly person: Villager;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hero: Target,
    readonly at: Point,
    npc: Npc,
  ) {
    this.person = new Villager(scene, { ...npc, x: at.x, y: at.y - 8 });
    this.person.setDepth(at.y - 2);
    this.fill = scene.add.graphics().setDepth(at.y - 1);
    this.glass = scene.add
      .sprite(at.x, at.y + 2, vitraliaArt('case'), 0)
      .setOrigin(0.5, 1)
      .setDepth(at.y);
    this.light = scene.add.graphics().setDepth(at.y + 60);
    playSparks(scene, at, GLASS_COLORS, 30, at.y + 4);
  }

  /** A vitrine que racha quando se bate errado nesta. */
  pair(other: SandCase): void {
    this.other = other;
  }

  get center(): Point {
    return { x: this.at.x, y: this.at.y - 22 };
  }

  get alive(): boolean {
    return !this.isOpen;
  }

  hurt(): void {
    if (this.isOpen || this.since < SAME_BLOW) return;
    this.since = 0;
    const { x, y } = this.hero.center;
    // O pé do herói em relação ao pé da vitrine.
    const foot = { x: this.at.x, y: this.at.y - 4 };
    const blow = judgeBlow(this.state, isOnSide({ x, y: y + 13 }, foot, this.state.side));
    if (blow === 'ignored') return;
    if (blow === 'cracks') {
      this.other?.crack();
      return;
    }
    this.state.hits += 1;
    this.state.sand = Math.max(0, this.state.sand - SAND.relief);
    this.state.side = nextSide(this.state.side);
    this.state.dim = SAND.dimMs;
    playSound('clink');
    floatText(this.scene, { x: this.at.x, y: this.at.y - 56 }, 'Isso!', '#ffe0a0', true);
    addPulse(this.scene, this.at.x, this.at.y - 22, {
      radius: 34,
      depth: this.at.y + 2,
      color: GOLD,
    });
    this.glass.setFrame(this.state.hits >= 2 ? 3 : 2);
    if (this.state.hits >= SAND.hits) this.open();
  }

  /** A outra levou a pancada errada: entra mais areia. */
  crack(): void {
    if (this.isOpen) return;
    this.state.sand = Math.min(1, this.state.sand + SAND.wrong);
    playSound('shatter');
    playSparks(this.scene, this.center, SAND_COLORS, 14, this.at.y + 4);
    floatText(this.scene, { x: this.at.x, y: this.at.y - 56 }, 'Rachou!', '#ff8a7a', true);
    this.scene.cameras.main.shake(160, 0.005);
  }

  /** Devolve verdadeiro quando a areia transborda. */
  update(deltaMs: number): boolean {
    this.time += deltaMs;
    this.since += deltaMs;
    this.draw();
    if (this.isOpen) return false;
    this.state.dim -= deltaMs;
    this.state.sand = Math.min(1, this.state.sand + deltaMs / SAND.fillMs);
    if (this.state.sand < 1) return false;
    this.state.sand = SAND.drained;
    playSound('sand');
    return true;
  }

  private draw(): void {
    this.fill.clear();
    this.light.clear();
    if (this.isOpen) return;
    const { x, y } = this.at;
    const tall = Math.round(this.state.sand * 36);
    this.fill
      .fillStyle(0xd9b978, 0.92)
      .fillRect(x - 12, y - 5 - tall, 24, tall)
      .fillStyle(0xf3dfa6, 1)
      .fillRect(x - 12, y - 6 - tall, 24, 2)
      .fillRect(x - 1, y - 43, 2, 38 - tall);
    const [dx, dy] = DOT[this.state.side];
    const lit = this.state.dim <= 0;
    const beat = 3 + Math.sin(this.time / 130);
    this.light
      .fillStyle(lit ? 0xffd166 : 0x54998f, lit ? 0.35 : 0.2)
      .fillCircle(x + dx, y + dy, lit ? beat + 4 : 4)
      .fillStyle(lit ? 0xfff3b0 : 0x7cc6b8, 1)
      .fillCircle(x + dx, y + dy, lit ? beat : 2);
  }

  private open(): void {
    this.isOpen = true;
    this.glass.setFrame(1);
    playSound('shatter');
    playSparks(this.scene, this.center, GLASS_COLORS, 36, this.at.y + 4);
    playSparks(this.scene, this.at, SAND_COLORS, 24, this.at.y + 4);
    this.person.settleAt({ x: this.at.x, y: this.at.y + 14 });
    this.draw();
  }

  destroy(): void {
    this.glass.destroy();
    this.fill.destroy();
    this.light.destroy();
    this.person.leave();
  }
}
