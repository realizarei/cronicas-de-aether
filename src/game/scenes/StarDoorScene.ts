import type * as Phaser from 'phaser';
import { doorLines, lastNotices } from '@/content/dialogues/chapterEighteen';
import { STAR_ROOM, STAR_ROOMS } from '@/content/maps/last';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect } from '@/core/movement/rect';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import type { Target } from '../combat/target';
import { addGlow, GOLD } from '../effects/light';
import { addMotes } from '../effects/motes';
import { headingTo } from '../effects/warnings';
import { lastArt, loadLastArt, STAR_COLORS } from '../last/art';
import { AdventureScene } from './AdventureScene';

const { floor, ways, spawn } = STAR_ROOM;
type Way = keyof typeof ways;
const WAYS = Object.keys(ways) as Way[];
/** Quem sai por um lado entra pelo outro. */
const ENTRY: Record<Way, Point> = {
  north: spawn,
  west: { x: 440, y: 232 },
  east: { x: 120, y: 232 },
};
const propKey = (art: string) => `memory-${art}`;
let hasSeenStart = false;

/** Por dentro da Estrela: os reinos como eram há cem anos, vazios, e a setinha na frente. */
export class StarDoorScene extends AdventureScene {
  protected readonly area = STAR_ROOM;
  protected override readonly respawn = 'StarDoor';
  private room = 0;
  private props: Phaser.GameObjects.Image[] = [];
  private arrow!: Phaser.GameObjects.Graphics;
  private hasBegun = false;
  private isMoving = false;

  constructor() {
    super('StarDoor');
  }

  override preload(): void {
    super.preload();
    loadLastArt(this, ['floor-room']);
    for (const { art } of STAR_ROOMS.flatMap(({ props }) => props))
      if (!this.textures.exists(propKey(art))) this.load.image(propKey(art), `assets/${art}.png`);
  }

  protected spawnPoint(): Point {
    return spawn;
  }

  protected resolveCollision(point: Point): Point {
    const inside = keepInsideRect(point, floor);
    const [cx, cy] = [280, 240];
    const far = Math.hypot((inside.x - cx) / 214, (inside.y - cy) / 102);
    const isOnWay = WAYS.some(
      (way) => Math.hypot(inside.x - ways[way].x, inside.y - ways[way].y) < 34,
    );
    if (far <= 1 || isOnWay) return inside;
    return { x: cx + (inside.x - cx) / far, y: cy + (inside.y - cy) / far };
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    this.room = 0;
    this.props = [];
    this.hasBegun = false;
    this.isMoving = false;
    this.add.image(0, 0, lastArt('floor-room')).setOrigin(0).setDepth(-1);
    for (const way of WAYS)
      addGlow(this, ways[way].x, ways[way].y - 6, {
        radius: 50,
        alpha: 0.4,
        depth: 1,
        color: 0x9c8cd8,
      });
    addMotes(this, STAR_ROOM, {
      colors: STAR_COLORS,
      count: 46,
      depth: this.front - 3,
      look: 'glint',
    });
    addMotes(this, STAR_ROOM, { colors: [0xb8a8e8, 0x7c6cb8], count: 34, depth: this.front - 3 });
    this.arrow = this.add.graphics().setDepth(this.front - 1);
    this.interactions = [];
    this.furnish();
  }

  /** As coisas de cada reino, apagadas como quem lembra. */
  private furnish(): void {
    for (const prop of this.props) prop.destroy();
    this.props = (STAR_ROOMS[this.room]?.props ?? []).map(({ art, x, y }) =>
      this.add
        .image(x, y, propKey(art))
        .setOrigin(0.5, 1)
        .setDepth(y)
        .setTint(0xb0a4e0)
        .setAlpha(0.9),
    );
  }

  protected tick(): void {
    if (progressStore.getState().finale !== 'door') {
      this.leaveTo('Shadow');
      return;
    }
    if (!this.hasBegun) {
      this.hasBegun = true;
      if (!hasSeenStart) void this.begin();
      else this.name();
      return;
    }
    this.point();
    if (this.isMoving) return;
    const { hero } = this;
    const way = WAYS.find((id) => Math.hypot(hero.x - ways[id].x, hero.y - ways[id].y) < 15);
    if (way) void this.cross(way);
  }

  private async begin(): Promise<void> {
    hasSeenStart = true;
    await this.tell(doorLines.enters);
    showNotice(lastNotices.arrow.title, lastNotices.arrow.text);
    this.name();
    sessionStore.setState({ phase: 'playing' });
  }

  private name(): void {
    this.bark([{ speaker: '', text: doorLines.rooms[this.room] ?? '' }]);
  }

  /** A setinha do guia, dourada, em volta do herói. */
  private point(): void {
    const way = STAR_ROOMS[this.room]?.way ?? 'north';
    const { x, y } = this.hero;
    const to = headingTo({ x, y }, ways[way]);
    const far = 34 + Math.sin(this.time.now / 170) * 3;
    const tip = { x: x + to.x * (far + 9), y: y - 12 + to.y * (far + 9) };
    const base = { x: x + to.x * far, y: y - 12 + to.y * far };
    this.arrow
      .clear()
      .fillStyle(0x0c0a1a, 1)
      .fillTriangle(
        tip.x + to.x * 3,
        tip.y + to.y * 3,
        base.x - to.y * 9,
        base.y + to.x * 9,
        base.x + to.y * 9,
        base.y - to.x * 9,
      )
      .fillStyle(GOLD, 1)
      .fillTriangle(
        tip.x,
        tip.y,
        base.x - to.y * 6,
        base.y + to.x * 6,
        base.x + to.y * 6,
        base.y - to.x * 6,
      );
  }

  private async cross(way: Way): Promise<void> {
    this.isMoving = true;
    const isRight = way === STAR_ROOMS[this.room]?.way;
    sessionStore.setState({ phase: 'cutscene' });
    playSound(isRight ? 'shimmer' : 'sink');
    this.cameras.main.fadeOut(320, 12, 10, 26);
    await this.wait(360);
    if (isRight) this.room += 1;
    if (this.room >= STAR_ROOMS.length) {
      progressStore.setState({ finale: 'shadow' });
      this.scene.start('Shadow', { arrival: 'walked' });
      return;
    }
    const at = ENTRY[way];
    this.hero.setPosition(at.x, at.y);
    this.furnish();
    this.cameras.main.fadeIn(380, 12, 10, 26);
    if (isRight) this.name();
    else this.bark([{ speaker: '', text: doorLines.wrong }]);
    this.isMoving = false;
    sessionStore.setState({ phase: 'playing' });
  }
}
