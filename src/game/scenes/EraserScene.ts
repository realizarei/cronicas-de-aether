import {
  eraserLines,
  eraserNotices,
  lastPage,
  paginaraLabels,
} from '@/content/dialogues/chapterEleven';
import { ERASER } from '@/content/eraser';
import { ERASER_ARENA } from '@/content/maps/paginara';
import { scarredVesper } from '@/content/npcs/mine';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect } from '@/core/movement/rect';
import { setHeat } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { eraserStore } from '@/shared/stores/eraserStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow, addPulse, GOLD } from '../effects/light';
import { addMotes } from '../effects/motes';
import { playerBody } from '../entities/heroBody';
import { Villager } from '../entities/Villager';
import { loadPaginaraArt, PAPER_COLORS, paginaraArt, RUBBER_COLORS } from '../paginara/art';
import { EraserBoss } from '../paginara/EraserBoss';
import { cellAt, cellCenter, ErasedFloor } from '../paginara/floor';
import { outlineTexture } from '../paginara/outline';
import { frameBoss } from '../systems/frameBoss';
import { AdventureScene, type Interaction } from './AdventureScene';

const { floor, cell } = ERASER_ARENA;
const LIGHTS = [0xffffff, 0xfff3b0, GOLD, 0x8fe3ee];

/** A entrada completa só da primeira vez. */
let hasHeardEntry = false;

type Stage = 'floor' | 'outline' | 'returned';

/** A luta com a Borracha: ela apaga o chão, a interface e o próprio herói. */
export class EraserScene extends AdventureScene {
  protected readonly area = ERASER_ARENA;
  protected override readonly respawn = 'Eraser';
  private boss: EraserBoss | undefined;
  private marks!: Phaser.GameObjects.Graphics;
  private holes!: Phaser.GameObjects.Graphics;
  private readonly gone = new ErasedFloor();
  private stage: Stage = 'floor';
  private hasBegun = false;
  private isTurning = false;
  private mendIn = 0;
  private mend!: Interaction;

  constructor() {
    super('Eraser');
  }

  override preload(): void {
    super.preload();
    loadPaginaraArt(this, ['floor-arena', 'eraser']);
    Villager.preload(this, scarredVesper);
  }

  protected spawnPoint(): Point {
    return ERASER_ARENA.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return keepInsideRect(point, floor);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return this.boss && !this.isTurning ? [this.boss] : [];
  }

  protected buildWorld(): void {
    // Cair no meio da luta recomeça tudo, até o que Vésper devolveu.
    if (progressStore.getState().paginara !== 'told')
      progressStore.setState({ paginara: 'eraser' });
    this.boss = undefined;
    this.stage = 'floor';
    this.hasBegun = false;
    this.isTurning = false;
    this.mendIn = 0;
    this.gone.clear();
    const clear = () => {
      bossStore.setState({ name: null, intro: null });
      eraserStore.setState({ isBlank: false });
      cutsceneStore.setState({ active: false, subtitle: null });
    };
    clear();
    this.events.once('shutdown', clear);
    this.add.image(0, 0, paginaraArt('floor-arena')).setOrigin(0).setDepth(-1);
    this.holes = this.add.graphics().setDepth(0);
    this.marks = this.add.graphics().setDepth(2);
    addMotes(this, ERASER_ARENA, {
      colors: PAPER_COLORS.slice(0, 2),
      count: 20,
      depth: this.front - 3,
      look: 'page',
    });
    for (const x of [112, 376, 640])
      addGlow(this, x, 30, { radius: 64, alpha: 0.4, depth: 1, color: 0xffb060 });
    this.mend = {
      x: ERASER_ARENA.spawn.x,
      y: ERASER_ARENA.spawn.y,
      label: paginaraLabels.mend,
      isActive: () =>
        !this.isTurning && this.mendIn <= 0 && this.gone.isNear(this.hero, ERASER.floor.mendReach),
      run: async () => this.writeBack(),
    };
    this.interactions = [this.mend];
  }

  protected tick(deltaMs: number): void {
    if (!this.hasBegun) {
      void this.begin();
      return;
    }
    if (this.isTurning) return;
    this.marks.clear();
    this.mendIn -= deltaMs;
    this.gone.update(deltaMs);
    const { boss, hero } = this;
    if (boss) {
      boss.update(deltaMs);
      this.focus = frameBoss(hero, boss.at, 116);
    }
    this.fallThrough();
    this.drawHoles();
    this.mend.x = this.hero.x;
    this.mend.y = this.hero.y;
    const { health, maxHealth } = bossStore.getState();
    if (this.stage === 'floor' && health <= maxHealth * ERASER.outlineAt) void this.turnOutline();
    else if (this.stage === 'outline' && health <= maxHealth * ERASER.returnAt)
      void this.vesperReturns();
    else if (this.stage === 'returned' && health <= 0) void this.win();
  }

  private async begin(): Promise<void> {
    this.hasBegun = true;
    this.isTurning = true;
    sessionStore.setState({ phase: 'cutscene' });
    this.boss = new EraserBoss(
      {
        scene: this,
        hero: this.controller,
        marks: this.marks,
        keep: (point) => this.resolveCollision(point),
        erase: (point, radius) => this.gone.erase(point, radius),
        wound: (damage) => this.wound(damage),
      },
      ERASER_ARENA.boss,
    );
    // Na apresentação, a tela é dele.
    this.focus = { x: this.boss.at.x, y: this.boss.at.y - 44 };
    const { name, title, health } = ERASER;
    if (!hasHeardEntry) {
      await this.tell(eraserLines.enters);
      hasHeardEntry = true;
      sessionStore.setState({ phase: 'cutscene' });
      bossStore.setState({ intro: { name, title } });
      await this.wait(2400);
    }
    bossStore.setState({ intro: null, name, health, maxHealth: health });
    setHeat(0);
    showNotice(eraserNotices.floor.title, eraserNotices.floor.text);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** A vida não passa do ponto em que a história ainda tem o que fazer. */
  private wound(damage: number): void {
    const { health, maxHealth } = bossStore.getState();
    const least = { floor: ERASER.outlineAt, outline: ERASER.returnAt, returned: 0 }[this.stage];
    bossStore.setState({ health: Math.max(maxHealth * least, health - damage) });
  }

  private writeBack(): void {
    if (!this.gone.mend(this.hero, ERASER.floor.mendReach)) return;
    this.mendIn = ERASER.floor.mendMs;
    playSound('scratch');
    addPulse(this, this.hero.x, this.hero.y, { radius: ERASER.floor.mendReach, depth: 3 });
    playSparks(this, this.hero, PAPER_COLORS, 16, this.hero.y + 1);
    this.drawHoles();
  }

  private drawHoles(): void {
    this.holes.clear();
    const gone = new Set(this.gone.cells);
    const half = cell / 2;
    for (const index of gone) {
      const { x, y } = cellCenter(index);
      const [left, top] = [x - half, y - half];
      this.holes.fillStyle(0xfffdf8, 1).fillRect(left, top, cell, cell);
      const isEdge = (dx: number, dy: number) => {
        const next = { x: x + dx * cell, y: y + dy * cell };
        const isOut =
          next.x < floor.left ||
          next.x > floor.right ||
          next.y < floor.top ||
          next.y > floor.bottom;
        return isOut || !gone.has(cellAt(next));
      };
      // A grossura do papel aparece só na beirada de cima; em volta, rasgado.
      if (isEdge(0, -1))
        this.holes
          .fillStyle(0xa48d70, 1)
          .fillRect(left, top, cell, 4)
          .fillStyle(0xd8d0dc, 1)
          .fillRect(left, top + 4, cell, 5);
      this.holes.fillStyle(0xd39c96, 1);
      for (let i = 0; i < cell; i += 4) {
        const bite = 1 + ((index * 7 + i * 3) % 4);
        if (isEdge(0, 1)) this.holes.fillRect(left + i, top + cell - bite, 4, bite);
        if (isEdge(-1, 0)) this.holes.fillRect(left, top + i, bite, 4);
        if (isEdge(1, 0)) this.holes.fillRect(left + cell - bite, top + i, bite, 4);
      }
    }
  }

  /** Pisar no branco: cai um pedaço da vida e volta no chão mais perto. */
  private fallThrough(): void {
    if (!this.controller.canBeCaught || !this.gone.isGone(this.hero)) return;
    const back = this.gone.nearest(this.hero);
    const from = { x: this.hero.x, y: this.hero.y };
    playSound('fall');
    playSparks(this, from, RUBBER_COLORS, 14, from.y + 1);
    this.hero.setPosition(back.x, back.y);
    this.controller.hurt({
      damage: Math.round(heroVitals.stats.maxHealth * ERASER.damage.fall),
      critical: false,
      from,
      knockback: 0,
    });
  }

  /** A virada: somem a interface, as letras e o próprio herói. */
  private async turnOutline(): Promise<void> {
    this.stage = 'outline';
    this.isTurning = true;
    this.marks.clear();
    this.shots.clear();
    this.boss?.calm();
    sessionStore.setState({ phase: 'cutscene' });
    playSound('rub');
    this.cameras.main.flash(700, 255, 255, 255);
    await this.tell(eraserLines.turn.slice(0, -1));
    await this.eraseLetters(eraserLines.turn.at(-1)?.text ?? '');
    eraserStore.setState({ isBlank: true });
    this.hero.wearBody(outlineTexture(this, playerBody(this)));
    this.gone.clear();
    this.drawHoles();
    playSparks(this, this.hero, RUBBER_COLORS, 24, this.hero.y + 1);
    if (this.boss) this.boss.haste = 1.15;
    setHeat(1);
    showNotice(eraserNotices.outline.title, eraserNotices.outline.text);
    await this.wait(700);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** A legenda perde as letras, uma por uma. */
  private async eraseLetters(text: string): Promise<void> {
    const show = (now: string) =>
      cutsceneStore.setState({
        active: true,
        canSkip: false,
        subtitle: { text: now, isCaption: true },
      });
    show(text);
    await this.wait(1800);
    const letters = [...text];
    const left = letters.map((_, i) => i).sort(() => Math.random() - 0.5);
    while (left.length) {
      for (const i of left.splice(0, 4)) letters[i] = '\u00a0';
      show(letters.join(''));
      await this.wait(70);
    }
    cutsceneStore.setState({ active: false, subtitle: null });
  }

  /** Vésper chega com os pedaços: todas as habilidades voltam no meio da luta. */
  private async vesperReturns(): Promise<void> {
    this.stage = 'returned';
    this.isTurning = true;
    this.marks.clear();
    this.shots.clear();
    this.boss?.calm();
    sessionStore.setState({ phase: 'cutscene' });
    const vesper = new Villager(this, { ...scarredVesper, x: floor.left - 20, y: this.hero.y });
    await vesper.walkTo({ x: Math.max(floor.left + 24, this.hero.x - 56), y: this.hero.y });
    vesper.lookAt(this.hero);
    const hands = addGlow(this, vesper.x, vesper.y - 14, {
      radius: 30,
      alpha: 0.9,
      depth: vesper.y + 1,
      color: 0xff6a3c,
    });
    await this.tell(eraserLines.vesper);
    sessionStore.setState({ phase: 'cutscene' });
    for (let i = 0; i < 24; i++) {
      const spark = this.add
        .rectangle(vesper.x, vesper.y - 14, 3, 3, LIGHTS[i % LIGHTS.length])
        .setDepth(this.front);
      this.tweens.add({
        targets: spark,
        x: this.hero.x + (Math.random() - 0.5) * 10,
        y: this.hero.y - 14 + (Math.random() - 0.5) * 10,
        delay: i * 35,
        duration: 420,
        ease: 'Quad.easeIn',
        onComplete: () => spark.destroy(),
      });
    }
    await this.wait(1300);
    hands.destroy();
    progressStore.setState({ paginara: 'returned' });
    heroVitals.restore();
    eraserStore.setState({ isBlank: false });
    this.hero.wearBody(playerBody(this));
    playSound('shimmer');
    this.cameras.main.flash(800, 255, 236, 170);
    this.cameras.main.shake(500, 0.008);
    for (const radius of [60, 130, 220])
      addPulse(this, this.hero.x, this.hero.y - 14, { radius, depth: this.front, color: GOLD });
    setHeat(2);
    showNotice(eraserNotices.return.title, eraserNotices.return.text);
    await this.wait(900);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private async win(): Promise<void> {
    this.isTurning = true;
    this.marks.clear();
    this.shots.clear();
    sessionStore.setState({ phase: 'cutscene' });
    bossStore.setState({ name: null });
    this.focus = undefined;
    this.boss?.vanish();
    this.boss = undefined;
    this.gone.clear();
    this.drawHoles();
    playSound('shimmer');
    this.cameras.main.flash(900, 255, 246, 226);
    await this.wait(1800);
    for (const text of lastPage(progressStore.getState().sentence)) {
      cutsceneStore.setState({ active: true, canSkip: false, subtitle: { text, isCaption: true } });
      await this.wait(1800 + text.length * 40);
    }
    cutsceneStore.setState({ active: false, subtitle: null });
    progressStore.setState({ paginara: 'told' });
    this.reward(ERASER.xp);
    showNotice(eraserNotices.prize.title, eraserNotices.prize.text);
    await this.wait(2600);
    this.cameras.main.fadeOut(900, 13, 10, 34);
    await this.wait(1000);
    this.scene.start('Library', { arrival: 'walked', inBed: true });
  }
}
