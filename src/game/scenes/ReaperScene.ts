import * as Phaser from 'phaser';
import { HERO } from '@/content/dialogues/chapterOne';
import {
  bargain,
  deathLines,
  mercyLines,
  ossaliaLabels,
  ossaliaNotices,
} from '@/content/dialogues/chapterThirteen';
import { REAPER_RING } from '@/content/maps/ossalia';
import { caveira, death, revelers } from '@/content/npcs/ossalia';
import { REAPER } from '@/content/ossalia';
import type { Point } from '@/core/movement/ellipse';
import { setHeat } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { floatText, playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { addMotes } from '../effects/motes';
import { warnLane } from '../effects/warnings';
import { Villager } from '../entities/Villager';
import { loadOssaliaArt, ossaliaArt, PETAL_COLORS } from '../ossalia/art';
import { Chain } from '../ossalia/Chain';
import { Reaper } from '../ossalia/Reaper';
import {
  farIn,
  keepInRing,
  middleOf,
  nearestWhole,
  nextCut,
  outlineOf,
  sliceAt,
} from '../ossalia/slices';
import { frameBoss } from '../systems/frameBoss';
import { AdventureScene } from './AdventureScene';

const { center } = REAPER_RING;
const VOID = 0x0c0716;
/** Ceifadas que cruzam o mundo de baixo. */
const REAP = { everyMs: 1900, warnMs: 1100, half: 20, long: 460 };

const sliceShape = (slice: number, spread = 1, grow = 1) =>
  outlineOf(REAPER_RING, slice, spread, grow).map(({ x, y }) => new Phaser.Math.Vector2(x, y));

/** A fala completa só da primeira vez. */
let hasHeardEntry = false;

type Stage = 'fight' | 'under' | 'talk' | 'over';

interface Reap {
  from: Point;
  heading: Point;
  time: number;
}

/** O portão dos vivos: a Morte chegou, e a roda de pedra vai sumindo em fatias. */
export class ReaperScene extends AdventureScene {
  protected readonly area = REAPER_RING;
  protected override readonly respawn = 'Reaper';
  private boss!: Reaper;
  private marks!: Phaser.GameObjects.Graphics;
  private holes!: Phaser.GameObjects.Graphics;
  private veil!: Phaser.GameObjects.Rectangle;
  private stage: Stage = 'fight';
  private isTurning = false;
  private hasBegun = false;
  private hasDropped = false;
  /** Fatias que sumiram, e quanto falta para cada uma voltar. */
  private gone = new Map<number, number>();
  private aimed: number | null = null;
  private helpIn = 0;
  private chains: Chain[] = [];
  private underLeft = 0;
  private reaps: Reap[] = [];
  private reapIn = 0;
  private topic = 0;
  private namesIn = 0;
  private spin = 0;
  private hasSpoken = false;

  constructor() {
    super('Reaper');
  }

  override preload(): void {
    super.preload();
    loadOssaliaArt(this, ['floor-ring', 'reaper', 'blade', 'chain', 'candles', 'gate']);
    for (const npc of [...revelers, caveira, death]) Villager.preload(this, npc);
    Villager.preload(this, { ...caveira, id: 'otto' });
  }

  protected spawnPoint(): Point {
    return REAPER_RING.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return keepInRing(REAPER_RING, point);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    if (this.isTurning) return [];
    if (this.stage === 'under') return this.chains.filter(({ alive }) => alive);
    return this.stage === 'fight' && this.boss?.alive ? [this.boss] : [];
  }

  protected buildWorld(): void {
    this.stage = 'fight';
    this.isTurning = false;
    this.hasBegun = false;
    this.hasDropped = false;
    this.gone.clear();
    this.aimed = null;
    this.chains = [];
    this.reaps = [];
    this.topic = 0;
    this.hasSpoken = false;
    this.helpIn = REAPER.helpMs;
    if (!this.isOver) progressStore.setState({ ossalia: 'death' });
    const clear = () => bossStore.setState({ name: null, intro: null });
    clear();
    this.events.once('shutdown', clear);
    this.add.image(0, 0, ossaliaArt('floor-ring')).setOrigin(0).setDepth(-1);
    this.holes = this.add.graphics().setDepth(0);
    this.marks = this.add.graphics().setDepth(2);
    this.add.image(center.x, 100, ossaliaArt('gate')).setOrigin(0.5, 1).setDepth(90);
    for (const s of [-1, 1]) {
      const at = { x: center.x + s * 118, y: 112 };
      this.add.image(at.x, at.y, ossaliaArt('candles')).setOrigin(0.5, 1).setDepth(at.y);
      addGlow(this, at.x, at.y - 20, { radius: 56, alpha: 0.5, depth: at.y + 1, color: 0xf59a58 });
      addGlow(this, center.x + s * 232, 260, { radius: 70, alpha: 0.4, depth: 1, color: 0x3fb8af });
    }
    addMotes(this, REAPER_RING, {
      colors: PETAL_COLORS,
      count: 30,
      depth: this.front - 3,
      look: 'page',
    });
    addMotes(this, REAPER_RING, { colors: [0xb8f4e8, 0x74d8cc], count: 40, depth: this.front - 3 });
    this.veil = this.add
      .rectangle(0, 0, REAPER_RING.width, REAPER_RING.height, 0x0e4a52)
      .setOrigin(0)
      .setDepth(this.front - 2)
      .setAlpha(0);
    this.boss = new Reaper(
      this,
      this.controller,
      {
        shots: this.shots,
        marks: this.marks,
        keep: (point) => this.keepBoss(point),
        aimSlice: () => this.aimSlice(),
        drawSlice: (share) => this.drawSlice(share),
        cutSlice: () => this.cutSlice(),
        wound: (damage) => this.push(damage),
      },
      REAPER_RING.boss,
    );
    this.interactions = [
      {
        ...REAPER_RING.boss,
        label: ossaliaLabels.answer,
        isActive: () => this.stage === 'talk' && this.hasSpoken && !this.isTurning,
        run: () => this.reply(),
      },
    ];
  }

  /** Ela flutua por cima do que cortou, mas não fica parada em cima do vazio. */
  private keepBoss(point: Point): Point {
    const inside = keepInRing(REAPER_RING, point, 0.8);
    return this.isGone(inside) ? { ...this.boss.at } : inside;
  }

  private isGone(point: Point): boolean {
    return farIn(REAPER_RING, point) > 0.2 && this.gone.has(sliceAt(REAPER_RING, point));
  }

  /** Quem fechou o jogo logo depois de vencer não luta de novo. */
  private get isOver(): boolean {
    const { ossalia } = progressStore.getState();
    return ossalia === 'spared' || ossalia === 'told';
  }

  protected tick(deltaMs: number): void {
    if (this.isOver) {
      this.leaveTo('Ossalia', 'returned');
      return;
    }
    if (!this.hasBegun) {
      this.hasBegun = true;
      void this.begin();
      return;
    }
    if (this.isTurning || this.stage === 'over') return;
    this.marks.clear();
    if (this.stage === 'under') {
      this.below(deltaMs);
      return;
    }
    this.focus = frameBoss(this.hero, this.boss.at, 150, 112);
    this.boss.update(deltaMs);
    this.mendSlices(deltaMs);
    this.fallThrough();
    if (this.stage === 'talk') {
      this.listen(deltaMs);
      return;
    }
    this.push(0, deltaMs);
    const { health, maxHealth } = bossStore.getState();
    const left = health / maxHealth;
    if (!this.hasDropped && left <= REAPER.dropAt) void this.drop(true);
    else if (left <= REAPER.talkAt) void this.openList();
    else if (this.hasDropped) this.help(deltaMs);
  }

  private async begin(): Promise<void> {
    this.isTurning = true;
    this.controller.mercy = () => void this.drop(false);
    const { boss } = this;
    this.focus = { x: boss.at.x, y: boss.at.y - 60 };
    const { name, title, bellMs } = REAPER;
    if (!hasHeardEntry) {
      sessionStore.setState({ phase: 'cutscene' });
      boss.at.x = center.x + 190;
      boss.pose(2);
      await boss.glideTo(REAPER_RING.boss, 900);
      boss.pose(7);
      playSound('breeze');
      await this.wait(500);
      await this.tell(deathLines.enters);
      hasHeardEntry = true;
      sessionStore.setState({ phase: 'cutscene' });
      boss.pose(4);
      playSound('bell');
      bossStore.setState({ intro: { name, title } });
      await this.wait(2400);
    }
    bossStore.setState({ intro: null, name, health: bellMs, maxHealth: bellMs });
    setHeat(0);
    showNotice(ossaliaNotices.bell.title, ossaliaNotices.bell.text);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** O relógio anda sozinho. Bater nela só empurra o ponteiro. */
  private push(damage: number, deltaMs = 0): void {
    const { health, maxHealth } = bossStore.getState();
    const least = (this.hasDropped ? REAPER.talkAt : REAPER.dropAt) * maxHealth;
    bossStore.setState({ health: Math.max(least, health - deltaMs - damage * REAPER.pushMs) });
  }

  private aimSlice(): boolean {
    const most = REAPER.slices.most + (this.hasDropped ? 1 : 0);
    const here = sliceAt(REAPER_RING, this.hero);
    this.aimed = nextCut(REAPER_RING, here, [...this.gone.keys()], most);
    return this.aimed !== null;
  }

  private drawSlice(share: number): void {
    if (this.aimed === null) return;
    const inner = sliceShape(this.aimed);
    const edge = sliceShape(this.aimed, 1.7 - share * 0.7, 1.12 - share * 0.12);
    this.marks
      .fillStyle(0xe0457b, 0.14 + share * 0.34)
      .fillPoints(inner, true)
      .lineStyle(4, 0xffffff, 0.45 + share * 0.5)
      .strokePoints(edge, true);
  }

  private cutSlice(): void {
    if (this.aimed === null) return;
    this.gone.set(this.aimed, REAPER.slices.goneMs);
    for (const far of [0.4, 0.65, 0.88])
      playSparks(this, middleOf(REAPER_RING, this.aimed, far), PETAL_COLORS, 14, 5);
    this.aimed = null;
    this.drawHoles();
  }

  private mendSlices(deltaMs: number): void {
    let changed = this.gone.size > 0;
    for (const [slice, left] of this.gone) {
      if (left > deltaMs) this.gone.set(slice, left - deltaMs);
      else {
        this.gone.delete(slice);
        playSound('shimmer');
        changed = true;
      }
    }
    if (changed) this.drawHoles();
  }

  private drawHoles(): void {
    this.holes.clear();
    for (const [slice, left] of this.gone) {
      const points = sliceShape(slice);
      const rim = points.slice(1);
      this.holes.fillStyle(VOID, 1).fillPoints(points, true);
      // A espessura da pedra, no lado de cima do buraco.
      this.holes.lineStyle(5, 0x402b54, 1);
      for (const end of [points[1], points.at(-1)]) {
        if (!end) continue;
        this.holes.lineBetween(center.x, center.y + 3, end.x, end.y + 3);
      }
      this.holes.lineStyle(2, 0x74d8cc, 0.7).strokePoints(points, true);
      // Quando está para voltar, a pedra reaparece piscando.
      if (left < 1500 && Math.floor(left / 160) % 2)
        this.holes.lineStyle(3, 0xfff6e6, 0.9).strokePoints(rim, false);
    }
  }

  private fallThrough(): void {
    if (!this.controller.canBeCaught || !this.isGone(this.hero)) return;
    const from = { x: this.hero.x, y: this.hero.y };
    const slice = nearestWhole(REAPER_RING, sliceAt(REAPER_RING, from), (s) => this.gone.has(s));
    const back = slice === null ? center : middleOf(REAPER_RING, slice, 0.55);
    playSound('fall');
    playSparks(this, from, PETAL_COLORS, 16, from.y + 1);
    this.hero.setPosition(back.x, back.y);
    this.hurtHero(REAPER.damage.void, from);
  }

  private hurtHero(share: number, from: Point): void {
    this.controller.hurt({
      damage: Math.round(heroVitals.stats.maxHealth * share),
      critical: false,
      from,
      knockback: 0,
    });
  }

  /** Os mortos da festa seguram a foice e atrapalham a conta. */
  private help(deltaMs: number): void {
    this.helpIn -= deltaMs;
    if (this.helpIn > 0) return;
    this.helpIn = REAPER.helpMs;
    const { boss } = this;
    boss.hold(REAPER.heldMs);
    playSound('bell');
    showNotice(ossaliaNotices.held.title, ossaliaNotices.held.text);
    const crowd = revelers.map((npc, i) => {
      const angle = (i / revelers.length) * Math.PI * 2 + 0.5;
      const at = { x: boss.at.x + Math.cos(angle) * 38, y: boss.at.y + Math.sin(angle) * 20 + 4 };
      const friend = new Villager(this, { ...npc, ...at });
      friend.lookAt(boss.at);
      playSparks(this, { x: at.x, y: at.y - 14 }, PETAL_COLORS, 12, at.y + 2);
      return friend;
    });
    floatText(this, { x: boss.at.x, y: boss.at.y - 160 }, 'Sete! Doze! Trinta!', '#ffb4c8', true);
    this.time.delayedCall(REAPER.heldMs, () => {
      for (const friend of crowd) if (friend.active) friend.leave();
    });
  }

  /** Cair aqui não é o fim: é ir para o outro lado por uns segundos. */
  private async drop(isFirst: boolean): Promise<void> {
    if (this.isTurning || this.stage !== 'fight') {
      // Cair de novo lá embaixo, aí sim, acaba.
      if (this.stage === 'under' && !this.isTurning) this.lose();
      return;
    }
    this.isTurning = true;
    this.clearDanger();
    this.boss.calm();
    this.focus = undefined;
    sessionStore.setState({ phase: 'cutscene' });
    if (isFirst) {
      this.focus = frameBoss(this.hero, this.boss.at, 150, 112);
      await this.tell(deathLines.drops);
      sessionStore.setState({ phase: 'cutscene' });
      this.boss.pose(5);
      playSound('slash');
    }
    this.cameras.main.flash(500, 63, 184, 175);
    playSound('sink');
    this.focus = undefined;
    this.hero.setPosition(center.x, center.y + 8);
    this.boss.fade(0);
    this.gone.clear();
    this.drawHoles();
    this.tweens.add({ targets: this.veil, alpha: 0.5, duration: 500 });
    this.chains = [0, 2, 4, 6].map((slice) => new Chain(this, middleOf(REAPER_RING, slice, 0.68)));
    await this.wait(700);
    if (isFirst) {
      await this.tell(deathLines.under);
      this.hasDropped = true;
    }
    showNotice(ossaliaNotices.under.title, ossaliaNotices.under.text);
    heroVitals.heal(heroVitals.stats.maxHealth * REAPER.under.back);
    this.underLeft = REAPER.under.ms;
    this.reapIn = 900;
    this.stage = 'under';
    setHeat(2);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** O outro lado: quatro correntes, e a foice passando por baixo do chão. */
  private below(deltaMs: number): void {
    this.underLeft -= deltaMs;
    const left = this.underLeft / REAPER.under.ms;
    // Quanto ainda dá para ficar: um anel que se fecha em volta do herói.
    this.marks
      .lineStyle(3, left < 0.3 ? 0xff9cb8 : 0xb8f4e8, 0.9)
      .beginPath()
      .arc(this.hero.x, this.hero.y - 14, 26, -Math.PI / 2, -Math.PI / 2 + left * Math.PI * 2)
      .strokePath();
    for (const chain of this.chains)
      if (chain.alive)
        this.marks
          .lineStyle(2, 0x3fb8af, 0.5)
          .lineBetween(this.hero.x, this.hero.y - 12, chain.center.x, chain.center.y);
    this.reapIn -= deltaMs;
    if (this.reapIn <= 0) {
      this.reapIn = REAP.everyMs;
      const angle = Math.random() * Math.PI;
      const heading = { x: Math.cos(angle), y: Math.sin(angle) };
      const { x, y } = this.hero;
      this.reaps.push({
        from: { x: x - (heading.x * REAP.long) / 2, y: y - (heading.y * REAP.long) / 2 },
        heading,
        time: 0,
      });
      playSound('warn');
    }
    for (const reap of this.reaps) {
      reap.time += deltaMs;
      warnLane(this.marks, reap.from, reap.heading, REAP, reap.time / REAP.warnMs, 0xe0457b);
      if (reap.time < REAP.warnMs) continue;
      playSound('slash');
      this.cameras.main.shake(140, 0.007);
      const [dx, dy] = [this.hero.x - reap.from.x, this.hero.y - reap.from.y];
      if (Math.abs(dx * reap.heading.y - dy * reap.heading.x) < REAP.half)
        this.hurtHero(REAPER.damage.slice, reap.from);
    }
    this.reaps = this.reaps.filter(({ time }) => time < REAP.warnMs);
    // Um corte pode ter derrubado o herói agora mesmo.
    if (this.isTurning || this.isOut) return;
    if (this.chains.every(({ alive }) => !alive)) void this.rise();
    else if (this.underLeft <= 0) this.lose();
  }

  private get isOut(): boolean {
    return this.stage === 'over';
  }

  private lose(): void {
    this.controller.mercy = undefined;
    this.stage = 'over';
    this.clearDanger();
    this.fall();
  }

  private async rise(): Promise<void> {
    this.isTurning = true;
    this.clearDanger();
    sessionStore.setState({ phase: 'cutscene' });
    this.cameras.main.flash(600, 255, 180, 200);
    playSound('bell');
    this.tweens.add({ targets: this.veil, alpha: 0, duration: 500 });
    this.hero.setPosition(REAPER_RING.spawn.x, REAPER_RING.spawn.y);
    Object.assign(this.boss.at, REAPER_RING.boss);
    this.boss.fade(1);
    this.boss.calm();
    this.boss.draw();
    playSparks(this, { x: this.hero.x, y: this.hero.y - 14 }, PETAL_COLORS, 40, this.front);
    await this.wait(600);
    if (this.helpIn === REAPER.helpMs) {
      this.focus = frameBoss(this.hero, this.boss.at, 150, 112);
      await this.tell(deathLines.back);
      this.helpIn = 700;
    }
    this.controller.shield(1500);
    this.boss.haste = 1.15;
    this.stage = 'fight';
    setHeat(1);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private clearDanger(): void {
    this.marks.clear();
    this.shots.clear();
    this.reaps = [];
    for (const chain of this.chains) if (chain.alive) chain.remove();
    this.chains = [];
    this.controller.dropZones();
  }

  /** Ela para e abre a lista. Ninguém mais bate em ninguém. */
  private async openList(): Promise<void> {
    this.isTurning = true;
    this.clearDanger();
    this.controller.mercy = undefined;
    this.boss.calm();
    this.gone.clear();
    this.drawHoles();
    sessionStore.setState({ phase: 'cutscene' });
    await this.boss.glideTo({ x: center.x, y: center.y + 4 }, 900);
    this.boss.read();
    this.focus = frameBoss(this.hero, this.boss.at, 150, 112);
    await this.tell(deathLines.tired);
    heroVitals.heal(heroVitals.stats.maxHealth * 0.4);
    showNotice(ossaliaNotices.talk.title, ossaliaNotices.talk.text);
    const { at } = this.boss;
    this.interactions = this.interactions.map((item) => ({ ...item, x: at.x, y: at.y + 14 }));
    this.stage = 'talk';
    this.namesIn = 600;
    this.isTurning = false;
    this.speak();
    sessionStore.setState({ phase: 'playing' });
  }

  private speak(): void {
    const topic = bargain[this.topic];
    if (!topic) return;
    this.hasSpoken = false;
    this.bark([{ speaker: death.name, text: topic.says }]);
    // Uma leva de nomes antes de dar para chegar perto.
    this.time.delayedCall(5200, () => {
      this.hasSpoken = true;
    });
  }

  private listen(deltaMs: number): void {
    this.namesIn -= deltaMs;
    if (this.namesIn > 0) return;
    this.spin += 0.31;
    this.namesIn = this.hasSpoken ? 2100 : 1150;
    this.boss.sayNames(16 + this.topic * 2, this.spin, 84 + this.topic * 10);
  }

  private async reply(): Promise<void> {
    const topic = bargain[this.topic];
    if (!topic) return;
    this.isTurning = true;
    this.shots.clear();
    await this.tell([{ speaker: HERO, text: topic.replies }]);
    this.topic += 1;
    const { maxHealth } = bossStore.getState();
    const left = 1 - this.topic / bargain.length;
    bossStore.setState({ health: maxHealth * REAPER.talkAt * left });
    if (this.topic >= bargain.length) {
      await this.win();
      return;
    }
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
    this.speak();
  }

  private async win(): Promise<void> {
    this.stage = 'over';
    this.clearDanger();
    sessionStore.setState({ phase: 'cutscene' });
    playSound('bell');
    this.cameras.main.shake(500, 0.004);
    await this.wait(900);
    playSound('bell');
    await this.wait(900);
    bossStore.setState({ name: null });
    this.boss.pose(7);
    await this.tell(mercyLines);
    sessionStore.setState({ phase: 'cutscene' });
    heroVitals.restore();
    progressStore.setState({ ossalia: 'spared' });
    setHeat(0);
    this.reward(REAPER.xp);
    await this.wait(1200);
    this.cameras.main.fadeOut(900, 13, 10, 34);
    await this.wait(1000);
    this.scene.start('Ossalia', { arrival: 'returned' });
  }
}
