import type * as Phaser from 'phaser';
import { eveLabels, eveLines } from '@/content/dialogues/chapterEighteen';
import { AURORA, BUILDINGS, PARTY, PROPS } from '@/content/maps/aurora';
import { trueNaya } from '@/content/npcs/cristalys';
import type { Npc } from '@/content/npcs/types';
import { portraitSheets } from '@/content/portraits';
import type { SongId } from '@/content/songs';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import type { Target } from '../combat/target';
import type { Daylight } from '../effects/Darkness';
import { addGlow, GOLD } from '../effects/light';
import { addMotes } from '../effects/motes';
import { Villager } from '../entities/Villager';
import { lastArt, loadLastArt, STAR_COLORS } from '../last/art';
import { AdventureScene, type Arrival } from './AdventureScene';
import { resolveVillageCollision } from './villageLayout';

const DOOR = { x: AURORA.plaza.x, y: 476 };
/** O que ainda está queimado. O resto já foi levantado de novo. */
const BURNT = new Set([
  'house-dojo',
  'house-teal',
  'stall',
  'hay-cart',
  'tree-tall',
  'tree-round',
  'beehive',
]);
const SPOTS: Readonly<Record<string, Point>> = {
  ysolde: { x: 470, y: 520 },
  kadir: { x: 740, y: 520 },
  marina: { x: 780, y: 620 },
  hora: { x: 520, y: 652 },
  ignea: { x: 410, y: 560 },
  rabiola: { x: 690, y: 660 },
  brunna: { x: 420, y: 640 },
  virgula: { x: 560, y: 700 },
  alva: { x: 820, y: 560 },
  rita: { x: 650, y: 726 },
  duda: { x: 700, y: 590 },
  zuzu: { x: 590, y: 610 },
};
const NAMES = Object.fromEntries(
  Object.entries(portraitSheets).map(([name, sheet]) => [sheet.replace('npc-', ''), name]),
);
const crowd: readonly Npc[] = Object.entries(SPOTS).map(([id, at]) => ({
  id,
  name: NAMES[id] ?? id,
  ...at,
  talks: [[eveLines.crowd[id] ?? '']],
}));
const NAYA: Npc = { ...trueNaya, x: 636, y: 640 };

const artKey = (from: 'village' | 'ashes', kind: string) => `${from}-${kind}`;

/** Aurora, reconstruída pela metade, com gente de todos os reinos. E uma porta no céu. */
export class EveScene extends AdventureScene {
  protected readonly area = AURORA;
  protected override readonly respawn = 'Eve';
  private hasBegun = false;

  constructor() {
    super('Eve');
  }

  override preload(): void {
    super.preload();
    for (const { from, kind } of this.pieces())
      if (!this.textures.exists(artKey(from, kind)))
        this.load.image(artKey(from, kind), `assets/${from}/${kind}.png`);
    this.load.image('village-ground', 'assets/village/ground.png');
    loadLastArt(this, ['door']);
    for (const npc of [...crowd, NAYA]) Villager.preload(this, npc);
  }

  private get isPeace(): boolean {
    return progressStore.getState().finale === 'peace';
  }

  private pieces() {
    return [...BUILDINGS, ...PROPS, ...PARTY].map((prop) => ({
      ...prop,
      from: !this.isPeace && BURNT.has(prop.kind) ? ('ashes' as const) : ('village' as const),
    }));
  }

  protected spawnPoint(arrival: Arrival): Point {
    return arrival === 'returned' ? { x: 600, y: 420 } : AURORA.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return resolveVillageCollision(point, false);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected override get song(): SongId | undefined {
    return this.isPeace ? 'dawn' : 'eve';
  }

  protected override get daylight(): Daylight {
    return this.isPeace ? { dark: 0xfff2e4, night: 0 } : { dark: 0x4a4078, night: 0.9 };
  }

  protected buildWorld(): void {
    this.hasBegun = false;
    this.add.image(0, 0, 'village-ground').setOrigin(0);
    for (const { from, kind, x, y } of this.pieces())
      this.add.image(x, y, artKey(from, kind)).setOrigin(0.5, 1).setDepth(y);
    for (const { kind, x, y } of PROPS)
      if (kind === 'lamp')
        addGlow(this, x, y - 52, { radius: 60, alpha: 0.24, depth: y + 1, color: 0xffc070 });
    addMotes(this, AURORA, {
      colors: this.isPeace ? [0xffffff, 0xf4a8b8] : STAR_COLORS,
      count: 70,
      depth: this.front - 3,
      look: this.isPeace ? 'page' : 'dust',
    });
    this.interactions = [
      ...crowd
        // Só vem quem o herói conheceu.
        .filter(({ id }) => id !== 'zuzu' || progressStore.getState().arena.step === 'won')
        .map((npc) => this.addVillager(npc)),
      this.addVillager(NAYA, async () => {
        await this.tell(eveLines.naya);
        sessionStore.setState({ phase: 'playing' });
      }),
      {
        x: 600,
        y: 300,
        label: eveLabels.maelis,
        isActive: () => !this.isPeace,
        run: async () => this.leaveTo('House'),
      },
    ];
    if (this.isPeace) return;
    this.hangDoor();
    this.interactions.push({
      x: DOOR.x,
      y: DOOR.y + 22,
      label: eveLabels.door,
      isActive: () => progressStore.getState().farewell !== '',
      run: () => this.goUp(),
    });
  }

  /** A porta: enorme, acima dos telhados, com a setinha embaixo. */
  private hangDoor(): void {
    const door = this.add
      .sprite(DOOR.x, DOOR.y, lastArt('door'), 0)
      .setOrigin(0.5, 1)
      .setDepth(DOOR.y);
    const glow = addGlow(this, DOOR.x, DOOR.y - 90, {
      radius: 150,
      alpha: 0.5,
      depth: DOOR.y - 1,
      color: GOLD,
    });
    const arrow = this.add
      .triangle(DOOR.x, DOOR.y - 214, 0, 0, 18, 0, 9, 16, 0xffd166)
      .setDepth(this.front - 2);
    this.tweens.add({
      targets: arrow,
      y: arrow.y + 9,
      duration: 640,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.tweens.add({
      targets: [door],
      y: DOOR.y - 5,
      duration: 2300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.tweens.add({ targets: glow, alpha: 0.75, duration: 1700, yoyo: true, repeat: -1 });
  }

  protected tick(): void {
    if (this.hasBegun) return;
    this.hasBegun = true;
    const { finale, farewell } = progressStore.getState();
    if (finale === 'unseen') progressStore.setState({ finale: 'eve' });
    if (finale !== 'peace' && farewell === '') void this.arriving();
  }

  private async arriving(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = { x: DOOR.x, y: DOOR.y - 90 };
    await this.wait(1800);
    await this.tell(eveLines.arrives);
    this.focus = undefined;
    sessionStore.setState({ phase: 'playing' });
  }

  private async goUp(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    playSound('gate');
    this.focus = { x: DOOR.x, y: DOOR.y - 80 };
    const door = this.children.list.find(
      (item): item is Phaser.GameObjects.Sprite =>
        'texture' in item && (item as Phaser.GameObjects.Sprite).texture.key === lastArt('door'),
    );
    door?.setFrame(1);
    this.cameras.main.shake(700, 0.006);
    await this.hero.walkTo(DOOR.x, DOOR.y + 6);
    this.hero.face('up');
    this.cameras.main.fadeOut(1300, 255, 251, 224);
    await this.wait(1400);
    progressStore.setState({ finale: 'door' });
    this.scene.start('StarDoor', { arrival: 'walked' });
  }
}
