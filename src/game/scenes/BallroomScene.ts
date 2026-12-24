import * as Phaser from 'phaser';
import { ballLines, umbravelNotices } from '@/content/dialogues/chapterFifteen';
import { BALLROOM } from '@/content/maps/umbravel';
import { scarredVesper } from '@/content/npcs/mine';
import type { Npc } from '@/content/npcs/types';
import { guests, morvan as morvanNpc } from '@/content/npcs/umbravel';
import { MORVAN } from '@/content/umbravel';
import { directionFromVector } from '@/core/movement/direction';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect } from '@/core/movement/rect';
import { setHeat, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { giveBack, stolenStore } from '@/shared/stores/stolenStore';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import type { Daylight } from '../effects/Darkness';
import { addGlow, addPulse } from '../effects/light';
import { addMotes } from '../effects/motes';
import { warnLane } from '../effects/warnings';
import { Villager } from '../entities/Villager';
import { frameBoss } from '../systems/frameBoss';
import { loadUmbravelArt, MASK_COLORS, umbravelArt, WINE } from '../umbravel/art';
import { Morvan } from '../umbravel/Morvan';
import { AdventureScene } from './AdventureScene';

const { floor } = BALLROOM;
const CENTER = { x: BALLROOM.width / 2, y: (floor.top + floor.bottom) / 2 };
const PAIRS = 5;
const LANE = { long: 560, half: 17, warnMs: 1100, crossMs: 1500 };
const GHOST_LIGHTS = [0xfdf6f6, 0xf08ca4, 0xffd8b0, 0xb8c4ff];

/** A fala completa só da primeira vez. */
let hasHeardEntry = false;

type Stage = 'waltz' | 'sword' | 'dark' | 'over';

interface Lane {
  y: number;
  way: number;
  time: number;
  hasHit: boolean;
  pair: Villager[];
}

/** O baile que não termina, e o regente que rouba a tela. */
export class BallroomScene extends AdventureScene {
  protected readonly area = BALLROOM;
  protected override readonly respawn = 'Ballroom';
  private marks!: Phaser.GameObjects.Graphics;
  private boss!: Morvan;
  private stage: Stage = 'waltz';
  private hasBegun = false;
  private isTurning = false;
  private dancers: Villager[] = [];
  private isDancing = true;
  private turn = 0;
  private lanes: Lane[] = [];
  private lamps: Phaser.GameObjects.Image[] = [];
  private vesper: Villager | undefined;
  private lantern: Phaser.GameObjects.Image | undefined;
  private safe: Point | undefined;
  /** Clarão de um golpe, no escuro. */
  private light = 0;
  private gray: Phaser.Filters.ColorMatrix | undefined;

  constructor() {
    super('Ballroom');
  }

  override preload(): void {
    super.preload();
    loadUmbravelArt(this, ['floor-ball', 'chandelier', 'morvan']);
    for (const npc of [...guests, scarredVesper, morvanNpc]) Villager.preload(this, npc);
  }

  protected spawnPoint(): Point {
    return BALLROOM.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return keepInsideRect(point, floor);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return !this.isTurning && this.stage !== 'over' && this.boss?.alive ? [this.boss] : [];
  }

  /** No fim ele apaga tudo. Cada golpe acende o salão por um instante. */
  protected override get daylight(): Daylight | undefined {
    if (this.stage !== 'dark') return undefined;
    const lit = Math.max(0, this.light) / 260;
    if (lit <= 0) return { dark: 0x07050d, night: 0, isBlind: true };
    const tone = Math.round(40 + lit * 150);
    return { dark: Phaser.Display.Color.GetColor(tone, tone * 0.82, tone), night: 0 };
  }

  protected buildWorld(): void {
    this.stage = 'waltz';
    this.hasBegun = false;
    this.isTurning = false;
    this.isDancing = true;
    this.turn = 0;
    this.lanes = [];
    this.vesper = undefined;
    this.lantern = undefined;
    this.safe = undefined;
    this.light = 0;
    this.gray = undefined;
    if (!this.isOver) progressStore.setState({ umbravel: 'ball' });
    const clear = () => {
      bossStore.setState({ name: null, intro: null });
      giveBack();
    };
    clear();
    this.events.once('shutdown', clear);
    this.add.image(0, 0, umbravelArt('floor-ball')).setOrigin(0).setDepth(-1);
    this.marks = this.add.graphics().setDepth(2);
    this.lamps = BALLROOM.lamps.flatMap(({ x, y }) => {
      this.add.image(x, y, umbravelArt('chandelier')).setDepth(this.front - 4);
      return [
        addGlow(this, x, y, { radius: 120, alpha: 0.5, depth: this.front - 3, color: 0xffc078 }),
        addGlow(this, x, y + 190, { radius: 130, alpha: 0.17, depth: 1, color: 0xe87c50 }),
      ];
    });
    addMotes(this, BALLROOM, { colors: [0xffc078, 0xf08ca4], count: 44, depth: this.front - 3 });
    this.dancers = Array.from(
      { length: PAIRS * 2 },
      (_, i) => new Villager(this, guests[i % guests.length] as Npc),
    );
    this.swirl(0);
    this.boss = new Morvan(
      this,
      this.controller,
      {
        shots: this.shots,
        marks: this.marks,
        keep: (point) => keepInsideRect(point, { left: 90, right: 550, top: 188, bottom: 470 }),
        wound: (damage) => this.wound(damage),
        dance: () => this.sendPairs(),
        flash: () => {
          this.light = 260;
        },
        guide: (safe) => {
          this.safe = safe;
        },
      },
      BALLROOM.boss,
    );
    this.boss.still(0);
  }

  /** Quem fechou o jogo logo depois de vencer não luta de novo. */
  private get isOver(): boolean {
    const { umbravel } = progressStore.getState();
    return umbravel === 'falling' || umbravel === 'camp' || umbravel === 'told';
  }

  protected tick(deltaMs: number): void {
    if (this.isOver) {
      this.leaveTo('Collapse', 'walked');
      return;
    }
    this.swirl(deltaMs);
    if (!this.hasBegun) {
      this.hasBegun = true;
      void this.begin();
      return;
    }
    if (this.isTurning || this.stage === 'over') return;
    this.marks.clear();
    this.light -= deltaMs;
    this.boss.update(deltaMs);
    this.focus = frameBoss(this.hero, this.boss.at, 150, 112);
    this.crossPairs(deltaMs);
    if (this.vesper) this.leadWithLight(deltaMs);
    const { health, maxHealth } = bossStore.getState();
    const left = health / maxHealth;
    const stolen = stolenStore.getState();
    if (left <= 0) void this.win();
    else if (!stolen.bar && this.stage === 'waltz' && left <= MORVAN.swordAt) void this.stealBar();
    else if (!stolen.colors && this.stage === 'sword' && left <= MORVAN.colorsAt)
      void this.stealColors();
    else if (!stolen.icons && this.stage === 'sword' && left <= MORVAN.iconsAt)
      void this.stealIcons();
    else if (this.stage === 'sword' && left <= MORVAN.darkAt) void this.darken();
  }

  protected override settle(deltaMs: number): void {
    this.swirl(deltaMs);
    this.light -= deltaMs;
  }

  /** Os casais valsam em volta do salão. Quando a música para, eles também. */
  private swirl(deltaMs: number): void {
    if (this.isDancing) this.turn += deltaMs;
    for (const [i, dancer] of this.dancers.entries()) {
      if (!dancer.active) continue;
      const pair = Math.floor(i / 2);
      // Durante a luta, eles se encostam nas paredes.
      const isFight = this.stage !== 'waltz' || bossStore.getState().name !== null;
      const angle = this.turn * 0.00024 + (pair / PAIRS) * Math.PI * 2;
      const spin = this.turn * 0.0021 + pair + (i % 2) * Math.PI;
      const [rx, ry] = isFight ? [252, 152] : [204, 116];
      const at = {
        x: CENTER.x + Math.cos(angle) * rx + Math.cos(spin) * 11,
        y: CENTER.y + 8 + Math.sin(angle) * ry + Math.sin(spin) * 5,
      };
      dancer.settleAt(keepInsideRect(at, floor));
      if (this.isDancing)
        dancer.run(directionFromVector(-Math.cos(spin), -Math.sin(spin)) ?? 'down');
    }
  }

  private async begin(): Promise<void> {
    this.isTurning = true;
    sessionStore.setState({ phase: 'cutscene' });
    const { boss } = this;
    if (!hasHeardEntry) {
      this.focus = { ...CENTER };
      await this.wait(2600);
      // A música para. Todas as máscaras se viram.
      setSceneSong(undefined);
      this.isDancing = false;
      playSound('latch');
      await this.wait(700);
      for (const dancer of this.dancers) dancer.lookAt(this.hero);
      await this.wait(900);
      for (const dancer of this.dancers)
        this.tweens.add({ targets: dancer, scaleY: 0.8, duration: 420, yoyo: true, hold: 700 });
      await this.wait(900);
      this.focus = { x: boss.at.x, y: boss.at.y - 40 };
      await this.tell(ballLines.bows);
      hasHeardEntry = true;
      sessionStore.setState({ phase: 'cutscene' });
      boss.still(6);
      playSound('scream');
      bossStore.setState({ intro: { name: MORVAN.name, title: MORVAN.title } });
      await this.wait(2400);
    }
    setSceneSong(this.song);
    this.isDancing = true;
    bossStore.setState({
      intro: null,
      name: MORVAN.name,
      health: MORVAN.health,
      maxHealth: MORVAN.health,
    });
    setHeat(0);
    showNotice(umbravelNotices.waltz.title, umbravelNotices.waltz.text);
    boss.wake();
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** A vida não passa do ponto em que ele ainda tem o que roubar. */
  private wound(damage: number): void {
    const { health, maxHealth } = bossStore.getState();
    const { bar, colors, icons } = stolenStore.getState();
    const least =
      this.stage === 'dark'
        ? 0
        : !bar
          ? MORVAN.swordAt
          : !colors
            ? MORVAN.colorsAt
            : !icons
              ? MORVAN.iconsAt
              : MORVAN.darkAt;
    bossStore.setState({ health: Math.max(maxHealth * least, health - damage) });
  }

  private async pauseFor(run: () => Promise<void>): Promise<void> {
    this.isTurning = true;
    this.marks.clear();
    this.shots.clear();
    this.clearPairs();
    this.controller.dropZones();
    sessionStore.setState({ phase: 'cutscene' });
    this.boss.grab();
    this.focus = { x: this.boss.at.x, y: this.boss.at.y - 40 };
    await run();
    this.boss.wake();
    this.controller.shield(900);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** A mão dele se estende até o canto da tela. */
  private async stealBar(): Promise<void> {
    this.stage = 'sword';
    await this.pauseFor(async () => {
      await this.tell(ballLines.steals);
      sessionStore.setState({ phase: 'cutscene' });
      const camera = this.cameras.main;
      const from = { x: camera.worldView.x + 74, y: camera.worldView.y + 16 };
      const bar = this.add
        .rectangle(from.x, from.y, 92, 11, 0xc2333a)
        .setStrokeStyle(2, 0xf0a068)
        .setDepth(this.front);
      stolenStore.setState({ bar: true });
      playSound('rail');
      camera.shake(300, 0.008);
      this.tweens.add({
        targets: bar,
        x: this.boss.at.x + 50,
        y: this.boss.at.y - 150,
        angle: 660,
        duration: 760,
        ease: 'Quad.easeIn',
      });
      await this.wait(790);
      bar.destroy();
      playSound('critical');
      camera.flash(220, 194, 51, 58);
      this.boss.mode = 'sword';
      heroVitals.heal(heroVitals.stats.maxHealth * 0.25);
      showNotice(umbravelNotices.sword.title, umbravelNotices.sword.text);
      setHeat(1);
    });
  }

  private async stealColors(): Promise<void> {
    await this.pauseFor(async () => {
      await this.tell(ballLines.colors);
      sessionStore.setState({ phase: 'cutscene' });
      stolenStore.setState({ colors: true });
      playSound('breeze');
      this.cameras.main.flash(500, 220, 220, 220);
      this.gray = this.cameras.main.filters.internal.addColorMatrix();
      this.gray.colorMatrix.grayscale(1);
      await this.wait(700);
    });
  }

  private async stealIcons(): Promise<void> {
    await this.pauseFor(async () => {
      await this.tell(ballLines.icons);
      sessionStore.setState({ phase: 'cutscene' });
      stolenStore.setState({ icons: true });
      playSound('scratch');
      await this.wait(500);
    });
  }

  private returnColors(): void {
    if (this.gray) this.cameras.main.filters.internal.remove(this.gray, true);
    this.gray = undefined;
    stolenStore.setState({ colors: false });
  }

  /** Ele apaga a luz. Vésper entra com a lanterna. */
  private async darken(): Promise<void> {
    await this.pauseFor(async () => {
      for (const lamp of this.lamps) this.tweens.add({ targets: lamp, alpha: 0, duration: 700 });
      playSound('blow');
      await this.wait(800);
      this.stage = 'dark';
      this.returnColors();
      this.isDancing = false;
      await this.wait(500);
      const { x, y } = this.hero;
      this.vesper = new Villager(this, {
        ...scarredVesper,
        ...keepInsideRect({ x: x + 50, y: y + 6 }, floor),
      });
      this.lantern = addGlow(this, this.vesper.x, this.vesper.y - 18, {
        radius: 66,
        alpha: 0.9,
        depth: this.front - 2,
        color: 0xffd8a0,
      });
      playSound('shimmer');
      this.focus = { x: this.vesper.x, y: this.vesper.y - 14 };
      await this.tell(ballLines.dark);
      heroVitals.heal(heroVitals.stats.maxHealth * 0.4);
      this.boss.mode = 'dark';
      this.safe = undefined;
      setHeat(2);
      showNotice(umbravelNotices.lantern.title, umbravelNotices.lantern.text);
    });
  }

  /** Vésper dança em volta dos dois e para onde o golpe não chega. */
  private leadWithLight(deltaMs: number): void {
    const { vesper, lantern, boss, hero } = this;
    if (!vesper || !lantern) return;
    const angle = this.time.now / 1500;
    const goal =
      this.safe ??
      keepInsideRect(
        {
          x: (hero.x + boss.at.x) / 2 + Math.cos(angle) * 74,
          y: (hero.y + boss.at.y) / 2 + Math.sin(angle) * 44,
        },
        floor,
      );
    const [dx, dy] = [goal.x - vesper.x, goal.y - vesper.y];
    const far = Math.hypot(dx, dy);
    const step = Math.min(far, (250 * deltaMs) / 1000);
    if (far > 3) {
      vesper.settleAt({ x: vesper.x + (dx / far) * step, y: vesper.y + (dy / far) * step });
      vesper.run(directionFromVector(dx, dy) ?? 'down');
    } else vesper.lookAt(boss.at);
    lantern
      .setPosition(vesper.x, vesper.y - 18)
      .setAlpha(0.85 + Math.sin(this.time.now / 90) * 0.06);
  }

  /** Três casais atravessam o salão de ponta a ponta. */
  private sendPairs(): void {
    const { y } = this.hero;
    this.lanes.push(
      ...[-62, 0, 62].map((gap, i) => ({
        y: Math.max(floor.top + 16, Math.min(floor.bottom - 6, y + gap)),
        way: i % 2 ? -1 : 1,
        time: -i * 260,
        hasHit: false,
        pair: [],
      })),
    );
  }

  private crossPairs(deltaMs: number): void {
    for (const lane of this.lanes) {
      lane.time += deltaMs;
      if (lane.time < 0) continue;
      const from = { x: lane.way > 0 ? floor.left - 4 : floor.right + 4, y: lane.y };
      const share = lane.time / LANE.warnMs;
      if (share < 1) {
        warnLane(this.marks, from, { x: lane.way, y: 0 }, LANE, share, WINE);
        continue;
      }
      if (!lane.pair.length) {
        playSound('glide');
        lane.pair = [guests[0], guests[1]].map(
          (npc) => new Villager(this, { ...(npc as Npc), ...from }),
        );
      }
      const k = (lane.time - LANE.warnMs) / LANE.crossMs;
      const x = from.x + lane.way * k * LANE.long;
      const spin = lane.time / 90;
      for (const [i, dancer] of lane.pair.entries()) {
        const side = spin + i * Math.PI;
        dancer.settleAt({ x: x + Math.cos(side) * 11, y: lane.y + Math.sin(side) * 5 });
        dancer.run(directionFromVector(-Math.cos(side), -Math.sin(side)) ?? 'down');
      }
      if (
        lane.hasHit ||
        Math.abs(x - this.hero.x) > 20 ||
        Math.abs(lane.y - this.hero.y) > LANE.half
      )
        continue;
      lane.hasHit = true;
      this.controller.hurt({
        damage: Math.round(heroVitals.stats.maxHealth * MORVAN.damage.dancers),
        critical: false,
        from: { x, y: lane.y },
        knockback: 120,
      });
    }
    this.lanes = this.lanes.filter((lane) => {
      if (lane.time < LANE.warnMs + LANE.crossMs) return true;
      for (const dancer of lane.pair) dancer.leave();
      return false;
    });
  }

  private clearPairs(): void {
    for (const { pair } of this.lanes) for (const dancer of pair) dancer.leave();
    this.lanes = [];
  }

  /** Ele cai, a parede some, e os convidados viram luz. */
  private async win(): Promise<void> {
    this.isTurning = true;
    this.marks.clear();
    this.shots.clear();
    this.clearPairs();
    this.controller.dropZones();
    sessionStore.setState({ phase: 'cutscene' });
    this.stage = 'over';
    this.boss.dropSword();
    this.boss.kneel();
    this.returnColors();
    giveBack();
    playSound('thud');
    this.lantern?.setAlpha(0.6);
    for (const lamp of this.lamps) this.tweens.add({ targets: lamp, alpha: 0.4, duration: 900 });
    bossStore.setState({ name: null });
    this.focus = { x: this.boss.at.x, y: this.boss.at.y - 40 };
    await this.wait(1200);
    setSceneSong(undefined);
    await this.tell(ballLines.ends.slice(0, 2));
    sessionStore.setState({ phase: 'cutscene' });
    this.eraseWall();
    await this.wait(1900);
    await this.tell(ballLines.ends.slice(2));
    sessionStore.setState({ phase: 'cutscene' });
    await this.guestsToLight();
    await this.tell(ballLines.taken);
    sessionStore.setState({ phase: 'cutscene' });
    heroVitals.restore();
    this.reward(MORVAN.xp);
    progressStore.setState({ umbravel: 'falling' });
    this.boss.vanish(500);
    this.cameras.main.shake(900, 0.014);
    playSound('stomp');
    await this.wait(600);
    this.cameras.main.fadeOut(400, 8, 6, 13);
    await this.wait(450);
    this.scene.start('Collapse', { arrival: 'walked' });
  }

  /** A parede do fundo não cai. Some, e atrás dela há só luzes presas no escuro. */
  private eraseWall(): void {
    const hole = this.add.graphics().setDepth(3);
    playSound('sink');
    this.focus = { x: CENTER.x, y: 130 };
    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 1700,
      onUpdate: (tween) => {
        const k = tween.getValue() ?? 1;
        hole.clear().fillStyle(0x08060d, 1);
        for (let x = 0; x < BALLROOM.width; x += 16) {
          const delay = Math.abs(x - CENTER.x) / CENTER.x;
          const tall = Math.max(0, Math.min(1, k * 2 - delay)) * (134 + ((x * 7) % 26));
          hole.fillRect(x, 0, 16, tall);
        }
      },
      onComplete: () => {
        for (let i = 0; i < 18; i++)
          addGlow(this, 30 + ((i * 137) % 580), 12 + ((i * 53) % 100), {
            radius: 12 + (i % 3) * 6,
            alpha: 0.75,
            depth: 4,
            color: GHOST_LIGHTS[i % GHOST_LIGHTS.length] ?? 0xffffff,
          });
      },
    });
  }

  private async guestsToLight(): Promise<void> {
    this.isDancing = true;
    this.focus = { ...CENTER };
    for (const [i, dancer] of this.dancers.entries()) {
      await this.wait(330 - i * 14);
      const { x, y } = dancer;
      const color = GHOST_LIGHTS[i % GHOST_LIGHTS.length] ?? 0xffffff;
      playSound('shimmer');
      addPulse(this, x, y - 14, { radius: 46, depth: this.front, color });
      playSparks(this, { x, y: y - 14 }, MASK_COLORS, 12, y + 2);
      const spark = addGlow(this, x, y - 14, {
        radius: 18,
        alpha: 0.9,
        depth: this.front - 2,
        color,
      });
      this.tweens.add({ targets: spark, x: CENTER.x, y: 60, duration: 1500, ease: 'Sine.easeIn' });
      dancer.leave();
    }
    await this.wait(900);
  }
}
