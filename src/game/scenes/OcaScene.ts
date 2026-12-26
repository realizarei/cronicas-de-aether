import * as Phaser from 'phaser';
import {
  letterLines,
  ocaLabels,
  ocaLines,
  ocaNotices,
  wallLines,
} from '@/content/dialogues/chapterSixteen';
import { HOLLOW } from '@/content/maps/oca';
import { trueNaya } from '@/content/npcs/cristalys';
import { sweeper } from '@/content/npcs/oca';
import type { Npc } from '@/content/npcs/types';
import type { DialogueLine } from '@/core/dialogue/types';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect, type Rect } from '@/core/movement/rect';
import { setHush } from '@/shared/audio/engine';
import { cutMusic } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { promptStore } from '@/shared/stores/promptStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import type { Target } from '../combat/target';
import { dreamArt } from '../dream/art';
import { drainColor } from '../effects/fade';
import { Villager } from '../entities/Villager';
import { loadOcaArt, ocaArt } from '../oca/art';
import { askSentence, cancelSentence } from '../systems/askSentence';
import { keepOutOfRect } from '../vitralia/obstacles';
import { AdventureScene, type Arrival } from './AdventureScene';

const { floor, square, wall, kite } = HOLLOW;
const NAYA: Npc = { ...trueNaya, x: 172, y: 440 };
const box = ({ x, y }: Point, half: number, tall: number): Rect => ({
  left: x - half,
  right: x + half,
  top: y - tall,
  bottom: y,
});
const WALLS: readonly Rect[] = [
  ...HOLLOW.houses.map((at) => box(at, 50, 34)),
  ...HOLLOW.tables.map((at) => box(at, 46, 28)),
  ...HOLLOW.trees.map((at) => box(at, 9, 8)),
  box(wall, 104, 18),
];

/** Oca: não há música, não há cor, e os passos não fazem som. */
export class OcaScene extends AdventureScene {
  protected readonly area = HOLLOW;
  protected override readonly respawn = 'Oca';
  private hasBegun = false;
  private girl!: Villager;
  private sweeps = 0;
  private isBusy = false;

  constructor() {
    super('Oca');
  }

  override preload(): void {
    super.preload();
    loadOcaArt(this, ['floor-town', 'house', 'table', 'tree', 'kite', 'wall', 'dust']);
    for (const npc of [sweeper, NAYA]) Villager.preload(this, npc);
  }

  private get step() {
    return progressStore.getState().oca;
  }

  /** Depois que o Resto se senta, o som volta. A cor, não. */
  private get isQuiet(): boolean {
    return this.step !== 'quiet' && this.step !== 'told';
  }

  protected spawnPoint(arrival: Arrival): Point {
    return arrival === 'returned' ? { x: square.x, y: square.y + 30 } : HOLLOW.spawn;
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
    this.isBusy = false;
    this.sweeps = 0;
    cutMusic();
    setHush(this.isQuiet);
    this.events.once('shutdown', () => {
      setHush(false);
      cancelSentence();
      promptStore.setState({ blinks: false });
    });
    const put = (name: string, { x, y }: Point, depth = y) =>
      this.add.image(x, y, ocaArt(name)).setOrigin(0.5, 1).setDepth(depth);
    this.add.image(0, 0, ocaArt('floor-town')).setOrigin(0).setDepth(-1);
    for (const at of HOLLOW.houses) put('house', at);
    for (const at of HOLLOW.tables) put('table', at);
    for (const at of HOLLOW.trees) put('tree', at);
    put('kite', kite, this.front - 4);
    put('wall', wall);
    this.girl = new Villager(this, sweeper);
    if (progressStore.getState().dust) this.showDust();
    const read = (at: Point, label: string, lines: readonly DialogueLine[]) => ({
      x: at.x,
      y: at.y + 10,
      label,
      run: () => this.say(lines),
    });
    this.interactions = [
      this.addVillager(NAYA, () => this.say(ocaLines.naya)),
      { x: sweeper.x, y: sweeper.y + 12, label: ocaLabels.girl, run: () => this.meetGirl() },
      ...HOLLOW.tables.map((at) => read(at, ocaLabels.table, ocaLines.table)),
      read({ x: kite.x, y: kite.y + 14 }, ocaLabels.kite, ocaLines.kite),
      {
        ...square,
        label: ocaLabels.square,
        isActive: () => this.step === 'answered' || this.step === 'rest',
        run: async () => this.leaveTo('Resto'),
      },
      {
        x: wall.x,
        y: wall.y + 12,
        label: ocaLabels.wall,
        isActive: () => !this.isQuiet,
        run: () => this.readWall(),
      },
    ];
  }

  protected tick(deltaMs: number): void {
    this.breathe(deltaMs);
    if (this.hasBegun) return;
    this.hasBegun = true;
    this.fade();
    if (this.step === 'unseen') void this.arriving();
  }

  /** Tudo ali perdeu a cor, menos o herói. */
  private fade(): void {
    const naya = this.villagerOf('naya');
    if (naya) drainColor(naya, 1);
    if (this.hound) drainColor(this.hound.sprite, 1);
    for (const item of this.children.list)
      if (item instanceof Phaser.GameObjects.Image && item.texture.key === dreamArt('tent'))
        drainColor(item, 1);
  }

  protected override settle(deltaMs: number): void {
    this.breathe(deltaMs);
  }

  /** Só ela se mexe: a vassoura vai e volta, e mais nada. */
  private breathe(deltaMs: number): void {
    if (!this.girl) return;
    this.sweeps += deltaMs;
    this.girl.setAngle(Math.sin(this.sweeps / 420) * 5);
  }

  private async say(lines: readonly DialogueLine[]): Promise<void> {
    await this.tell(lines);
    sessionStore.setState({ phase: 'playing' });
  }

  private async arriving(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(1800);
    progressStore.setState({ oca: 'arrived' });
    await this.say(ocaLines.arrives);
  }

  private showDust(): void {
    const at = { x: sweeper.x + 44, y: sweeper.y + 16 };
    this.add.image(at.x, at.y, ocaArt('dust')).setDepth(1);
  }

  /** Ela escreve no pó, e o herói responde com a pena. */
  private async meetGirl(): Promise<void> {
    if (this.isBusy) return;
    if (progressStore.getState().dust) {
      await this.say(ocaLines.again);
      return;
    }
    this.isBusy = true;
    this.girl.lookAt(this.hero);
    await this.tell(ocaLines.girl);
    const dust = await askSentence(ocaLines.asks);
    progressStore.setState({ dust, oca: this.step === 'arrived' ? 'answered' : this.step });
    this.showDust();
    await this.tell([{ speaker: '', text: `“${dust}”` }, ...ocaLines.reads]);
    this.girl.face('down');
    this.isBusy = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** A frase, a página e a letra do herói. */
  private async readWall(): Promise<void> {
    if (this.isBusy) return;
    if (this.step === 'told') {
      await this.say(wallLines);
      return;
    }
    this.isBusy = true;
    this.hero.face('up');
    this.focus = { x: wall.x, y: wall.y - 24 };
    await this.tell(wallLines);
    sessionStore.setState({ phase: 'cutscene' });
    // É o nome da tecla. Ela pisca uma vez, sem luta nenhuma.
    promptStore.setState({ blinks: true });
    playSound('heart');
    await this.wait(2600);
    promptStore.setState({ blinks: false });
    const naya = this.villagerOf('naya');
    if (naya) {
      naya.settleAt({ x: wall.x - 90, y: wall.y + 70 });
      await naya.walkTo({ x: wall.x - 30, y: wall.y + 20 });
      naya.face('up');
    }
    await this.tell(letterLines.shows);
    const { sentence } = progressStore.getState();
    await this.tell([
      { speaker: '', text: '“Só mais um pouco.”' },
      { speaker: '', text: `“${sentence || 'Eu volto.'}”` },
      ...letterLines.same,
    ]);
    const answer = await this.choose(letterLines.asks, letterLines.answers);
    await this.tell([...(letterLines.replies[answer] ?? []), ...letterLines.because]);
    progressStore.setState({ oca: 'told' });
    playSound('shimmer');
    showNotice(ocaNotices.prize.title, ocaNotices.prize.text);
    this.focus = undefined;
    this.isBusy = false;
    sessionStore.setState({ phase: 'playing' });
  }
}
