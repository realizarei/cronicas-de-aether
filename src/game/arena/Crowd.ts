import type * as Phaser from 'phaser';
import { playSound } from '@/shared/audio/playSound';
import { pixelTexture } from '../effects/textures';
import { arenaArt } from './art';

export interface Crowd {
  /** Todo mundo pula, e chove papel picado. */
  cheer: (colors: readonly number[]) => void;
}

const WIDTH = 320;
const CALM_MS = 620;
const WILD_MS = 170;

/** A arquibancada: pula devagar o tempo todo, e depressa quando alguma coisa acontece. */
export function addCrowd(scene: Phaser.Scene, width: number): Crowd {
  const rows = Array.from({ length: Math.ceil(width / WIDTH) }, (_, i) =>
    scene.add
      .sprite(i * WIDTH, 4, arenaArt('crowd'), i % 2)
      .setOrigin(0)
      .setDepth(0),
  );
  let wild = 0;
  let left = CALM_MS;
  const beat = (_time: number, delta: number) => {
    wild = Math.max(0, wild - delta);
    left -= delta;
    if (left > 0) return;
    left = wild > 0 ? WILD_MS : CALM_MS;
    for (const row of rows) row.setFrame(1 - Number(row.frame.name));
  };
  scene.events.on('update', beat);
  scene.events.once('shutdown', () => scene.events.off('update', beat));
  return {
    cheer(colors) {
      wild = 3600;
      playSound('cheer');
      const paper = scene.add
        .particles(0, 0, pixelTexture(scene), {
          x: { min: 0, max: width },
          y: { min: 60, max: 110 },
          speedY: { min: 30, max: 90 },
          speedX: { min: -24, max: 24 },
          rotate: { min: 0, max: 360 },
          lifespan: { min: 1800, max: 3600 },
          scale: { min: 2, max: 3 },
          tint: [...colors],
          frequency: 18,
        })
        .setDepth(2000);
      scene.time.delayedCall(2200, () => paper.stop());
    },
  };
}
