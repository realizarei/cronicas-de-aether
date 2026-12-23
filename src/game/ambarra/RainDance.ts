import type * as Phaser from 'phaser';
import { rainLines } from '@/content/dialogues/azhar';
import { HERO } from '@/content/dialogues/chapterOne';
import { AMBARRA } from '@/content/maps/ambarra';
import type { DialogueLine } from '@/core/dialogue/types';
import type { Direction } from '@/core/movement/direction';
import { cutMusic, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { playSparks } from '../combat/combatEffects';
import type { Hero } from '../entities/Hero';
import type { Villager } from '../entities/Villager';
import { ambarraArt } from './art';

const DROPS = [0xffffff, 0xd6f4ff, 0x9fdcf5];
const TURNS: readonly Direction[] = ['down', 'left', 'up', 'right'];
const DANCERS = ['nuri', 'kadir', 'samir', 'farah', 'zuri', 'dorna', 'naya'];
const BEAT = 430;
const BEATS = 22;

export interface DanceHost {
  scene: Phaser.Scene;
  hero: Hero;
  front: number;
  tell: (lines: readonly DialogueLine[]) => Promise<void>;
  wait: (ms: number) => Promise<void>;
  villager: (id: string) => Villager | undefined;
  look: (at: { x: number; y: number } | undefined) => void;
}

/** O herói dança com o povo. Quando olha para a poça, a sombra dele está parada. */
export async function danceInRain(host: DanceHost): Promise<void> {
  const { scene, hero, front, tell, wait, villager, look } = host;
  const center = { x: AMBARRA.plaza.x, y: AMBARRA.plaza.y + 44 };
  const puddle = scene.add
    .image(center.x, center.y + 24, ambarraArt('puddle'))
    .setDepth(1)
    .setAlpha(0);
  scene.tweens.add({ targets: puddle, alpha: 0.95, duration: 2000 });
  look({ x: center.x, y: center.y - 6 });
  setSceneSong('rain');
  await hero.walkTo(center.x, center.y);
  await tell(rainLines.dance);
  const people = DANCERS.map(villager).filter((person) => person !== undefined);
  const spin = scene.tweens.addCounter({
    from: 0,
    to: Math.PI * 2.5,
    duration: BEATS * BEAT,
    onUpdate: (tween) => {
      const turn = tween.getValue() ?? 0;
      people.forEach((person, i) => {
        const angle = turn + (i / people.length) * Math.PI * 2;
        const hop = Math.abs(Math.sin(turn * 9 + i)) * 7;
        const x = center.x + Math.cos(angle) * 92;
        const y = center.y + 4 + Math.sin(angle) * 34;
        person.settleAt({ x, y });
        person.setY(y - hop);
        person.run(Math.cos(angle + Math.PI / 2) < 0 ? 'left' : 'right');
      });
    },
  });
  for (let beat = 0; beat < BEATS; beat++) {
    step(host, beat);
    if (beat % 4 === 3)
      for (const { x, y } of people) playSparks(scene, { x, y: y + 6 }, DROPS, 5, front - 2);
    await wait(BEAT);
  }
  spin.stop();
  await stareAtPuddle(host, puddle, people);
}

/** Um passo: vira, pula e espirra água. */
function step({ scene, hero, front }: DanceHost, beat: number): void {
  hero.face(TURNS[beat % TURNS.length] ?? 'down');
  scene.tweens.add({ targets: hero, y: hero.y - 9, duration: BEAT / 2 - 20, yoyo: true });
  if (beat % 2) playSound('splash');
  scene.time.delayedCall(BEAT - 60, () =>
    playSparks(scene, { x: hero.x, y: hero.y + 2 }, DROPS, 8, front - 2),
  );
}

async function stareAtPuddle(
  host: DanceHost,
  puddle: Phaser.GameObjects.Image,
  people: readonly Villager[],
): Promise<void> {
  const { scene, hero, front, tell, wait, look } = host;
  const camera = scene.cameras.main;
  // A roda abre para os lados, e a poça fica só do herói.
  people.forEach((person, i) => {
    const side = i % 2 ? 1 : -1;
    person.settleAt({ x: hero.x + side * (88 + (i >> 1) * 26), y: hero.y - 8 + (i >> 1) * 5 });
    person.face(side > 0 ? 'left' : 'right');
  });
  hero.face('down');
  await wait(100);
  // O reflexo nasce parado, de frente, e não acompanha mais nada.
  const shadow = scene.add
    .sprite(hero.x, hero.y + 4, hero.texture.key, hero.frame.name)
    .setOrigin(0.5, 1)
    .setFlipY(true)
    .setOrigin(0.5, 0)
    .setTint(0x0b0d24)
    .setAlpha(0)
    .setDepth(1.5);
  puddle.setPosition(hero.x, hero.y + 24).setScale(1.25);
  scene.tweens.add({ targets: shadow, alpha: 0.82, duration: 900 });
  look({ x: hero.x, y: hero.y + 12 });
  scene.tweens.add({ targets: camera, zoom: 2, duration: 2600, ease: 'Sine.easeInOut' });
  // Ele ainda dança. A sombra, não.
  for (let beat = 0; beat < 5; beat++) {
    step(host, beat + 1);
    await wait(BEAT);
  }
  cutMusic();
  playSound('flicker');
  const dusk = scene.add
    .rectangle(hero.x, hero.y, 1400, 1400, 0x070512)
    .setDepth(front + 2)
    .setAlpha(0);
  scene.tweens.add({ targets: dusk, alpha: 0.5, duration: 900 });
  hero.setDepth(front + 3);
  shadow.setDepth(front + 3);
  step(host, 1);
  await wait(900);
  hero.face('left');
  await wait(700);
  hero.face('right');
  await wait(1100);
  hero.face('down');
  await wait(1300);
  await tell([{ speaker: HERO, text: rainLines.shadow }]);
  scene.tweens.add({
    targets: [shadow, dusk],
    alpha: 0,
    duration: 500,
    onComplete: () => {
      shadow.destroy();
      dusk.destroy();
    },
  });
  scene.tweens.add({ targets: camera, zoom: 1, duration: 500 });
  await wait(600);
  hero.setDepth(hero.y);
  look(undefined);
}
