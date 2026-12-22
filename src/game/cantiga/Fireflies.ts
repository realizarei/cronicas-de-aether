import type * as Phaser from 'phaser';
import { FIREFLIES } from '@/content/maps/cantiga';
import type { Point } from '@/core/movement/ellipse';
import { floatText, playSparks } from '../combat/combatEffects';
import { addGlow, GOLD } from '../effects/light';

const REACH = 20;
const COLORS = [0xffffff, 0xffe27a, 0xd6ffb0];

interface Fly {
  home: Point;
  image: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  phase: number;
}

/** Os vaga-lumes do Lume. Depois de pegos, seguem o jogador em fila. */
export class Fireflies {
  private loose: Fly[];
  private caught: Fly[] = [];
  private time = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    texture: string,
  ) {
    this.loose = FIREFLIES.map((home, i) => ({
      home,
      image: scene.add.image(home.x, home.y, texture).setDepth(home.y + 40),
      glow: addGlow(scene, home.x, home.y, {
        radius: 26,
        alpha: 0.7,
        depth: home.y + 41,
        color: GOLD,
      }),
      phase: i * 1.7,
    }));
  }

  get isComplete(): boolean {
    return this.loose.length === 0;
  }

  update(deltaMs: number, hero: Point): void {
    this.time += deltaMs;
    for (const fly of this.loose) {
      const t = this.time / 620 + fly.phase;
      this.place(fly, {
        x: fly.home.x + Math.sin(t) * 15,
        y: fly.home.y - 16 + Math.sin(t * 1.7) * 7,
      });
    }
    this.caught.forEach((fly, i) => {
      const t = this.time / 480 + i * 1.26;
      const want = { x: hero.x + Math.cos(t) * 19, y: hero.y - 24 + Math.sin(t) * 8 };
      const share = Math.min(1, deltaMs / 160);
      this.place(fly, {
        x: fly.image.x + (want.x - fly.image.x) * share,
        y: fly.image.y + (want.y - fly.image.y) * share,
      });
    });
    const near = this.loose.find(
      ({ home }) => Math.hypot(hero.x - home.x, hero.y - home.y) < REACH,
    );
    if (!near) return;
    this.loose = this.loose.filter((fly) => fly !== near);
    this.caught.push(near);
    // Juntas em volta do jogador, as luzes cheias o apagariam.
    near.glow.setAlpha(0.14);
    playSparks(this.scene, near.image, COLORS, 12, near.image.depth);
    const count = `${this.caught.length}/${FIREFLIES.length}`;
    floatText(this.scene, { x: hero.x, y: hero.y - 38 }, count, '#ffe27a');
  }

  private place({ image, glow }: Fly, { x, y }: Point): void {
    image.setPosition(x, y).setDepth(y + 40);
    glow.setPosition(x, y).setDepth(y + 41);
  }

  destroy(): void {
    for (const { image, glow } of [...this.loose, ...this.caught]) {
      image.destroy();
      glow.destroy();
    }
  }
}
