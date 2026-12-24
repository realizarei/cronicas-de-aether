import {
  arrivalLines,
  liesLine,
  nayaTalks,
  paginaraLabels,
  puzzles,
  sentenceTaken,
  virgulaLines,
  virgulaTalks,
} from '@/content/dialogues/chapterEleven';
import { HERO } from '@/content/dialogues/chapterOne';
import { LIBRARY, type PuzzleId } from '@/content/maps/paginara';
import { trueNaya } from '@/content/npcs/cristalys';
import { virgula } from '@/content/npcs/paginara';
import type { Npc } from '@/content/npcs/types';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect, type Rect } from '@/core/movement/rect';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { addMotes } from '../effects/motes';
import { Villager } from '../entities/Villager';
import { loadPaginaraArt, PAPER_COLORS, paginaraArt } from '../paginara/art';
import { PaperFoe, type PaperKind } from '../paginara/PaperFoe';
import { askSentence, cancelSentence } from '../systems/askSentence';
import { AdventureScene, type Arrival, type Interaction } from './AdventureScene';

const { floor, barriers } = LIBRARY;
const NAYA: Npc = { ...trueNaya, ...LIBRARY.naya };
const LATER = 'Depois eu volto';
/** Recortados a mais que uma mentira pode soltar, por visita. */
const MOST_LIES = 3;

const isWritten = (id: PuzzleId) => progressStore.getState().written.includes(id);
const hasQuill = () => !['unseen', 'arrived'].includes(progressStore.getState().paginara);

/** O pedaço do salão entre dois obstáculos onde um ponto está. */
function stretchOf({ x }: Point): Rect {
  const before = barriers.filter((barrier) => barrier.to < x).at(-1);
  const after = barriers.find((barrier) => barrier.from > x);
  return {
    ...floor,
    left: before ? before.to + 8 : floor.left,
    right: after ? after.from - 8 : floor.right,
  };
}

/** A biblioteca de Páginara: aqui tudo o que se escreve acontece. */
export class LibraryScene extends AdventureScene {
  protected readonly area = LIBRARY;
  protected override readonly respawn = 'Library';
  private foes: PaperFoe[] = [];
  private closed: Partial<Record<PuzzleId, Phaser.GameObjects.GameObject[]>> = {};
  private lies = 0;
  private hasBegun = false;

  constructor() {
    super('Library');
  }

  override preload(): void {
    super.preload();
    loadPaginaraArt(this, [
      'floor-library',
      'desk',
      'tower',
      'candle',
      'bridge',
      'stumps',
      'wall',
      'wall-open',
      'knob',
      'pile',
      'flame',
      'soldier',
      'thrower',
    ]);
    for (const npc of [virgula, NAYA]) Villager.preload(this, npc);
  }

  protected spawnPoint(arrival: Arrival): Point {
    return arrival === 'returned' ? LIBRARY.back : LIBRARY.spawn;
  }

  protected resolveCollision(point: Point): Point {
    const next = barriers.find(({ id }) => !isWritten(id));
    const right = next ? next.from - 8 : floor.right;
    return keepInsideRect(point, { ...floor, right });
  }

  protected blocksShot({ x }: Point): boolean {
    return barriers.some(
      ({ id, from, to }) => id === 'door' && !isWritten(id) && x > from && x < to,
    );
  }

  protected targets(): readonly Target[] {
    return this.foes.filter((foe) => foe.alive);
  }

  protected buildWorld(): void {
    this.foes = [];
    this.closed = {};
    this.lies = 0;
    this.hasBegun = false;
    this.events.once('shutdown', cancelSentence);
    this.add.image(0, 0, paginaraArt('floor-library')).setOrigin(0);
    this.anims.exists('paginara-candle') ||
      this.anims.create({
        key: 'paginara-candle',
        frames: this.anims.generateFrameNumbers(paginaraArt('candle'), { start: 0, end: 1 }),
        frameRate: 5,
        repeat: -1,
      });
    this.anims.exists('paginara-flame') ||
      this.anims.create({
        key: 'paginara-flame',
        frames: this.anims.generateFrameNumbers(paginaraArt('flame'), { start: 0, end: 1 }),
        frameRate: 7,
        repeat: -1,
      });
    for (let x = 70; x < LIBRARY.width; x += 170) {
      this.add
        .sprite(x, floor.top + 4, paginaraArt('candle'))
        .setOrigin(0.5, 1)
        .setDepth(floor.top + 4)
        .play('paginara-candle');
      addGlow(this, x, floor.top - 18, {
        radius: 46,
        alpha: 0.45,
        depth: floor.top + 5,
        color: 0xffc45a,
      });
    }
    const { x, y } = LIBRARY.virgula;
    this.add
      .image(x + 52, y + 4, paginaraArt('desk'))
      .setOrigin(0.5, 1)
      .setDepth(y + 4);
    // Torres de livros encostadas na estante, com uma vela esquecida em cima.
    for (const [tx, ty] of [
      [168, 107],
      [560, 106],
      [846, 107],
      [1190, 106],
      [1340, 107],
    ] as const) {
      this.add.image(tx, ty, paginaraArt('tower')).setOrigin(0.5, 1).setDepth(ty);
      addGlow(this, tx, ty - 66, { radius: 34, alpha: 0.5, depth: ty + 1, color: 0xffb060 });
    }
    addMotes(this, LIBRARY, {
      colors: PAPER_COLORS.slice(0, 2),
      count: 40,
      depth: this.front - 3,
      look: 'page',
    });
    this.buildBarriers();
    for (const { kind, x: fx, y: fy } of LIBRARY.foes) this.spawnFoe(kind, { x: fx, y: fy });
    this.interactions = [
      this.addVillager(virgula, () => this.talkToVirgula()),
      this.addVillager(NAYA, () => this.talk(NAYA.name, nayaTalks.library)),
      ...barriers.map((barrier) => this.writeAt(barrier.id, barrier.clue)),
    ];
  }

  protected tick(deltaMs: number): void {
    if (!this.hasBegun) {
      this.hasBegun = true;
      if (progressStore.getState().paginara === 'unseen') void this.arriving();
    }
    for (const foe of this.foes) foe.update(deltaMs);
    if (this.hero.x > LIBRARY.exit) this.leaveTo('Rascunho');
  }

  private async arriving(): Promise<void> {
    await this.tell(arrivalLines);
    progressStore.setState({ paginara: 'arrived' });
    sessionStore.setState({ phase: 'playing' });
  }

  private spawnFoe(kind: PaperKind, home: Point): void {
    const room = stretchOf(home);
    const foe = new PaperFoe(this, kind, home, {
      hero: this.controller,
      shots: this.shots,
      resolve: (point) => keepInsideRect(point, room),
      onDeath: (dead) => this.reward(dead.enemy.xp),
    });
    this.foes.push(foe);
  }

  /** Rio de tinta, porta pintada e fogo: cada um some quando a verdade é escrita. */
  private buildBarriers(): void {
    for (const { id, from, to, clue } of barriers) {
      const middle = (from + to) / 2;
      if (id === 'bridge') {
        if (isWritten(id)) this.addBridge(middle);
        else
          this.closed[id] = [
            this.add.image(from - 10, clue.y - 6, paginaraArt('stumps')).setDepth(3),
            this.add.image(to + 10, clue.y - 6, paginaraArt('stumps')).setDepth(3),
          ];
      } else if (id === 'door') {
        const wall = this.add
          .image(middle, floor.top - 22, paginaraArt(isWritten(id) ? 'wall-open' : 'wall'))
          .setOrigin(0.5, 0)
          .setDepth(4);
        if (!isWritten(id))
          this.closed[id] = [
            wall,
            this.add.image(from - 2, clue.y - 18, paginaraArt('knob')).setDepth(5),
          ];
      } else if (!isWritten(id)) {
        const fire: Phaser.GameObjects.GameObject[] = [];
        for (let y = floor.top + 16; y <= floor.bottom; y += 29) {
          fire.push(
            this.add.image(middle, y, paginaraArt('pile')).setOrigin(0.5, 1).setDepth(y),
            this.add
              .sprite(middle, y - 14, paginaraArt('flame'))
              .setOrigin(0.5, 1)
              .setDepth(y + 1)
              .play('paginara-flame'),
            addGlow(this, middle, y - 20, {
              radius: 34,
              alpha: 0.4,
              depth: y + 2,
              color: 0xff9238,
            }),
          );
        }
        this.closed[id] = fire;
      }
    }
  }

  private addBridge(x: number): void {
    this.add
      .image(x, floor.top - 6, paginaraArt('bridge'))
      .setOrigin(0.5, 0)
      .setDepth(1);
  }

  private writeAt(id: PuzzleId, clue: Point): Interaction {
    return {
      ...clue,
      label: paginaraLabels.write,
      isActive: () => hasQuill() && !isWritten(id),
      run: () => this.write(id, clue),
    };
  }

  private async write(id: PuzzleId, clue: Point): Promise<void> {
    const { clue: seen, options, answer, done } = puzzles[id];
    this.hero.face('right');
    const picked = await this.choose({ speaker: HERO, text: seen }, [...options, LATER]);
    sessionStore.setState({ phase: 'playing' });
    if (picked >= options.length) return;
    if (picked !== answer) {
      this.refuse(clue);
      return;
    }
    await this.tell([{ speaker: '', text: done }]);
    this.open(id);
    sessionStore.setState({ phase: 'playing' });
  }

  /** Mentira não acontece: as letras se revoltam e viram um recortado. */
  private refuse({ x, y }: Point): void {
    playSound('scratch');
    showNotice('Nada acontece', liesLine);
    this.cameras.main.shake(220, 0.006);
    if (this.lies >= MOST_LIES) return;
    this.lies += 1;
    const home = { x: x - 96, y: y + 24 };
    playSparks(this, home, PAPER_COLORS, 18, home.y + 4);
    this.spawnFoe('soldier', home);
  }

  private open(id: PuzzleId): void {
    const barrier = barriers.find((item) => item.id === id);
    if (!barrier) return;
    const middle = (barrier.from + barrier.to) / 2;
    progressStore.setState({ written: [...progressStore.getState().written, id] });
    for (const object of this.closed[id] ?? []) object.destroy();
    if (id === 'bridge') this.addBridge(middle);
    if (id === 'door')
      this.add
        .image(middle, floor.top - 22, paginaraArt('wall-open'))
        .setOrigin(0.5, 0)
        .setDepth(4);
    playSound(id === 'rain' ? 'shimmer' : 'gate');
    this.cameras.main.flash(300, 246, 238, 220);
    for (let y = floor.top + 20; y < floor.bottom; y += 34)
      playSparks(this, { x: middle, y }, PAPER_COLORS, 8, y + 4);
  }

  private async talkToVirgula(): Promise<void> {
    const { paginara, written } = progressStore.getState();
    if (paginara === 'arrived' || paginara === 'unseen') {
      await this.takeQuill();
      return;
    }
    const lines =
      paginara === 'told'
        ? virgulaTalks.after
        : written.length === barriers.length
          ? virgulaTalks.done
          : virgulaTalks.working;
    await this.tell(lines);
    sessionStore.setState({ phase: 'playing' });
  }

  /** A pena e a regra. A frase escrita aqui fica guardada até o fim. */
  private async takeQuill(): Promise<void> {
    await this.tell(virgulaLines);
    sessionStore.setState({ phase: 'cutscene' });
    const sentence = await askSentence();
    playSound('scratch');
    progressStore.setState({ paginara: 'quill', sentence });
    await this.tell(sentenceTaken);
    sessionStore.setState({ phase: 'playing' });
  }
}
