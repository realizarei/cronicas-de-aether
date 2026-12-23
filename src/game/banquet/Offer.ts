import type * as Phaser from 'phaser';
import { gulaLines, treatChoice } from '@/content/dialogues/banquet';
import { GULA } from '@/content/gula';
import { BANQUET } from '@/content/maps/banquet';
import type { DialogueLine } from '@/core/dialogue/types';
import { playSound } from '@/shared/audio/playSound';
import { sessionStore } from '@/shared/stores/sessionStore';
import { addGlow, addPulse, GOLD } from '../effects/light';
import type { Hero } from '../entities/Hero';
import { banquetArt } from './art';

export interface OfferHost {
  scene: Phaser.Scene;
  hero: Hero;
  front: number;
  say: (speaker: string, lines: readonly string[]) => Promise<void>;
  choose: (line: DialogueLine, options: readonly string[]) => Promise<number>;
  wait: (ms: number) => Promise<void>;
  eat: () => Promise<void>;
}

/** Gula para de lutar e só oferece. Cada oferta puxa o herói um passo para mais perto do doce. */
export async function offerThrice(host: OfferHost): Promise<void> {
  const { scene, hero, front, say, choose, wait, eat } = host;
  const at = { x: BANQUET.host.x - 34, y: BANQUET.floor.top + 8 };
  const dusk = scene.add
    .rectangle(
      BANQUET.width / 2,
      BANQUET.height / 2,
      BANQUET.width * 2,
      BANQUET.height * 2,
      0x07030c,
    )
    .setDepth(front + 2)
    .setAlpha(0);
  scene.tweens.add({ targets: dusk, alpha: 0.5, duration: 1200 });
  const treat = scene.add
    .image(at.x, at.y, banquetArt('treat'))
    .setOrigin(0.5, 1)
    .setDepth(front + 4)
    .setScale(0);
  const glow = addGlow(scene, at.x, at.y - 16, {
    radius: 60,
    alpha: 0.35,
    depth: front + 3,
    color: GOLD,
  });
  let refusals = 0;
  let eaten = 0;
  while (refusals < GULA.refusals) {
    sessionStore.setState({ phase: 'cutscene' });
    treat.setScale(0);
    scene.tweens.add({ targets: treat, scale: 1.3 + refusals * 0.35, duration: 500 });
    scene.tweens.add({ targets: glow, scale: 1 + refusals * 0.5, duration: 500 });
    playSound('shimmer');
    // Os pés andam sozinhos.
    await hero.walkTo(BANQUET.host.x - 18, 362 - refusals * 28);
    hero.face('up');
    for (let beat = 0; beat < 2; beat++) {
      playSound('stomp');
      addPulse(scene, hero.x, hero.y - 14, { radius: 46, depth: front + 3, color: 0xe2384e });
      scene.cameras.main.shake(90, 0.003);
      await wait(430);
    }
    const lines = gulaLines.offers[refusals] ?? [];
    if (lines.length > 1) await say(GULA.name, lines.slice(0, -1));
    const answer = await choose({ speaker: GULA.name, text: lines.at(-1) ?? '' }, treatChoice);
    sessionStore.setState({ phase: 'cutscene' });
    scene.tweens.add({ targets: treat, scale: 0, duration: 260 });
    if (answer === 0) {
      await eat();
      await say(GULA.name, [gulaLines.ateIt[Math.min(eaten, gulaLines.ateIt.length - 1)] ?? '']);
      eaten += 1;
      continue;
    }
    playSound('pop');
    scene.cameras.main.shake(160, 0.004 + refusals * 0.002);
    await say(GULA.name, [gulaLines.refused[refusals] ?? '...']);
    refusals += 1;
  }
  scene.tweens.add({
    targets: [dusk, glow],
    alpha: 0,
    duration: 900,
    onComplete: () => {
      dusk.destroy();
      glow.destroy();
      treat.destroy();
    },
  });
}
