import * as Phaser from 'phaser';
import { SKYFALL } from '@/content/maps/altoraio';
import { TEMPEST } from '@/content/tempest';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { playSparks } from '../combat/combatEffects';
import { addGlow } from '../effects/light';
import type { HeroController } from '../systems/HeroController';
import { BOLT_COLORS, skyArt } from './art';
import type { Dragon } from './Dragon';

const COLUMN = { warnMs: 900, half: 22 };
const NODES: readonly Point[] = [
  { x: 96, y: 110 },
  { x: 624, y: 110 },
  { x: 150, y: 330 },
  { x: 570, y: 330 },
];
const REACH = 330;

interface Column {
  x: number;
  time: number;
}

/** Os raios do dragão: em pé, e depois de ilha em ilha, passando pelo corpo do jogador. */
export class Lightning {
  private columns: Column[] = [];
  private readonly bolts: Phaser.GameObjects.Graphics;
  private boltMs = 0;
  private readonly rocks: Phaser.GameObjects.Image[] = [];
  private isLinked = false;
  private linkIn = 2200;
  private warn = 0;
  private from: Point = NODES[0] ?? { x: 0, y: 0 };
  private turn = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly marks: Phaser.GameObjects.Graphics,
    private readonly hero: HeroController,
    private readonly dragon: Dragon,
  ) {
    this.bolts = scene.add
      .graphics()
      .setDepth(SKYFALL.height * 2)
      .setBlendMode(Phaser.BlendModes.ADD);
  }

  strike(xs: readonly number[]): void {
    this.columns.push(...xs.map((x, i) => ({ x, time: COLUMN.warnMs + i * 110 })));
  }

  /** As ilhas maiores param em volta e começam a se ligar. */
  link(): void {
    this.isLinked = true;
    for (const [i, node] of NODES.entries()) {
      const rock = this.scene.add
        .image(node.x, SKYFALL.height + 90, skyArt('firm'))
        .setScale(0.86)
        .setDepth(3);
      this.rocks.push(rock);
      addGlow(this.scene, node.x, node.y, { radius: 54, alpha: 0.45, depth: 2, color: 0x5aa8f0 });
      this.scene.tweens.add({
        targets: rock,
        y: node.y,
        duration: 1000,
        delay: i * 120,
        ease: 'Back.easeOut',
      });
    }
  }

  calm(): void {
    this.isLinked = false;
    this.columns = [];
    this.bolts.clear();
    for (const rock of this.rocks)
      this.scene.tweens.add({ targets: rock, y: -120, duration: 900, ease: 'Quad.easeIn' });
  }

  update(deltaMs: number): void {
    this.boltMs -= deltaMs;
    if (this.boltMs <= 0) this.bolts.clear();
    this.columns = this.columns.filter((column) => this.fall(column, deltaMs));
    if (this.isLinked) this.connect(deltaMs);
  }

  private fall(column: Column, deltaMs: number): boolean {
    column.time -= deltaMs;
    const k = 1 - Math.max(0, column.time) / COLUMN.warnMs;
    this.marks
      .fillStyle(0x9fe8ff, 0.08 + Math.max(0, k) * 0.2)
      .fillRect(column.x - COLUMN.half, 0, COLUMN.half * 2, SKYFALL.height);
    if (column.time > 0) return true;
    this.zap({ x: column.x, y: -10 }, { x: column.x, y: SKYFALL.height + 10 });
    if (Math.abs(this.hero.center.x - column.x) < COLUMN.half)
      this.hero.hurt({
        damage: TEMPEST.damage.strike,
        critical: false,
        from: { x: column.x, y: this.hero.center.y + 1 },
        knockback: 190,
      });
    return false;
  }

  /** O raio procura o jogador. Virado para o dragão, o corpo dele vira um fio. */
  private connect(deltaMs: number): void {
    const { center, facing } = this.hero;
    if (this.warn <= 0) {
      this.linkIn -= deltaMs;
      if (this.linkIn > 0 || this.dragon.isOpen) return;
      this.linkIn = TEMPEST.link.everyMs;
      this.warn = TEMPEST.link.warnMs;
      this.turn = (this.turn + 1 + Math.floor(Math.random() * 2)) % NODES.length;
      this.from = NODES[this.turn] ?? this.from;
      playSound('flicker');
      return;
    }
    this.warn -= deltaMs;
    const isAimed = this.isAimed;
    const k = 1 - Math.max(0, this.warn) / TEMPEST.link.warnMs;
    const color = isAimed ? 0xffe27a : 0x9fe8ff;
    this.marks
      .lineStyle(2 + k * 2, 0x9fe8ff, 0.35 + k * 0.5)
      .lineBetween(this.from.x, this.from.y, center.x, center.y)
      .lineStyle(isAimed ? 6 : 3, color, isAimed ? 0.85 : 0.5)
      .lineBetween(center.x, center.y, center.x + facing.x * REACH, center.y + facing.y * REACH)
      .strokeCircle(center.x, center.y, 20 + (1 - k) * 34);
    if (this.warn > 0) return;
    this.zap(this.from, center);
    if (isAimed) {
      this.zap(center, this.dragon.at, false);
      this.dragon.stun(TEMPEST.conduct, 'O raio achou o dragão!');
      return;
    }
    this.hero.hurt({
      damage: TEMPEST.damage.link,
      critical: false,
      from: this.from,
      knockback: 160,
    });
  }

  private get isAimed(): boolean {
    const { center, facing } = this.hero;
    const wanted = Math.atan2(this.dragon.at.y - center.y, this.dragon.at.x - center.x);
    const off = wanted - Math.atan2(facing.y, facing.x);
    return Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) < TEMPEST.link.aim;
  }

  /** Um risco torto de luz, que some em um piscar. */
  private zap(from: Point, to: Point, isFresh = true): void {
    if (isFresh) playSound('critical');
    this.boltMs = 150;
    const far = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.max(4, Math.round(far / 22));
    const side = { x: (to.y - from.y) / far, y: -(to.x - from.x) / far };
    const points = Array.from({ length: steps + 1 }, (_, i) => {
      const k = i / steps;
      const bend = i % steps ? (Math.random() - 0.5) * 26 : 0;
      return new Phaser.Math.Vector2(
        from.x + (to.x - from.x) * k + side.x * bend,
        from.y + (to.y - from.y) * k + side.y * bend,
      );
    });
    this.bolts.lineStyle(9, 0x5aa8f0, 0.5).strokePoints(points);
    this.bolts.lineStyle(3, 0xffffff, 1).strokePoints(points);
    playSparks(this.scene, to, BOLT_COLORS, 18, SKYFALL.height * 2);
  }
}
