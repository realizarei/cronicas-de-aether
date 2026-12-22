import type * as Phaser from 'phaser';
import { ROCK_SLIDES } from '@/content/maps/azhar';
import type { Point } from '@/core/movement/ellipse';
import { pointAlong, smoothTrack } from '@/core/movement/track';
import { playSound } from '@/shared/audio/playSound';
import { playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { azharArt, STONE_COLORS } from './art';

const LANES = [-31, 0, 31];
const TRAVEL_MS = 3000;
const EVERY_MS = 1150;
const REACH = 21;
const DAMAGE = 24;
const LIFT = 14;

interface Rock {
  line: readonly Point[];
  lane: number;
  time: number;
  image: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Ellipse;
  hasHit: boolean;
}

/** Pedras que rolam pelo braço e pelo nariz. De cada vez, uma das três fileiras fica livre. */
export class RockSlide {
  private rocks: Rock[] = [];
  private next = 500;
  private turn = 0;
  private readonly slides = ROCK_SLIDES.map(({ zone, line }) => ({
    zone,
    line: smoothTrack(line),
  }));

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hero: Target,
  ) {}

  update(deltaMs: number): void {
    const { x, y } = this.hero.center;
    const slide = this.slides.find(
      ({ zone }) => x > zone.left && x < zone.right && y > zone.top && y < zone.bottom,
    );
    this.next -= deltaMs;
    if (slide && this.next <= 0) {
      this.next = EVERY_MS;
      this.turn += 1;
      // A fileira livre anda sempre para a do lado, então dá para acompanhar.
      const free = [0, 1, 2, 1][this.turn % 4] ?? 1;
      const single = this.turn % 2 === 0;
      LANES.forEach((lane, i) => {
        if (i !== free && !(single && i === (free + 2) % 3)) this.drop(slide.line, lane);
      });
    }
    this.rocks = this.rocks.filter((rock) => this.roll(rock, deltaMs));
  }

  clear(): void {
    for (const { image, shadow } of this.rocks) {
      image.destroy();
      shadow.destroy();
    }
    this.rocks = [];
  }

  private drop(line: readonly Point[], lane: number): void {
    const image = this.scene.add.image(0, 0, azharArt('boulder'));
    const shadow = this.scene.add.ellipse(0, 0, 34, 13, 0x50304a, 0.35).setDepth(1);
    this.rocks.push({ line, lane, time: 0, image, shadow, hasHit: false });
  }

  private roll(rock: Rock, deltaMs: number): boolean {
    rock.time += deltaMs;
    const k = rock.time / TRAVEL_MS;
    const { line, lane, image, shadow } = rock;
    const at = pointAlong(line, k);
    const ahead = pointAlong(line, Math.min(1, k + 0.02));
    const far = Math.max(0.01, Math.hypot(ahead.x - at.x, ahead.y - at.y));
    const x = at.x - ((ahead.y - at.y) / far) * lane;
    const y = at.y + ((ahead.x - at.x) / far) * lane;
    const hop = Math.abs(Math.sin(rock.time / 170)) * 6;
    image
      .setPosition(x, y - LIFT - hop)
      .setAngle(image.angle + deltaMs * 0.32)
      .setAlpha(Math.min(1, k * 9))
      .setDepth(y + 4);
    shadow.setPosition(x, y);
    const { center } = this.hero;
    if (!rock.hasHit && Math.hypot(center.x - x, center.y + 13 - y) < REACH) {
      rock.hasHit = true;
      this.hero.hurt({ damage: DAMAGE, critical: false, from: { x, y: y - 20 }, knockback: 170 });
    }
    if (k < 1) return true;
    playSparks(this.scene, { x, y: y - 8 }, STONE_COLORS, 14, y + 4);
    playSound('pop');
    image.destroy();
    shadow.destroy();
    return false;
  }
}
