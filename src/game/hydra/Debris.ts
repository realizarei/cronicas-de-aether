import type * as Phaser from 'phaser';
import { HYDRA } from '@/content/hydra';
import { HYDRA_MAP } from '@/content/maps/hydra';
import { keepInside, type Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { playSparks, SQUASH } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { drawMark } from '../mine/art';
import { FOAM_COLORS, seaArt } from '../sea/art';

const FALL = { aimMs: 900, gapMs: 170, reach: 30, height: 260 };
const BUBBLE = { count: 11, speed: 128, reach: 17, lifeMs: 3000 };
const STONE = [0xc9d3ce, 0x667c86, 0xe6dcc0];

interface Rock extends Point {
  time: number;
  image: Phaser.GameObjects.Image;
}
interface Bubble {
  x: number;
  y: number;
  angle: number;
  time: number;
  image: Phaser.GameObjects.Image;
}

/** Pedras que caem do teto e rodas de bolhas: o que as cabeças cospem. */
export class Debris {
  private rocks: Rock[] = [];
  private bubbles: Bubble[] = [];
  private turn = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hero: Target,
    private readonly marks: Phaser.GameObjects.Graphics,
  ) {}

  /** A primeira vem em cima do herói; as outras fecham as saídas. */
  dropRocks(count: number): void {
    const { x, y } = this.hero.center;
    for (let i = 0; i < count; i++) {
      const angle = (i / Math.max(1, count - 1)) * Math.PI * 2 + this.turn;
      const far = i ? 74 : 0;
      const spot = { x: x + Math.cos(angle) * far, y: y + 13 + Math.sin(angle) * far * SQUASH };
      const at = keepInside(spot, HYDRA_MAP.floor);
      const image = this.scene.add
        .image(at.x, at.y - FALL.height, seaArt('neck-stone'))
        .setScale(0.8)
        .setVisible(false)
        .setDepth(at.y + 10);
      this.rocks.push({ ...at, time: -i * FALL.gapMs, image });
    }
    this.turn += 0.7;
    playSound('warn');
  }

  ring(from: Point): void {
    this.turn += 0.29;
    for (let i = 0; i < BUBBLE.count; i++)
      this.bubbles.push({
        x: from.x,
        y: from.y + 30,
        angle: this.turn + (i / BUBBLE.count) * Math.PI * 2,
        time: 0,
        image: this.scene.add.image(from.x, from.y, seaArt('neck-water')).setScale(0.42),
      });
    playSound('pop');
  }

  update(deltaMs: number): void {
    this.rocks = this.rocks.filter((rock) => this.fall(rock, deltaMs));
    this.bubbles = this.bubbles.filter((bubble) => this.float(bubble, deltaMs));
  }

  clear(): void {
    for (const { image } of [...this.rocks, ...this.bubbles]) image.destroy();
    this.rocks = [];
    this.bubbles = [];
  }

  private fall(rock: Rock, deltaMs: number): boolean {
    rock.time += deltaMs;
    if (rock.time < 0) return true;
    const k = rock.time / FALL.aimMs;
    drawMark(this.marks, rock.x, rock.y, FALL.reach, k);
    const drop = Math.max(0, (k - 0.76) / 0.24);
    rock.image.setVisible(drop > 0).setY(rock.y - 12 - (1 - drop * drop) * FALL.height);
    if (k < 1) return true;
    playSound('stomp');
    playSparks(this.scene, rock, STONE, 18, rock.y + 20);
    this.scene.cameras.main.shake(110, 0.005);
    rock.image.destroy();
    const { x, y } = this.hero.center;
    if (Math.hypot(x - rock.x, (y + 13 - rock.y) / SQUASH) < FALL.reach)
      this.hero.hurt({
        damage: HYDRA.damage.rock,
        critical: false,
        from: { x: rock.x, y: rock.y - 10 },
        knockback: 160,
      });
    return false;
  }

  private float(bubble: Bubble, deltaMs: number): boolean {
    bubble.time += deltaMs;
    const step = (BUBBLE.speed * deltaMs) / 1000;
    bubble.x += Math.cos(bubble.angle) * step;
    bubble.y += Math.sin(bubble.angle) * step * 0.8;
    bubble.image
      .setPosition(bubble.x, bubble.y - 10 + Math.sin(bubble.time / 130) * 3)
      .setDepth(bubble.y + 8);
    const { x, y } = this.hero.center;
    const isHit = Math.hypot(x - bubble.x, y + 13 - bubble.y) < BUBBLE.reach;
    if (isHit)
      this.hero.hurt({
        damage: HYDRA.damage.bubble,
        critical: false,
        from: bubble,
        knockback: 130,
      });
    if (!isHit && bubble.time < BUBBLE.lifeMs) return true;
    playSparks(this.scene, bubble, FOAM_COLORS, 6, bubble.y + 8);
    bubble.image.destroy();
    return false;
  }
}
