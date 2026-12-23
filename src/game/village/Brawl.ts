import type * as Phaser from 'phaser';
import type { EnemyId } from '@/content/enemies';
import { AURORA } from '@/content/maps/aurora';
import type { Point } from '@/core/movement/ellipse';
import type { Shots } from '../combat/Shots';
import type { Target } from '../combat/target';
import { Slime } from '../entities/Slime';

const { plaza } = AURORA;
/** Onde cada gosma cai: em volta da praça, para a luta não sair dela. */
const WAVES: readonly (readonly [EnemyId, number, number][])[] = [
  [
    ['gosma-verde', -112, 34],
    ['gosma-verde', 108, 40],
    ['gosma-verde', 20, 84],
  ],
  [
    ['gosma-azul', 118, 10],
    ['gosma-verde', -96, 52],
    ['gosma-verde', 60, 86],
  ],
];
const DROP_MS = 620;

interface BrawlWorld {
  scene: Phaser.Scene;
  hero: Target;
  shots: Shots;
  resolve: (point: Point) => Point;
  onKill: (left: number) => void;
}

/** As gosmas que invadem a festa, em duas levas. */
export class Brawl {
  private slimes: Slime[] = [];
  private wave = 0;

  constructor(private readonly world: BrawlWorld) {}

  get targets(): readonly Target[] {
    return this.slimes;
  }

  /** A próxima leva cai do céu. Devolve falso quando não há mais nenhuma. */
  next(): boolean {
    const wave = WAVES[this.wave];
    if (!wave) return false;
    this.wave += 1;
    for (const [id, dx, dy] of wave) this.drop(id, { x: plaza.x + dx, y: plaza.y + dy });
    return true;
  }

  update(deltaMs: number): void {
    for (const slime of this.slimes) slime.update(deltaMs, this.slimes);
  }

  private drop(id: EnemyId, spot: Point): void {
    const { scene, hero, shots, resolve, onKill } = this.world;
    const shadow = scene.add.ellipse(spot.x, spot.y, 8, 3, 0x07060e, 0.5).setDepth(1);
    scene.tweens.add({
      targets: shadow,
      scale: 3,
      duration: DROP_MS,
      ease: 'Quad.easeIn',
      onComplete: () => {
        shadow.destroy();
        scene.cameras.main.shake(120, 0.004);
        const slime = new Slime(scene, id, spot, {
          hero,
          shots,
          resolve,
          onDeath: () => {
            this.slimes = this.slimes.filter((other) => other !== slime);
            onKill(this.slimes.length);
          },
        });
        this.slimes.push(slime);
      },
    });
  }
}
