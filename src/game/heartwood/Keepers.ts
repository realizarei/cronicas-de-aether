import type * as Phaser from 'phaser';
import type { Npc } from '@/content/npcs/types';
import type { Point } from '@/core/movement/ellipse';
import { Villager } from '../entities/Villager';
import { heartArt } from './stage';

/** Onde cada guarda segura um galho: na beira de trás dos troncos, para não tampar a luta. */
const SPOTS: readonly Point[] = [
  { x: 306, y: 406 },
  { x: 456, y: 406 },
  { x: 66, y: 400 },
  { x: 694, y: 400 },
  { x: 184, y: 392 },
  { x: 576, y: 392 },
];
const DROP = 260;

/** Quem o jogador salvou nas raízes desce para segurar os galhos. Quem não foi salvo não aparece. */
export class Keepers {
  private readonly people: Villager[];
  private readonly held: Phaser.GameObjects.Image[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    who: readonly Npc[],
  ) {
    this.people = who.slice(0, SPOTS.length).map((npc, i) => {
      const spot = SPOTS[i] ?? { x: 380, y: 396 };
      const person = new Villager(scene, { ...npc, ...spot });
      person.face('up');
      const side = i % 2 ? 1 : -1;
      const branch = scene.add
        .image(spot.x + side * 9, spot.y - 6, heartArt('branch'))
        .setOrigin(0.5, 1)
        .setFlipX(side > 0)
        .setDepth(spot.y - 1);
      this.held.push(branch);
      for (const [part, high] of [
        [person, DROP],
        [branch, DROP * 1.3],
      ] as const)
        scene.tweens.add({
          targets: part,
          y: { from: part.y - high, to: part.y },
          duration: 620,
          delay: i * 150,
          ease: 'Bounce.easeOut',
        });
      // O galho tenta escapar, e o guarda não deixa.
      scene.tweens.add({
        targets: [branch, person],
        angle: { from: -3, to: 3 },
        duration: 170 + i * 23,
        delay: 900 + i * 150,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      return person;
    });
  }

  /** Com ela sonolenta, os galhos amolecem e sobem. */
  letGo(): void {
    for (const branch of this.held)
      this.scene.tweens.add({
        targets: branch,
        y: branch.y - 420,
        duration: 1500,
        ease: 'Sine.easeIn',
      });
    for (const person of this.people) {
      this.scene.tweens.killTweensOf(person);
      person.setAngle(0);
    }
  }

  destroy(): void {
    for (const branch of this.held) branch.destroy();
    for (const person of this.people) person.leave();
  }
}
