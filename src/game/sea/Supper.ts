import type * as Phaser from 'phaser';
import { supper } from '@/content/dialogues/chapterFour';
import { MARAVEU } from '@/content/maps/maraveu';
import type { DialogueLine } from '@/core/dialogue/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { sessionStore } from '@/shared/stores/sessionStore';
import { addGlow } from '../effects/light';
import type { Hero } from '../entities/Hero';
import type { Villager } from '../entities/Villager';
import { seaArt } from './art';
import { laughTogether } from './laughter';

/** Quem senta onde, em volta da mesa. O prato fica na frente de cada um. */
const SEATS = [
  { id: 'naya', dx: 36, dy: -26, look: 'down' },
  { id: 'sardinha', dx: -76, dy: -26, look: 'down' },
  { id: 'anzol', dx: 76, dy: -26, look: 'down' },
  { id: 'bolha', dx: -58, dy: 34, look: 'up' },
  { id: 'marina', dx: 58, dy: 34, look: 'up' },
] as const;
const HERO_SEAT = { dx: -20, dy: -26 };

export interface SupperHost {
  scene: Phaser.Scene;
  hero: Hero;
  front: number;
  tell: (lines: readonly DialogueLine[]) => Promise<void>;
  choose: (line: DialogueLine, options: readonly string[]) => Promise<number>;
  wait: (ms: number) => Promise<void>;
  villager: (id: string) => Villager | undefined;
  look: (at: Point | undefined) => void;
}

/** O jantar. Todos os pratos esvaziam, menos um, e ninguém diz nada. */
export async function haveSupper(host: SupperHost): Promise<void> {
  const { scene, hero, front, tell, choose, wait, villager, look } = host;
  const at = { x: MARAVEU.throne.x, y: MARAVEU.throne.y + 78 };
  const camera = scene.cameras.main;
  sessionStore.setState({ phase: 'cutscene' });
  camera.fadeOut(420, 16, 12, 40);
  await wait(520);
  const homes = SEATS.map(({ id }) => {
    const person = villager(id);
    return person && { person, x: person.x, y: person.y };
  });
  const evening = scene.add.rectangle(at.x, at.y, 1400, 1100, 0x2a1b52, 0.42).setDepth(front - 3);
  const board = scene.add
    .image(at.x, at.y + 14, seaArt('table'))
    .setOrigin(0.5, 1)
    .setDepth(at.y);
  const lamps = [-64, 0, 64].map((dx) =>
    addGlow(scene, at.x + dx, at.y - 34, {
      radius: 80,
      alpha: 0.4,
      depth: front - 2,
      color: 0xffc070,
    }),
  );
  const dishes = [...SEATS, { id: 'hero', ...HERO_SEAT }].map(({ id, dx, dy }) => ({
    id,
    plate: scene.add
      .image(at.x + dx, at.y - 14 + (dy > 0 ? 6 : -8), seaArt('dish-full'))
      .setDepth(at.y + 1),
  }));
  for (const { id, dx, dy, look: direction } of SEATS) {
    const person = villager(id);
    person?.settleAt({ x: at.x + dx, y: at.y + dy });
    person?.setDepth(at.y + (dy > 0 ? 20 : -20));
    person?.face(direction);
  }
  hero.setPosition(at.x + HERO_SEAT.dx, at.y + HERO_SEAT.dy).setDepth(at.y - 20);
  hero.face('down');
  look({ x: at.x, y: at.y - 14 });
  camera.fadeIn(520, 16, 12, 40);
  await wait(900);
  await tell(supper.serve);
  sessionStore.setState({ phase: 'cutscene' });
  for (const { id, plate } of dishes) {
    if (id === 'naya') continue;
    playSound('pop');
    plate.setTexture(seaArt('dish-empty'));
    await wait(330);
  }
  await wait(500);
  await tell(supper.laugh);
  await laughTogether(
    scene,
    homes.flatMap((home) => home?.person ?? []),
    wait,
  );
  await tell(supper.home);
  const answer = await choose(supper.asks, supper.answers);
  const reply = supper.replies[answer];
  if (reply) await tell([reply]);
  await wait(700);
  await tell(supper.after);
  camera.fadeOut(420, 16, 12, 40);
  await wait(520);
  for (const home of homes) {
    home?.person.settleAt(home);
    home?.person.setDepth(home.y);
    home?.person.face('down');
  }
  for (const thing of [evening, board, ...lamps, ...dishes.map(({ plate }) => plate)])
    thing.destroy();
  hero.setPosition(MARAVEU.throne.x, MARAVEU.throne.y + 74);
  look(undefined);
  camera.fadeIn(520, 16, 12, 40);
  await wait(500);
}
