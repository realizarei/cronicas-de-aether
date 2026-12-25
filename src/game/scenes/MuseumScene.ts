import {
  freedTalks,
  heardLines,
  museumLines,
  vitraliaLabels,
  vitraliaNotices,
  wakeLines,
} from '@/content/dialogues/chapterTwelve';
import { type CaseId, MUSEUM } from '@/content/maps/vitralia';
import type { Npc } from '@/content/npcs/types';
import { carteira, menino, noiva, padeiro } from '@/content/npcs/vitralia';
import { LATCH, NOISE, SOCKS } from '@/content/vitralia';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect, type Rect } from '@/core/movement/rect';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks, SQUASH } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { addMotes } from '../effects/motes';
import { Villager } from '../entities/Villager';
import type { HeroMove } from '../systems/HeroController';
import { GLASS_COLORS, loadVitraliaArt, vitraliaArt } from '../vitralia/art';
import { keepOutOfRect } from '../vitralia/obstacles';
import { wearSocks } from '../vitralia/socks';
import { AdventureScene, type Arrival, type Interaction } from './AdventureScene';

const { floor, door, cases } = MUSEUM;
const PEOPLE: Record<CaseId, Npc> = { noiva, padeiro, menino, carteira };
const WALLS: readonly Rect[] = cases.map(({ x, y }) => ({
  left: x - 20,
  right: x + 20,
  top: y - 12,
  bottom: y + 3,
}));

interface Exhibit extends Point {
  id: CaseId;
  glass: Phaser.GameObjects.Sprite;
  person: Villager;
  entry: Interaction;
}

const isFree = (id: CaseId) => progressStore.getState().released.includes(id);

/** O museu: andar devagar e abrir vitrines sem fazer barulho. */
export class MuseumScene extends AdventureScene {
  protected readonly area = MUSEUM;
  protected override readonly respawn = 'Museum';
  private exhibits: Exhibit[] = [];
  private latch: { exhibit: Exhibit; time: number; turns: number } | undefined;
  private noise = 0;
  private bar!: Phaser.GameObjects.Graphics;
  private standing: Point | undefined;
  private hasBegun = false;
  private isHeard = false;

  constructor() {
    super('Museum');
  }

  override preload(): void {
    super.preload();
    loadVitraliaArt(this, ['floor-museum', 'case']);
    for (const npc of Object.values(PEOPLE)) Villager.preload(this, npc);
  }

  protected spawnPoint(arrival: Arrival): Point {
    return arrival === 'returned' ? { x: door.x, y: door.y + 30 } : MUSEUM.spawn;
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
    this.latch = undefined;
    this.noise = 0;
    this.standing = undefined;
    this.hasBegun = false;
    this.isHeard = false;
    // Quem saiu no meio da última conversa encontra o caminho já livre.
    const { released, vitralia } = progressStore.getState();
    if (vitralia === 'museum' && released.length >= cases.length)
      progressStore.setState({ vitralia: 'freed' });
    this.controller.wading = SOCKS.museum;
    this.add.image(0, 0, vitraliaArt('floor-museum')).setOrigin(0).setDepth(-1);
    for (const [i, x] of [80, 176, 464, 560].entries())
      addGlow(this, x, 50, {
        radius: 60,
        alpha: 0.45,
        depth: 1,
        color: [0xa98fd8, 0xd8839f, 0x79a8e0][i % 3],
      });
    addMotes(this, MUSEUM, { colors: GLASS_COLORS, count: 34, depth: this.front - 3 });
    this.interactions = [];
    this.exhibits = cases.map((spot) => this.exhibit(spot));
    this.bar = this.add.graphics().setDepth(this.front + 1);
    this.interactions.push(...this.exhibits.map(({ entry }) => entry), {
      x: door.x,
      y: door.y + 8,
      label: vitraliaLabels.deeper,
      isActive: () =>
        ['freed', 'relicary', 'won', 'told'].includes(progressStore.getState().vitralia),
      run: async () => this.leaveTo('Reliquary'),
    });
  }

  protected tick(deltaMs: number): void {
    if (!this.hasBegun) {
      this.hasBegun = true;
      wearSocks(this, this.hound);
      const { vitralia, released } = progressStore.getState();
      if (vitralia === 'museum' && !released.length) void this.arriving();
      return;
    }
    const wasQuiet = this.noise < 1;
    this.listen();
    this.noise = Math.max(0, this.noise - (NOISE.calm * deltaMs) / 1000);
    this.turnLatch(deltaMs);
    this.drawBar();
    this.drawLatch();
    if (!wasQuiet) this.noise = 1;
    const { x, y } = this.hero;
    if (y >= floor.bottom - 2 && Math.abs(x - MUSEUM.spawn.x) < 40)
      this.leaveTo('Vitralia', 'returned');
  }

  protected override onHeroMove(move: HeroMove): void {
    const loud = { swing: NOISE.swing, roll: NOISE.roll, skill: NOISE.skill };
    if (move === 'heavy' || move === 'slam') this.makeNoise(NOISE.loud);
    else if (move !== 'hollow') this.makeNoise(loud[move]);
  }

  /** Depois de libertos os quatro, nada mais incomoda o dono. */
  private get isWatched(): boolean {
    return progressStore.getState().vitralia === 'museum';
  }

  private makeNoise(amount: number): void {
    if (!this.isWatched || this.isHeard) return;
    this.noise = Math.min(1, this.noise + amount);
    if (this.noise >= 1) void this.caught();
  }

  /** Piso fino canta quando alguém entra nele. */
  private listen(): void {
    const { x, y } = this.hero;
    const tile = this.controller.isInAir
      ? undefined
      : MUSEUM.chimes.find(
          (spot) => Math.hypot(x - spot.x, (y - spot.y) / SQUASH) < MUSEUM.chimeRadius,
        );
    if (tile && tile !== this.standing) {
      playSound('clink');
      playSparks(this, tile, GLASS_COLORS, 8, 3);
      this.makeNoise(NOISE.chime);
    }
    this.standing = tile;
  }

  private drawBar(): void {
    this.bar.clear();
    if (this.noise <= 0.02 || !this.isWatched) return;
    const x = Math.round(this.hero.x) - 14;
    const y = Math.round(this.hero.y) - 36;
    const color = this.noise > 0.66 ? 0xff8a7a : this.noise > 0.33 ? 0xffd166 : 0xe3f6f0;
    this.bar
      .fillStyle(0x0d1d1d, 0.85)
      .fillRect(x - 1, y - 1, 30, 5)
      .fillStyle(color, 1)
      .fillRect(x, y, Math.round(28 * this.noise), 3);
  }

  private async caught(): Promise<void> {
    this.isHeard = true;
    this.stopLatch();
    sessionStore.setState({ phase: 'cutscene' });
    playSound('shh');
    await this.tell(heardLines.heard);
    this.cameras.main.fadeOut(500, 13, 10, 34);
    await this.wait(600);
    this.hero.setPosition(MUSEUM.spawn.x, MUSEUM.spawn.y);
    this.noise = 0;
    this.bar.clear();
    this.cameras.main.fadeIn(500, 13, 10, 34);
    await this.tell(heardLines.back);
    this.isHeard = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private async arriving(): Promise<void> {
    await this.tell(museumLines);
    showNotice(vitraliaNotices.noise.title, vitraliaNotices.noise.text);
    sessionStore.setState({ phase: 'playing' });
  }

  private exhibit({ id, x, y }: (typeof cases)[number]): Exhibit {
    const npc = PEOPLE[id];
    const free = isFree(id);
    const person = new Villager(this, { ...npc, x, y: y - 7 });
    person.setDepth(y - 1);
    const glass = this.add
      .sprite(x, y + 2, vitraliaArt('case'), free ? 1 : 0)
      .setOrigin(0.5, 1)
      .setDepth(y);
    const entry: Interaction = {
      x,
      y: y + 16,
      label: vitraliaLabels.open,
      isActive: () => !isFree(id) && this.isWatched,
      run: async () => this.touchLatch(exhibit),
    };
    const exhibit: Exhibit = { id, x, y, glass, person, entry };
    if (free) this.stepOut(exhibit);
    else {
      person.anims.stop();
      person.setTint(0xb4e3d8);
    }
    return exhibit;
  }

  /** Quem saiu fica ao lado da própria vitrine. */
  private stepOut({ id, x, y, person }: Exhibit): void {
    const spot = { x: x + (x < MUSEUM.width / 2 ? 34 : -34), y: y + 6 };
    person.clearTint();
    person.settleAt(spot);
    person.face('down');
    this.interactions.push({
      ...spot,
      label: `Falar com ${PEOPLE[id].name.replace(/^O /, 'o ').replace(/^A /, 'a ')}`,
      run: async () => {
        person.lookAt(this.hero);
        await this.tell(freedTalks[id]);
        sessionStore.setState({ phase: 'playing' });
      },
    });
  }

  /** Um toque segura o trinco; os seguintes giram, se o anel estiver apertado. */
  private touchLatch(exhibit: Exhibit): void {
    this.hero.face(
      exhibit.x < this.hero.x - 12 ? 'left' : exhibit.x > this.hero.x + 12 ? 'right' : 'up',
    );
    if (this.latch?.exhibit !== exhibit) {
      this.stopLatch();
      this.latch = { exhibit, time: 0, turns: 0 };
      exhibit.entry.label = vitraliaLabels.turn;
      playSound('latch');
      return;
    }
    const share = (this.latch.time % LATCH.periodMs) / LATCH.periodMs;
    if (share < 1 - LATCH.window) {
      this.latch.turns = 0;
      this.latch.time = 0;
      playSound('clink');
      this.makeNoise(NOISE.latch);
      return;
    }
    this.latch.turns += 1;
    this.latch.time = 0;
    playSound('latch');
    playSparks(this, { x: exhibit.x, y: exhibit.y - 20 }, GLASS_COLORS, 8, exhibit.y + 2);
    if (this.latch.turns >= LATCH.turns) void this.release(exhibit);
  }

  private stopLatch(): void {
    if (this.latch) this.latch.exhibit.entry.label = vitraliaLabels.open;
    this.latch = undefined;
  }

  /** O anel fecha sobre o trinco; os pontos contam as voltas dadas. */
  private turnLatch(deltaMs: number): void {
    const { latch } = this;
    if (!latch) return;
    latch.time += deltaMs;
    const { x, y } = latch.exhibit;
    if (Math.hypot(this.hero.x - x, this.hero.y - y - 16) > LATCH.reach) {
      this.stopLatch();
      return;
    }
  }

  private drawLatch(): void {
    const { latch } = this;
    if (!latch) return;
    const { x, y } = latch.exhibit;
    const share = (latch.time % LATCH.periodMs) / LATCH.periodMs;
    const ready = share >= 1 - LATCH.window;
    this.bar
      .lineStyle(2, 0xe3f6f0, 0.9)
      .strokeCircle(x, y - 22, 6)
      .lineStyle(2, ready ? 0xffd166 : 0x7cc6b8, 1)
      .strokeCircle(x, y - 22, 6 + (1 - share) * 20);
    for (let i = 0; i < LATCH.turns; i++)
      this.bar
        .fillStyle(i < latch.turns ? 0xffd166 : 0x356662, 1)
        .fillCircle(x - 8 + i * 8, y - 58, 3);
  }

  private async release(exhibit: Exhibit): Promise<void> {
    this.stopLatch();
    sessionStore.setState({ phase: 'cutscene' });
    this.bar.clear();
    this.noise = 0;
    const released = [...progressStore.getState().released, exhibit.id];
    progressStore.setState({ released });
    exhibit.glass.setFrame(1);
    playSound('gate');
    await this.wait(400);
    this.stepOut(exhibit);
    await this.tell(wakeLines[exhibit.id]);
    if (released.length === cases.length) {
      progressStore.setState({ vitralia: 'freed' });
      playSound('shimmer');
    }
    sessionStore.setState({ phase: 'playing' });
  }
}
