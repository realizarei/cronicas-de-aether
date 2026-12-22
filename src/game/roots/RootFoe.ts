import type * as Phaser from 'phaser';
import { type RootEnemyId, rootEnemies } from '@/content/rootEnemies';
import type { Point } from '@/core/movement/ellipse';
import { Foe, type FoeWorld, type FrameRange } from '../entities/Foe';
import { rootArt } from './art';

export type RootWorld = FoeWorld;

/** Base dos inimigos das raízes. */
export abstract class RootFoe extends Foe {
  constructor(
    scene: Phaser.Scene,
    id: RootEnemyId,
    home: Point,
    world: FoeWorld,
    frames: Record<string, FrameRange>,
  ) {
    super(scene, rootArt(id), rootEnemies[id], home, world, frames);
  }
}
