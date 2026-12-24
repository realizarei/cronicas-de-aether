import type * as Phaser from 'phaser';
import {
  campLines,
  campTalks,
  roadLines,
  roadTalks,
  soupLines,
  umbravelLabels,
  umbravelNotices,
} from '@/content/dialogues/chapterFifteen';
import { UMBRA_ROAD } from '@/content/maps/umbravel';
import { trueNaya } from '@/content/npcs/cristalys';
import { scarredVesper } from '@/content/npcs/mine';
import type { Npc } from '@/content/npcs/types';
import { MASK_FOE } from '@/content/umbravel';
import { directionFromVector } from '@/core/movement/direction';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect, type Rect } from '@/core/movement/rect';
import { playSound } from '@/shared/audio/playSound';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { isVesperGone, progressStore, promise } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { addMotes, seeThrough } from '../effects/motes';
import { Villager } from '../entities/Villager';
import { openPanel } from '../systems/openPanel';
import { loadTrincaliaArt, trincaliaArt } from '../trincalia/art';
import { loadUmbravelArt, umbravelArt } from '../umbravel/art';
import { Crawler } from '../umbravel/Crawler';
import { keepOutOfRect } from '../vitralia/obstacles';
import { AdventureScene, type Arrival } from './AdventureScene';

const { floor, camp, castle, masksAt, cakeAt } = UMBRA_ROAD;
const NAYA: Npc = { ...trueNaya, x: camp.x + 48, y: camp.y - 8 };
const VESPER: Npc = { ...scarredVesper, x: camp.x - 52, y: camp.y + 6 };
const box = ({ x, y }: Point, half: number, tall: number): Rect => ({
  left: x - half,
  right: x + half,
  top: y - tall,
  bottom: y,
});
const WALLS: readonly Rect[] = [
  ...UMBRA_ROAD.trees.map((at) => box(at, 14, 12)),
  box(camp, 20, 14),
  box(castle, 130, 30),
];
/** Até onde a máscara enxerga: a árvore abre os olhos quando alguém passa. */
const WATCH = 120;

/** Umbravel: a estrada com a Vésper, a pior sopa do mundo e o acampamento de dois pratos. */
export class UmbravelScene extends AdventureScene {
  protected readonly area = UMBRA_ROAD;
  protected override readonly respawn = 'Umbravel';
  private hasBegun = false;
  private isBusy = false;
  private trees: Phaser.GameObjects.Sprite[] = [];
  private vesper: Villager | undefined;
  private isWalking = false;
  private told = 0;
  private crawlers: Crawler[] = [];
  private masks: 'waiting' | 'fighting' | 'done' = 'waiting';
  private hasTalkedCake = false;

  constructor() {
    super('Umbravel');
  }

  override preload(): void {
    super.preload();
    loadUmbravelArt(this, [
      'floor-road',
      'tree',
      'tree-bent',
      'castle',
      'crawler',
      'mushrooms',
      'log',
      'plates',
    ]);
    loadTrincaliaArt(this, ['fire']);
    for (const npc of [NAYA, VESPER]) Villager.preload(this, npc);
  }

  private get step() {
    return progressStore.getState().umbravel;
  }

  private get isMourning(): boolean {
    return isVesperGone(progressStore.getState());
  }

  protected spawnPoint(arrival: Arrival): Point {
    if (this.step === 'camp') return { x: camp.x - 26, y: camp.y + 34 };
    if (arrival === 'returned' || arrival === 'fallen')
      return this.step === 'road' ? UMBRA_ROAD.spawn : { x: castle.x - 40, y: castle.y + 46 };
    return UMBRA_ROAD.spawn;
  }

  protected resolveCollision(point: Point): Point {
    const inside = WALLS.reduce(keepOutOfRect, keepInsideRect(point, floor));
    // Com máscaras em cima dos cogumelos, ninguém passa.
    return this.masks === 'fighting'
      ? { x: Math.max(masksAt - 40, Math.min(cakeAt + 10, inside.x)), y: inside.y }
      : inside;
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return this.crawlers.filter(({ alive }) => alive);
  }

  protected buildWorld(): void {
    this.hasBegun = false;
    this.isBusy = false;
    this.told = 0;
    this.crawlers = [];
    this.hasTalkedCake = false;
    const isOnRoad = this.step === 'unseen' || this.step === 'road';
    this.masks = isOnRoad ? 'waiting' : 'done';
    this.add.image(0, 0, umbravelArt('floor-road')).setOrigin(0).setDepth(-1);
    this.trees = UMBRA_ROAD.trees.map(({ x, y }, i) =>
      this.add
        .sprite(x, y, umbravelArt(i % 2 ? 'tree-bent' : 'tree'), 0)
        .setOrigin(0.5, 0.98)
        .setDepth(y),
    );
    this.add.image(castle.x, castle.y, umbravelArt('castle')).setOrigin(0.5, 1).setDepth(castle.y);
    for (const [dx, dy, radius] of [
      [0, -26, 84],
      [-106, -90, 60],
      [106, -90, 60],
      [0, -130, 60],
    ] as const)
      addGlow(this, castle.x + dx, castle.y + dy, {
        radius,
        alpha: 0.5,
        depth: castle.y + 1,
        color: 0xe87c50,
      });
    for (const { x, y } of UMBRA_ROAD.masks)
      this.add
        .image(x + 12, y + 6, umbravelArt('mushrooms'))
        .setOrigin(0.5, 1)
        .setDepth(y - 6);
    this.makeCamp();
    addMotes(this, UMBRA_ROAD, { colors: [0xcc4c70, 0xac9cb8], count: 46, depth: this.front - 3 });
    addMotes(this, UMBRA_ROAD, {
      colors: [0x694680, 0x9b2d4f],
      count: 22,
      depth: this.front - 3,
      look: 'page',
    });
    this.interactions = [
      {
        x: camp.x,
        y: camp.y + 12,
        label: umbravelLabels.fire,
        isActive: () => this.step === 'road' && this.masks === 'done' && this.hasTalkedCake,
        run: () => this.supper(),
      },
      {
        x: castle.x,
        y: castle.y + 10,
        label: umbravelLabels.castle,
        isActive: () => this.step === 'soup' || this.step === 'ball',
        run: async () => {
          progressStore.setState({ umbravel: 'ball' });
          this.leaveTo('Ballroom');
        },
      },
    ];
    this.placePeople(isOnRoad);
  }

  private placePeople(isOnRoad: boolean): void {
    const calm = (npc: Npc, run: () => Promise<void>) =>
      this.addVillager(npc, async () => {
        await run();
        if (sessionStore.getState().phase === 'cutscene')
          sessionStore.setState({ phase: 'playing' });
      });
    this.vesper = undefined;
    this.isWalking = isOnRoad;
    if (isOnRoad) {
      const { x, y } = UMBRA_ROAD.spawn;
      this.vesper = new Villager(this, { ...VESPER, x: x + 34, y: y - 14 });
      return;
    }
    if (this.step === 'camp') return;
    const at = this.isMourning ? { ...NAYA, x: camp.x - 52, y: camp.y + 6 } : NAYA;
    this.interactions.push(calm(at, () => this.talkNaya()));
    if (!this.isMourning) this.interactions.push(calm(VESPER, () => this.tell(roadTalks.vesper)));
  }

  private makeCamp(): void {
    const key = 'trincalia-fire-burn';
    if (!this.anims.exists(key))
      this.anims.create({
        key,
        frames: this.anims.generateFrameNumbers(trincaliaArt('fire'), { start: 0, end: 3 }),
        frameRate: 7,
        repeat: -1,
      });
    this.add
      .sprite(camp.x, camp.y, trincaliaArt('fire'))
      .setOrigin(0.5, 1)
      .setDepth(camp.y)
      .play(key);
    addGlow(this, camp.x, camp.y - 16, {
      radius: 104,
      alpha: 0.34,
      depth: camp.y + 1,
      color: 0xf59a58,
    });
    for (const s of [-1, 1])
      this.add
        .image(camp.x + s * 54, camp.y + 4, umbravelArt('log'))
        .setOrigin(0.5, 1)
        .setDepth(camp.y - 12);
    // O prato dela fica, para sempre.
    if (this.isMourning)
      for (const [i, x] of [camp.x - 66, camp.x + 34].entries())
        this.add
          .image(x, camp.y + 22, umbravelArt('plates'), 1)
          .setOrigin(0.5, 1)
          .setDepth(camp.y + 10 + i);
  }

  protected tick(deltaMs: number): void {
    for (const tree of this.trees) {
      const isNear = Math.hypot(tree.x - this.hero.x, tree.y - this.hero.y) < WATCH;
      tree.setFrame(isNear ? 1 : 0);
      seeThrough(tree, this.hero, 62, 150);
    }
    if (!this.hasBegun) {
      this.hasBegun = true;
      if (this.step === 'unseen') void this.arriving();
      else if (this.step === 'camp') void this.twoPlates();
      return;
    }
    if (this.isBusy) return;
    if (this.isWalking) this.walkAlong(deltaMs);
    for (const crawler of this.crawlers) crawler.update(deltaMs);
    if (this.step === 'road') this.followRoad();
  }

  /** Vésper anda junto, meio passo à frente. */
  private walkAlong(deltaMs: number): void {
    const { vesper, hero } = this;
    if (!vesper) return;
    const goal = this.resolveCollision({ x: hero.x + 34, y: hero.y - 16 });
    const [dx, dy] = [goal.x - vesper.x, goal.y - vesper.y];
    const far = Math.hypot(dx, dy);
    if (far < 14) {
      vesper.lookAt(hero);
      return;
    }
    const step = Math.min(far, ((far > 70 ? 130 : 84) * deltaMs) / 1000);
    vesper.settleAt({ x: vesper.x + (dx / far) * step, y: vesper.y + (dy / far) * step });
    vesper.run(directionFromVector(dx, dy) ?? 'right');
  }

  /** O que acontece em cada ponto da estrada. */
  private followRoad(): void {
    const { x } = this.hero;
    const next = UMBRA_ROAD.talks[this.told];
    if (next !== undefined && x > next) {
      this.bark(roadLines.walk[this.told] ?? []);
      this.told += 1;
    }
    if (this.masks === 'waiting' && x > masksAt) void this.meetMasks();
    else if (this.masks === 'done' && !this.hasTalkedCake && x > cakeAt) void this.talkCake();
  }

  private async arriving(): Promise<void> {
    const naya = new Villager(this, {
      ...NAYA,
      x: UMBRA_ROAD.spawn.x + 58,
      y: UMBRA_ROAD.spawn.y + 16,
    });
    await this.tell(roadLines.starts);
    sessionStore.setState({ phase: 'cutscene' });
    await naya.walkTo({ x: naya.x + 230, y: naya.y - 6 });
    naya.leave();
    progressStore.setState({ umbravel: 'road' });
    sessionStore.setState({ phase: 'playing' });
  }

  private async meetMasks(): Promise<void> {
    this.isBusy = true;
    this.masks = 'fighting';
    this.crawlers = UMBRA_ROAD.masks.map(
      (at) =>
        new Crawler(
          this,
          at,
          this.controller,
          () => this.controller.facing,
          (point) => this.resolveCollision(point),
          () => this.maskFell(),
        ),
    );
    this.focus = { x: 500, y: 250 };
    playSound('scream');
    await this.wait(500);
    await this.tell(roadLines.masks);
    this.focus = undefined;
    showNotice(umbravelNotices.masks.title, umbravelNotices.masks.text);
    this.isBusy = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private maskFell(): void {
    this.reward(MASK_FOE.xp);
    if (this.crawlers.some(({ alive }) => alive)) return;
    this.masks = 'done';
    this.crawlers = [];
    playSound('shimmer');
    this.bark(roadLines.picked);
  }

  /** O bolo que ele guarda há meses. */
  private async talkCake(): Promise<void> {
    this.isBusy = true;
    this.hasTalkedCake = true;
    this.vesper?.lookAt(this.hero);
    await this.tell(roadLines.cake);
    const answer = await this.choose(
      { speaker: '', text: 'O bolo está na mochila.' },
      roadLines.offer,
    );
    if (answer === 0) await this.tell(roadLines.offered);
    this.isBusy = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** A pior sopa. */
  private async supper(): Promise<void> {
    if (this.isBusy) return;
    this.isBusy = true;
    sessionStore.setState({ phase: 'cutscene' });
    this.cameras.main.fadeOut(600, 13, 10, 34);
    await this.wait(700);
    this.isWalking = false;
    this.vesper?.leave();
    this.vesper = undefined;
    this.hero.setPosition(camp.x, camp.y + 34);
    this.hero.face('up');
    const naya = new Villager(this, NAYA);
    const vesper = new Villager(this, VESPER);
    const plates = [camp.x - 66, camp.x + 34, camp.x + 14].map((x, i) =>
      this.add
        .image(x, camp.y + 22 + (i === 2 ? 20 : 0), umbravelArt('plates'), 1)
        .setOrigin(0.5, 1)
        .setDepth(camp.y + 10 + i),
    );
    this.focus = { x: camp.x, y: camp.y - 14 };
    this.cameras.main.fadeIn(700, 13, 10, 34);
    await this.wait(900);
    naya.face('left');
    vesper.face('right');
    await this.tell(soupLines.cooks);
    const answer = await this.choose({ speaker: '', text: '…' }, soupLines.answers);
    if (answer === 0) promise('vesper');
    await this.tell(answer === 0 ? soupLines.kept : soupLines.other);
    sessionStore.setState({ phase: 'cutscene' });
    this.cameras.main.fadeOut(1100, 13, 10, 34);
    await this.wait(1300);
    progressStore.setState({ umbravel: 'soup' });
    for (const plate of plates) plate.destroy();
    naya.leave();
    vesper.leave();
    this.focus = undefined;
    this.placePeople(false);
    this.cameras.main.fadeIn(900, 13, 10, 34);
    this.isBusy = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private async talkNaya(): Promise<void> {
    if (!this.isMourning) {
      await this.tell(roadTalks.naya);
      return;
    }
    await this.tell(campTalks.naya);
    await openPanel('ending');
  }

  /** Dois pratos. Sem música, sem prêmio. */
  private async twoPlates(): Promise<void> {
    this.isBusy = true;
    sessionStore.setState({ phase: 'cutscene' });
    const seat = { x: camp.x - 52, y: camp.y + 6 };
    const naya = new Villager(this, { ...NAYA, x: camp.x + 120, y: camp.y + 20 });
    this.focus = { x: camp.x, y: camp.y - 14 };
    this.hero.face('up');
    naya.face('left');
    await this.wait(2200);
    await this.tell(campLines.slice(0, 2));
    sessionStore.setState({ phase: 'cutscene' });
    await naya.walkTo({ x: seat.x + 60, y: seat.y + 34 });
    await naya.walkTo(seat);
    naya.face('right');
    await this.wait(1600);
    await this.tell(campLines.slice(2, 3));
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(3600);
    await this.tell(campLines.slice(3));
    sessionStore.setState({ phase: 'cutscene' });
    cutsceneStore.setState({ active: false, subtitle: null });
    await this.wait(1200);
    progressStore.setState({ umbravel: 'told' });
    await openPanel('nothing');
    naya.leave();
    this.focus = undefined;
    this.interactions.push(this.addVillager({ ...NAYA, ...seat }, () => this.talkNaya()));
    this.isBusy = false;
    sessionStore.setState({ phase: 'playing' });
  }
}
