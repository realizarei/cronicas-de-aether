import {
  arrivalLines,
  cityTalks,
  meetLines,
  vitraliaLabels,
} from '@/content/dialogues/chapterTwelve';
import { CITY } from '@/content/maps/vitralia';
import { trueNaya } from '@/content/npcs/cristalys';
import { scarredVesper } from '@/content/npcs/mine';
import type { Npc } from '@/content/npcs/types';
import { alva, lino, relicario } from '@/content/npcs/vitralia';
import { SOCKS } from '@/content/vitralia';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect, type Rect } from '@/core/movement/rect';
import { playSound } from '@/shared/audio/playSound';
import { isVesperGone, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { addMotes } from '../effects/motes';
import { Villager } from '../entities/Villager';
import type { HeroMove } from '../systems/HeroController';
import { GLASS_COLORS, loadVitraliaArt, vitraliaArt } from '../vitralia/art';
import { keepOutOfRect } from '../vitralia/obstacles';
import { wearSocks } from '../vitralia/socks';
import { AdventureScene, type Arrival } from './AdventureScene';

const { floor, canal, bridge, door } = CITY;
const NAYA: Npc = { ...trueNaya, x: 258, y: 182 };
const VESPER: Npc = { ...scarredVesper, x: 384, y: 186 };
const HOUSES = ['house', 'house-rose', 'house-blue'];
/** Uma bronca de cada vez. */
const SHH_EVERY = 4000;

const WALLS: readonly Rect[] = [
  ...CITY.houses.map(({ x, y }) => ({ left: x - 34, right: x + 34, top: y - 28, bottom: y })),
  ...CITY.trees.map(({ x, y }) => ({ left: x - 8, right: x + 8, top: y - 8, bottom: y })),
  // O canal, dos dois lados da ponte.
  { left: 0, right: bridge.left + 5, top: canal.top, bottom: canal.bottom + 6 },
  { left: bridge.right - 5, right: CITY.width, top: canal.top, bottom: canal.bottom + 6 },
];

/** Vitrália: a cidade de vidro onde ninguém fala alto. */
export class VitraliaScene extends AdventureScene {
  protected readonly area = CITY;
  protected override readonly respawn = 'Vitralia';
  private hasBegun = false;
  private hushed = 0;

  constructor() {
    super('Vitralia');
  }

  override preload(): void {
    super.preload();
    loadVitraliaArt(this, ['floor-city', ...HOUSES, 'tree', 'socks']);
    for (const npc of [alva, lino, NAYA, VESPER, relicario]) Villager.preload(this, npc);
  }

  protected spawnPoint(arrival: Arrival): Point {
    return arrival === 'returned' ? { x: door.x, y: door.y + 34 } : CITY.spawn;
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
    this.hushed = 0;
    this.controller.wading = SOCKS.city;
    this.add.image(0, 0, vitraliaArt('floor-city')).setOrigin(0).setDepth(-1);
    for (const [i, { x, y }] of CITY.houses.entries())
      this.add
        .image(x, y, vitraliaArt(HOUSES[i % HOUSES.length] ?? 'house'))
        .setOrigin(0.5, 1)
        .setDepth(y);
    for (const { x, y } of CITY.trees)
      this.add.image(x, y, vitraliaArt('tree')).setOrigin(0.5, 1).setDepth(y);
    // A luz atravessa tudo: a rosácea da catedral e as portas acesas.
    addGlow(this, door.x, 30, { radius: 60, alpha: 0.55, depth: 1, color: 0xd8a0d8 });
    for (const [i, { x, y }] of CITY.houses.entries())
      addGlow(this, x, y - 32, {
        radius: 46,
        alpha: 0.4,
        depth: y + 1,
        color: [0xa98fd8, 0xd8839f, 0x79a8e0][i % 3],
      });
    addMotes(this, CITY, {
      colors: GLASS_COLORS,
      count: 46,
      depth: this.front - 3,
      look: 'glint',
    });
    this.add.image(354, 408, vitraliaArt('socks')).setOrigin(0.5, 1).setDepth(408);
    const { vitralia } = progressStore.getState();
    const isAfter = vitralia === 'won' || vitralia === 'told';
    const talking = (npc: Npc, lines: typeof cityTalks.alva) =>
      this.addVillager(npc, async () => {
        await this.tell(lines ?? []);
        sessionStore.setState({ phase: 'playing' });
      });
    this.interactions = [
      talking(alva, isAfter ? cityTalks.after?.slice(0, 1) : cityTalks.alva),
      talking(lino, isAfter ? cityTalks.after?.slice(1) : cityTalks.lino),
      talking(NAYA, cityTalks.naya),
      ...(isVesperGone(progressStore.getState()) ? [] : [talking(VESPER, cityTalks.vesper)]),
      {
        x: door.x,
        y: door.y + 8,
        label: vitraliaLabels.door,
        isActive: () => progressStore.getState().vitralia !== 'unseen',
        run: () => this.enter(),
      },
    ];
  }

  protected tick(deltaMs: number): void {
    this.hushed -= deltaMs;
    if (this.hasBegun) return;
    this.hasBegun = true;
    wearSocks(this, this.hound);
    if (progressStore.getState().vitralia === 'unseen') void this.arriving();
  }

  /** Golpe pesado na cidade de vidro: a rua inteira pede silêncio. */
  protected override onHeroMove(move: HeroMove): void {
    if ((move !== 'heavy' && move !== 'slam') || this.hushed > 0) return;
    this.hushed = SHH_EVERY;
    playSound('shatter');
    this.cameras.main.shake(320, 0.006);
    this.bark(cityTalks.shh ?? []);
  }

  private async arriving(): Promise<void> {
    await this.tell(arrivalLines);
    progressStore.setState({ vitralia: 'arrived' });
    sessionStore.setState({ phase: 'playing' });
  }

  /** Na primeira vez, o dono da cidade vem até a porta. */
  private async enter(): Promise<void> {
    if (progressStore.getState().vitralia === 'arrived') {
      sessionStore.setState({ phase: 'cutscene' });
      const owner = new Villager(this, { ...relicario, x: door.x, y: door.y + 2 });
      playSound('gate');
      await this.wait(500);
      await this.tell(meetLines);
      owner.leave();
      progressStore.setState({ vitralia: 'museum' });
      sessionStore.setState({ phase: 'playing' });
    }
    this.leaveTo('Museum');
  }
}
