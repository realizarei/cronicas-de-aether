import type * as Phaser from 'phaser';
import { playSound } from '@/shared/audio/playSound';
import { floatText } from '../combat/combatEffects';

/** Todo mundo ri junto, cada um no seu tempo. */
export async function laughTogether(
  scene: Phaser.Scene,
  people: readonly Phaser.GameObjects.Sprite[],
  wait: (ms: number) => Promise<void>,
): Promise<void> {
  people.forEach((person, i) => {
    scene.tweens.add({
      targets: person,
      y: person.y - 5,
      duration: 130 + (i % 3) * 20,
      delay: i * 70,
      yoyo: true,
      repeat: 4,
    });
    scene.time.delayedCall(120 + i * 150, () => {
      const at = { x: person.x, y: person.y - 50 };
      floatText(scene, at, ['Ha ha!', 'Hahaha!', 'Hihi!'][i % 3] ?? 'Ha!', '#ffe07a', i % 2 === 0);
      playSound('pop');
    });
  });
  await wait(1700);
}
