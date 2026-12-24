import type * as Phaser from 'phaser';
import {
  emaLines,
  emaTalks,
  errandLines,
  farewellLines,
  prizeLines,
  soldierIdle,
  trenchLines,
  trincaliaLabels,
  trincaliaNotices,
  trincaliaTalks,
  verdictLines,
} from '@/content/dialogues/chapterFourteen';
import { TRENCH } from '@/content/maps/trincalia';
import { trueNaya } from '@/content/npcs/cristalys';
import { scarredVesper } from '@/content/npcs/mine';
import { amaro, dorso, ema, lira, nico, rita, zeca } from '@/content/npcs/trincalia';
import type { Npc } from '@/content/npcs/types';
import { STRAY } from '@/content/trincalia';
import type { DialogueLine } from '@/core/dialogue/types';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect, type Rect } from '@/core/movement/rect';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { isVesperGone, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { addMotes } from '../effects/motes';
import { isInDisc, warnDisc } from '../effects/warnings';
import { Villager } from '../entities/Villager';
import { loadTrincaliaArt, MUD_COLORS, trincaliaArt } from '../trincalia/art';
import { keepOutOfRect } from '../vitralia/obstacles';
import { AdventureScene, type Arrival } from './AdventureScene';

const { north, south, ditch, ramps, field, garden, mound } = TRENCH;
const PLACES: readonly Rect[] = [north, south, ditch, ...ramps];
const NAYA: Npc = { ...trueNaya, x: 148, y: 226 };
const VESPER: Npc = { ...scarredVesper, x: 58, y: 236 };
/** Quem recebe os recados, na ordem. */
const COURIERS = [nico, zeca, rita, amaro];
const box = ({ x, y }: Point, half: number, tall: number): Rect => ({
  left: x - half,
  right: x + half,
  top: y - tall,
  bottom: y,
});
const WALLS: readonly Rect[] = [
  ...TRENCH.statues.map((at) => box(at, 32, 20)),
  ...TRENCH.dolls.map((at) => box(at, 24, 14)),
  ...TRENCH.tents.map((at) => box(at, 52, 30)),
  ...TRENCH.fires.map((at) => box(at, 17, 12)),
];

interface Stone extends Point {
  time: number;
}

/** Trincália: uma linha corta o reino, e uma horta fica no meio dela. */
export class TrincaliaScene extends AdventureScene {
  protected readonly area = TRENCH;
  protected override readonly respawn = 'Trincalia';
  private marks!: Phaser.GameObjects.Graphics;
  private hasBegun = false;
  private stones: Stone[] = [];
  private stoneIn = 0;
  private hasWarned = false;
  private isBusy = false;

  constructor() {
    super('Trincalia');
  }

  override preload(): void {
    super.preload();
    loadTrincaliaArt(this, [
      'floor-trench',
      'statue',
      'doll',
      'tent-north',
      'tent-south',
      'bags',
      'garden',
      'fire',
      'rock',
    ]);
    for (const npc of [...COURIERS, ema, lira, dorso, NAYA, VESPER]) Villager.preload(this, npc);
  }

  protected spawnPoint(arrival: Arrival): Point {
    return arrival === 'returned' ? { x: field.x - 40, y: field.y } : TRENCH.spawn;
  }

  protected resolveCollision(point: Point): Point {
    const spots = PLACES.map((place) => keepInsideRect(point, place));
    const far = (spot: Point) => Math.hypot(spot.x - point.x, spot.y - point.y);
    const inside = spots.reduce((best, spot) => (far(spot) < far(best) ? spot : best));
    return WALLS.reduce(keepOutOfRect, inside);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  private get step() {
    return progressStore.getState().trincalia;
  }

  /** Só a resposta "os dois" acaba com a guerra na mesma noite. */
  private get isPeace(): boolean {
    return progressStore.getState().verdict === 'both';
  }

  protected buildWorld(): void {
    this.hasBegun = false;
    this.stones = [];
    this.stoneIn = 1500;
    this.isBusy = false;
    this.paintPlace();
    if (this.isPeace) this.gather();
    const read = (at: Point, label: string, lines: readonly DialogueLine[]) => ({
      x: at.x,
      y: at.y + 8,
      label,
      run: async () => {
        await this.tell(lines);
        sessionStore.setState({ phase: 'playing' });
      },
    });
    this.interactions = [
      ...COURIERS.map((npc, i) =>
        this.talking(this.isPeace ? { ...npc, ...this.supperSeat(i) } : npc, () =>
          this.talkSoldier(npc, i),
        ),
      ),
      this.talking(ema, () => this.talkEma()),
      this.talking(NAYA, () =>
        this.tell(this.step === 'told' ? trincaliaTalks.nayaAfter : trincaliaTalks.naya),
      ),
      ...TRENCH.statues.map((at) => read(at, trincaliaLabels.statue, trincaliaTalks.statue)),
      ...TRENCH.dolls.map((at) => read(at, trincaliaLabels.doll, trincaliaTalks.doll)),
      {
        ...field,
        label: trincaliaLabels.field,
        isActive: () => this.step === 'witness' || this.step === 'generals',
        run: async () => this.leaveTo('Generals'),
      },
      {
        ...mound,
        label: trincaliaLabels.climb,
        isActive: () => this.step === 'tired',
        run: () => this.confess(),
      },
    ];
    if (!isVesperGone(progressStore.getState()))
      this.interactions.push(this.talking(VESPER, () => this.tell(trincaliaTalks.vesper)));
  }

  private paintPlace(): void {
    this.add.image(0, 0, trincaliaArt('floor-trench')).setOrigin(0).setDepth(-1);
    const put = (name: string, { x, y }: Point) =>
      this.add.image(x, y, trincaliaArt(name)).setOrigin(0.5, 1).setDepth(y);
    for (const at of TRENCH.statues) {
      put('statue', at);
      addGlow(this, at.x, at.y - 26, { radius: 56, alpha: 0.16, depth: at.y + 1, color: 0xc4d4d8 });
    }
    for (const at of TRENCH.dolls) {
      put('doll', at);
      addGlow(this, at.x, at.y - 8, { radius: 50, alpha: 0.4, depth: at.y + 1, color: 0xcc6a50 });
    }
    for (const tent of TRENCH.tents) put(tent.kind, tent);
    for (const x of [66, 268, 430, 546, 700]) put('bags', { x, y: 262 });
    for (const x of [118, 330, 466, 700]) put('bags', { x, y: 368 });
    this.add
      .image(garden.x, garden.y + 24, trincaliaArt('garden'))
      .setOrigin(0.5, 1)
      .setDepth(garden.y - 26);
    addGlow(this, garden.x, garden.y - 10, { radius: 90, alpha: 0.34, depth: 1, color: 0xb8d878 });
    for (const at of TRENCH.fires) this.light(at);
    this.marks = this.add.graphics().setDepth(2);
    addMotes(this, TRENCH, { colors: [0xf0a080, 0xcc6a50], count: 26, depth: this.front - 3 });
    addMotes(this, TRENCH, { colors: [0x8e8c84, 0xa3946f], count: 34, depth: this.front - 3 });
  }

  private light(at: Point): void {
    const key = 'trincalia-fire-burn';
    if (!this.anims.exists(key))
      this.anims.create({
        key,
        frames: this.anims.generateFrameNumbers(trincaliaArt('fire'), { start: 0, end: 3 }),
        frameRate: 7,
        repeat: -1,
      });
    this.add.sprite(at.x, at.y, trincaliaArt('fire')).setOrigin(0.5, 1).setDepth(at.y).play(key);
    addGlow(this, at.x, at.y - 16, { radius: 96, alpha: 0.32, depth: at.y + 1, color: 0xf59a58 });
  }

  /** A noite em que a guerra acabou: todo mundo na mesma fogueira, dentro da trincheira. */
  private gather(): void {
    this.light({ x: 250, y: 322 });
  }

  private supperSeat(i: number): Point {
    return { x: [214, 288, 262, 232][i] ?? 250, y: [306, 310, 292, 290][i] ?? 300 };
  }

  protected tick(deltaMs: number): void {
    if (!this.hasBegun) {
      this.hasBegun = true;
      if (this.step === 'unseen') void this.arriving();
      return;
    }
    this.marks.clear();
    const isWar = ['arrived', 'witness', 'generals'].includes(this.step);
    if (isWar) this.dropStones(deltaMs);
  }

  /** Quem está na trincheira ou nas rampas leva pedra perdida. */
  private dropStones(deltaMs: number): void {
    const { hero } = this;
    const isCrossing = hero.y > north.bottom && hero.y < south.top;
    const isSafe = Math.abs(hero.x - garden.x) < 84;
    if (isCrossing && !isSafe) {
      if (!this.hasWarned) {
        this.hasWarned = true;
        showNotice(trincaliaNotices.cross.title, trincaliaNotices.cross.text);
      }
      this.stoneIn -= deltaMs;
      if (this.stoneIn <= 0) {
        this.stoneIn = STRAY.everyMs;
        const spot = this.resolveCollision({
          x: hero.x + (Math.random() - 0.4) * 70,
          y: hero.y + (Math.random() - 0.5) * 40,
        });
        if (Math.abs(spot.x - garden.x) > 84) this.stones.push({ ...spot, time: 0 });
      }
    }
    for (const stone of this.stones) {
      stone.time += deltaMs;
      const share = stone.time / STRAY.warnMs;
      warnDisc(this.marks, stone, STRAY.radius, share, 0xcc6a50);
      if (share > 0.7) {
        const drop = (1 - share) / 0.3;
        this.marks.fillStyle(0x8e8c84, 1).fillCircle(stone.x, stone.y - 6 - drop * 150, 9);
      }
      if (share < 1) continue;
      playSound('thud');
      playSparks(this, stone, MUD_COLORS, 14, stone.y + 2);
      this.cameras.main.shake(110, 0.005);
      if (isInDisc(hero, stone, STRAY.radius))
        this.controller.hurt({
          damage: Math.round(heroVitals.stats.maxHealth * STRAY.damage),
          critical: false,
          from: stone,
          knockback: 70,
        });
    }
    this.stones = this.stones.filter(({ time }) => time < STRAY.warnMs);
  }

  private talking(npc: Npc, run: () => Promise<void>) {
    return this.addVillager(npc, async () => {
      await run();
      if (sessionStore.getState().phase === 'cutscene') sessionStore.setState({ phase: 'playing' });
    });
  }

  private async arriving(): Promise<void> {
    await this.tell(trenchLines);
    progressStore.setState({ trincalia: 'arrived' });
    sessionStore.setState({ phase: 'playing' });
  }

  private async talkSoldier(npc: Npc, order: number): Promise<void> {
    const { errands, trincalia } = progressStore.getState();
    if (trincalia === 'arrived' && errands === order) {
      await this.tell(errandLines[order] ?? []);
      progressStore.setState({ errands: errands + 1 });
      playSound('scratch');
      return;
    }
    await this.tell(this.isPeace ? trincaliaTalks.peace : (soldierIdle[npc.id] ?? []));
  }

  private async talkEma(): Promise<void> {
    const { errands } = progressStore.getState();
    const { step } = this;
    if (step === 'arrived' && errands >= 4) {
      await this.tell(emaLines);
      progressStore.setState({ trincalia: 'witness' });
      playSound('stomp');
      return;
    }
    if (step === 'answered') {
      await this.farewell();
      return;
    }
    if (step === 'arrived') await this.tell(emaTalks.wait);
    else await this.tell(step === 'told' ? emaTalks.after : emaTalks.field);
  }

  /** Em cima da trincheira, na frente dos dois lados. */
  private async confess(): Promise<void> {
    if (this.isBusy) return;
    this.isBusy = true;
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = { x: mound.x, y: 296 };
    this.hero.setPosition(mound.x, mound.y - 10);
    this.hero.face('down');
    addGlow(this, mound.x, mound.y - 30, {
      radius: 90,
      alpha: 0.6,
      depth: this.front - 4,
      color: 0xf8e4ac,
    });
    await this.wait(700);
    await this.tell(verdictLines.asks);
    const answer = await this.choose(verdictLines.question, verdictLines.options);
    const verdict = (['good', 'monster', 'both'] as const)[answer] ?? 'both';
    sessionStore.setState({ phase: 'cutscene' });
    if (verdict === 'both') await this.wait(1800);
    else playSound('stomp');
    await this.tell(verdictLines[verdict]);
    progressStore.setState({ verdict, trincalia: 'answered' });
    this.focus = undefined;
    sessionStore.setState({ phase: 'cutscene' });
    this.cameras.main.fadeOut(700, 13, 10, 34);
    await this.wait(900);
    this.scene.restart({ arrival: 'returned' });
  }

  /** O que Ema viu, e a aula de um dos dois generais. */
  private async farewell(): Promise<void> {
    await this.tell(farewellLines);
    sessionStore.setState({ phase: 'cutscene' });
    const teachers = [
      new Villager(this, { ...lira, x: garden.x + 58, y: garden.y + 6 }),
      new Villager(this, { ...dorso, x: garden.x + 88, y: garden.y + 14 }),
    ];
    for (const teacher of teachers) teacher.lookAt(this.hero);
    await this.tell(prizeLines.asks);
    const answer = await this.choose(prizeLines.question, prizeLines.options);
    const supreme = answer === 1 ? 'dorso' : 'lira';
    progressStore.setState({ supreme, trincalia: 'told' });
    playSound('shimmer');
    showNotice(trincaliaNotices[supreme].title, trincaliaNotices[supreme].text);
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(1600);
    for (const teacher of teachers) teacher.leave();
    sessionStore.setState({ phase: 'playing' });
  }
}
