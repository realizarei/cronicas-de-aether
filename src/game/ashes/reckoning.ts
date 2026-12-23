import type * as Phaser from 'phaser';
import { maelisLines } from '@/content/dialogues/chapterFive';
import { AURORA } from '@/content/maps/aurora';
import { auroraNpcs } from '@/content/npcs/aurora';
import type { DialogueLine } from '@/core/dialogue/types';
import type { Point } from '@/core/movement/ellipse';
import { cutMusic, setMuffled, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { playSparks } from '../combat/combatEffects';
import { addGlow, addPulse, GOLD } from '../effects/light';
import type { Hero } from '../entities/Hero';
import { Villager } from '../entities/Villager';
import type { HeroController } from '../systems/HeroController';
import { Devourer } from '../woodlot/Devourer';

export interface ReckoningHost {
  scene: Phaser.Scene;
  hero: Hero;
  controller: HeroController;
  shard: Phaser.GameObjects.Image;
  front: number;
  tell: (lines: readonly DialogueLine[]) => Promise<void>;
  wait: (ms: number) => Promise<void>;
  look: (at: Point | undefined) => void;
}

const bars = (active: boolean) =>
  cutsceneStore.setState({ active, canSkip: false, subtitle: null });

/** O golpe final, e quem entra no meio. */
export async function maelisStands(host: ReckoningHost, at: Point): Promise<void> {
  const { scene, hero, controller, shard, front, tell, wait, look } = host;
  const devourer = new Devourer(
    { scene, hero, target: controller, floor: AURORA.plaza, onBroken: () => {} },
    at,
  );
  devourer.appear(1);
  bars(true);
  hero.setAlpha(1).face('down');
  scene.tweens.add({ targets: hero, angle: 90, duration: 420, ease: 'Quad.easeIn' });
  await wait(900);
  cutMusic();
  const side = devourer.position.x > hero.x ? 1 : -1;
  look({ x: hero.x + side * 34, y: hero.y - 60 });
  await devourer.stepTo({ x: hero.x + side * 66, y: hero.y - 8 }, 1900);
  await wait(500);
  void devourer.closeHands();
  playSound('heart');
  await wait(1300);

  // De camisola, com uma lanterna.
  const npc = auroraNpcs.find(({ id }) => id === 'maelis');
  if (!npc) return;
  const maelis = new Villager(scene, { ...npc, x: hero.x - side * 190, y: hero.y - 26 });
  const lamp = addGlow(scene, maelis.x, maelis.y - 16, {
    radius: 74,
    alpha: 0.34,
    depth: maelis.y - 2,
    color: 0xffd9a0,
  });
  const follow = scene.time.addEvent({
    delay: 16,
    loop: true,
    callback: () => lamp.setPosition(maelis.x + side * 8, maelis.y - 16),
  });
  await maelis.walkTo({ x: hero.x + side * 16, y: hero.y - 4 });
  maelis.lookAt(devourer.position);
  await wait(900);
  // Ela diz um nome. O som some bem naquela palavra.
  setMuffled(true);
  cutsceneStore.setState({
    active: true,
    canSkip: false,
    subtitle: { text: '. . . . . .', voice: npc.name },
  });
  scene.sound.mute = true;
  await wait(2600);
  scene.sound.mute = false;
  bars(true);
  await devourer.openHands();
  await wait(500);
  await devourer.tilt();
  playSound('heart');
  await wait(1500);
  // Um dedo enorme, até o cabelo branco. Não chega a encostar.
  await devourer.stepTo({ x: maelis.x + side * 34, y: maelis.y - 2 }, 1300);
  await devourer.bow();
  await wait(500);
  await devourer.hesitate(2400);
  await wait(700);
  setMuffled(false);

  // E arranca o pedaço da Estrela da fonte.
  const fountain = { x: AURORA.plaza.x, y: AURORA.plaza.y + 34 };
  look({ x: fountain.x, y: fountain.y - 60 });
  await devourer.stepTo({ x: fountain.x + 46, y: fountain.y + 6 }, 2000);
  await devourer.closeHands();
  playSound('critical');
  scene.cameras.main.shake(700, 0.014);
  scene.cameras.main.flash(300, 201, 255, 248);
  playSparks(scene, { x: shard.x, y: shard.y - 20 }, [0xffffff, 0x6ef3e0, 0x38b6cf], 60, front);
  scene.tweens.killTweensOf(shard);
  scene.tweens.add({
    targets: shard,
    x: devourer.position.x,
    y: devourer.position.y - 90,
    scale: 0.4,
    duration: 900,
    ease: 'Quad.easeIn',
  });
  await wait(950);
  shard.setVisible(false);
  addPulse(scene, devourer.position.x, devourer.position.y - 100, {
    radius: 120,
    depth: front,
    color: GOLD,
  });
  await wait(900);
  await devourer.leave({ x: fountain.x + 240, y: fountain.y - 90 });
  await wait(700);

  // Era aquele pedaço que a mantinha viva.
  look({ x: hero.x, y: hero.y - 20 });
  maelis.lookAt(hero);
  scene.tweens.add({ targets: maelis, y: maelis.y + 6, scaleY: 0.86, duration: 700 });
  scene.tweens.add({ targets: lamp, alpha: 0.16, duration: 1500 });
  await wait(1000);
  const { x } = maelis;
  scene.tweens.add({
    targets: maelis,
    x: { from: x - 0.7, to: x + 0.7 },
    duration: 55,
    yoyo: true,
    repeat: -1,
  });
  scene.tweens.add({ targets: hero, angle: 0, duration: 800 });
  await wait(1100);
  hero.face(side > 0 ? 'right' : 'left');
  bars(false);
  setSceneSong('ashes');
  await tell(maelisLines.lies);
  bars(true);
  await wait(1700);
  bars(false);
  await tell(maelisLines.cake);
  await wait(900);
  follow.destroy();
}
