import type * as Phaser from 'phaser';
import { MIDNIGHT } from '@/content/mimic';
import type { Point } from '@/core/movement/ellipse';
import { playSparks } from '../combat/combatEffects';
import { AETHER } from '../effects/light';
import type { Hero } from '../entities/Hero';

const EVERY = 48;

interface Moment {
  at: number;
  x: number;
  y: number;
  frame: string | number;
  originY: number;
}
interface Blow {
  at: number;
  damage: number;
}
interface Echo {
  image: Phaser.GameObjects.Image;
  moments: readonly Moment[];
  blows: readonly Blow[];
  time: number;
  long: number;
}

/** As voltas anteriores do jogador, repetindo os mesmos dez segundos para sempre. */
export class Echoes {
  private echoes: Echo[] = [];
  private moments: Moment[] = [];
  private blows: Blow[] = [];
  private clock = 0;
  private sampleIn = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hero: Hero,
    private readonly strike: (damage: number, from: Point) => void,
  ) {}

  get count(): number {
    return this.echoes.length;
  }

  /** O jogador acertou. Um dia, este golpe vai se repetir. */
  note(damage: number): void {
    this.blows.push({ at: this.clock, damage });
  }

  update(deltaMs: number): void {
    this.clock += deltaMs;
    this.sampleIn -= deltaMs;
    if (this.sampleIn <= 0) {
      this.sampleIn = EVERY;
      const { x, y, frame, originY } = this.hero;
      this.moments.push({ at: this.clock, x, y, frame: frame.name, originY });
      const oldest = this.clock - MIDNIGHT.loopMs;
      while (this.moments[0] && this.moments[0].at < oldest) this.moments.shift();
      while (this.blows[0] && this.blows[0].at < oldest) this.blows.shift();
    }
    for (const echo of this.echoes) this.replay(echo, deltaMs);
  }

  /** O caminho de volta, do agora até dez segundos atrás. */
  path(): readonly Point[] {
    return this.moments.toReversed();
  }

  /** Fecha a volta: o que acabou de acontecer vira mais um eco. */
  keep(): void {
    const [first] = this.moments;
    if (!first) return;
    const { hero, scene } = this;
    const from = first.at;
    const shift = <T extends { at: number }>(items: readonly T[]): T[] =>
      items.map((item) => ({ ...item, at: item.at - from }));
    this.echoes.push({
      image: scene.add
        .image(first.x, first.y, hero.texture.key, first.frame)
        .setTint(AETHER)
        .setAlpha(0.62),
      moments: shift(this.moments),
      blows: shift(this.blows),
      time: 0,
      long: Math.max(1200, this.clock - from),
    });
    this.moments = [];
    this.blows = [];
    this.clock = 0;
  }

  /** No fim, todos aparecem em volta dela. */
  surround(center: Point): Phaser.GameObjects.Image[] {
    return this.echoes.map(({ image }, i) => {
      const angle = Math.PI * (0.12 + (i / Math.max(1, this.echoes.length - 1)) * 0.76);
      this.scene.tweens.add({
        targets: image,
        x: center.x + Math.cos(angle) * 104,
        y: center.y + 40 + Math.sin(angle) * 62,
        alpha: 0.9,
        duration: 700,
        ease: 'Quad.easeOut',
      });
      return image;
    });
  }

  private replay(echo: Echo, deltaMs: number): void {
    const before = echo.time;
    echo.time += deltaMs;
    const { image, moments, blows, time } = echo;
    const now = moments.findLast(({ at }) => at <= time) ?? moments[0];
    if (now)
      image
        .setPosition(now.x, now.y)
        .setFrame(now.frame)
        .setOrigin(0.5, now.originY)
        .setDepth(now.y - 1);
    for (const { at, damage } of blows) {
      if (at <= before || at > time) continue;
      playSparks(this.scene, { x: image.x, y: image.y - 14 }, [AETHER, 0xffffff], 7, image.y + 20);
      this.strike(damage * MIDNIGHT.echo, image);
    }
    if (time > echo.long) echo.time = 0;
  }
}
