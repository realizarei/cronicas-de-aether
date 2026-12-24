import type * as Phaser from 'phaser';
import {
  cityLines,
  doorLines,
  lumenLabels,
  lumenNaya,
  smiles,
  soulLines,
} from '@/content/dialogues/chapterSeventeen';
import { WHITE_CITY } from '@/content/maps/lumen';
import { trueNaya } from '@/content/npcs/cristalys';
import { citizens, soul278 } from '@/content/npcs/lumen';
import type { Npc } from '@/content/npcs/types';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect, type Rect } from '@/core/movement/rect';
import { playSound } from '@/shared/audio/playSound';
import { keep, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import type { Target } from '../combat/target';
import { addMotes } from '../effects/motes';
import { Villager } from '../entities/Villager';
import { loadLumenArt, lumenArt, WHITE_COLORS } from '../lumen/art';
import { keepOutOfRect } from '../vitralia/obstacles';
import { AdventureScene, type Arrival } from './AdventureScene';

const { floor, fountain, door, window: hatch } = WHITE_CITY;
const NAYA: Npc = { ...trueNaya, x: 190, y: 446 };
const box = ({ x, y }: Point, half: number, tall: number): Rect => ({
  left: x - half,
  right: x + half,
  top: y - tall,
  bottom: y,
});
const WALLS: readonly Rect[] = [
  ...WHITE_CITY.houses.map((at) => box(at, 56, 34)),
  ...WHITE_CITY.statues.map((at) => box(at, 18, 12)),
  box({ x: fountain.x, y: fountain.y + 16 }, 56, 32),
];

/** Lúmen: branca, perfeita, e nada ali tem sombra. Só o herói. */
export class LumenScene extends AdventureScene {
  protected readonly area = WHITE_CITY;
  protected override readonly respawn = 'Lumen';
  private hasBegun = false;
  private water!: Phaser.GameObjects.Sprite;
  private crowd: Villager[] = [];
  private hasAsked = false;
  private time_ = 0;

  constructor() {
    super('Lumen');
  }

  override preload(): void {
    super.preload();
    loadLumenArt(this, ['floor-city', 'house', 'fountain', 'statue', 'flowers']);
    for (const npc of [...citizens, NAYA, soul278]) Villager.preload(this, npc);
  }

  private get step() {
    return progressStore.getState().lumen;
  }

  private get isAwake(): boolean {
    return this.step === 'calm' || this.step === 'told';
  }

  protected spawnPoint(arrival: Arrival): Point {
    return arrival === 'returned' ? { x: hatch.x - 20, y: hatch.y + 30 } : WHITE_CITY.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return WALLS.reduce(keepOutOfRect, keepInsideRect(point, floor));
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    this.hasBegun = false;
    this.hasAsked = false;
    this.time_ = 0;
    const put = (name: string, { x, y }: Point) =>
      this.add.image(x, y, lumenArt(name)).setOrigin(0.5, 1).setDepth(y);
    this.add.image(0, 0, lumenArt('floor-city')).setOrigin(0).setDepth(-1);
    for (const at of WHITE_CITY.houses) put('house', at);
    for (const at of WHITE_CITY.statues) put('statue', at);
    for (const at of WHITE_CITY.flowers) put('flowers', at);
    this.water = this.add
      .sprite(fountain.x, fountain.y + 20, lumenArt('fountain'), 0)
      .setOrigin(0.5, 1)
      .setDepth(fountain.y + 14);
    addMotes(this, WHITE_CITY, {
      colors: WHITE_COLORS,
      count: 40,
      depth: this.front - 3,
      look: 'page',
    });
    this.crowd = WHITE_CITY.people.map(
      (at, i) => new Villager(this, { ...(citizens[i % citizens.length] as Npc), ...at }),
    );
    for (const person of this.crowd) person.castNoShadow();
    this.interactions = [
      this.addVillager(NAYA, () => this.say(lumenNaya)),
      ...WHITE_CITY.people.map((at, i) => ({
        x: at.x,
        y: at.y,
        label: 'Falar com o morador',
        run: async () => {
          this.crowd[i]?.lookAt(this.hero);
          await this.say(smiles[i % smiles.length] ?? []);
        },
      })),
      {
        x: door.x,
        y: door.y + 10,
        label: lumenLabels.door,
        isActive: () => this.step === 'arrived' && !this.hasAsked,
        run: async () => {
          await this.tell(doorLines);
          this.hasAsked = true;
          sessionStore.setState({ phase: 'playing' });
        },
      },
      {
        ...hatch,
        label: lumenLabels.sneak,
        isActive: () =>
          (this.step === 'arrived' && this.hasAsked) ||
          ['below', 'goddess', 'seraph'].includes(this.step),
        run: async () => {
          playSound('gate');
          this.leaveTo('Beds');
        },
      },
    ];
    const { promised, kept } = progressStore.getState();
    if (this.isAwake) {
      const soul = { ...soul278, x: 300, y: 446 };
      this.interactions.push(
        this.addVillager(soul, () =>
          promised.includes('278') && !kept.includes('278')
            ? this.nameSoul()
            : this.say([
                { speaker: '278', text: 'Estou experimentando este sol. Acho que fico com ele.' },
              ]),
        ),
      );
    }
  }

  protected tick(deltaMs: number): void {
    this.live(deltaMs);
    if (this.hasBegun) return;
    this.hasBegun = true;
    if (this.step === 'unseen') void this.arriving();
  }

  protected override settle(deltaMs: number): void {
    this.live(deltaMs);
  }

  /** Todos os rostos viram junto com o herói, no mesmo instante. */
  private live(deltaMs: number): void {
    if (!this.water) return;
    const before = Math.floor(this.time_ / 900);
    this.time_ += deltaMs;
    this.water.setFrame(Math.floor(this.time_ / 240) % 2);
    if (Math.floor(this.time_ / 900) === before || this.isAwake) return;
    for (const person of this.crowd) person.lookAt(this.hero);
  }

  private async say(lines: Parameters<AdventureScene['tell']>[0]): Promise<void> {
    await this.tell(lines);
    sessionStore.setState({ phase: 'playing' });
  }

  private async arriving(): Promise<void> {
    await this.tell(cityLines);
    progressStore.setState({ lumen: 'arrived' });
    sessionStore.setState({ phase: 'playing' });
  }

  /** A promessa da alma 278. */
  private async nameSoul(): Promise<void> {
    await this.tell(soulLines.visit);
    const answer = await this.choose(soulLines.suggests, soulLines.names);
    const given = soulLines.names[answer] ?? 'Lume';
    await this.tell(soulLines.takes(given, soulLines.changed[answer] ?? 'Luma'));
    keep('278');
    this.reward(120);
    sessionStore.setState({ phase: 'playing' });
  }
}
