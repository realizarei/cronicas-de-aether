import type * as Phaser from 'phaser';
import { lumenNotices, seraphLines } from '@/content/dialogues/chapterSeventeen';
import { SERAPH } from '@/content/lumen';
import { SERAPH_HALL } from '@/content/maps/lumen';
import { trueNaya } from '@/content/npcs/cristalys';
import { seraph as seraphNpc, soul278 } from '@/content/npcs/lumen';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect } from '@/core/movement/rect';
import { cutMusic, setHeat, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { floatText, playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow, addPulse, GOLD } from '../effects/light';
import { addMotes } from '../effects/motes';
import { SOUL_BODY } from '../entities/Hero';
import { playerBody } from '../entities/heroBody';
import { Villager } from '../entities/Villager';
import { loadLumenArt, lumenArt, WHITE_COLORS } from '../lumen/art';
import { type Call, callsFor } from '../lumen/calls';
import { Seraph } from '../lumen/Seraph';
import { frameBoss } from '../systems/frameBoss';
import { AdventureScene } from './AdventureScene';

const { floor } = SERAPH_HALL;
/** Quantas coisas ele apaga: na última vão as luzes, a roupa e o nome. */
const LOSSES = seraphLines.losses.length;
type Stage = 'white' | 'erase' | 'call' | 'over';

let hasHeardEntry = false;

/** O salão sem sombra: branco no branco, e um anjo que apaga o que dói. */
export class SeraphScene extends AdventureScene {
  protected readonly area = SERAPH_HALL;
  protected override readonly respawn = 'Seraph';
  private marks!: Phaser.GameObjects.Graphics;
  private shade!: Phaser.GameObjects.Graphics;
  private boss!: Seraph;
  private stage: Stage = 'white';
  private hasBegun = false;
  private isTurning = false;
  private eraseIn = 0;
  private calls: Call[] = [];
  private callIn = 0;
  private hasNayaCalled = false;

  constructor() {
    super('Seraph');
  }

  override preload(): void {
    super.preload();
    loadLumenArt(this, ['floor-hall', 'seraph']);
    for (const npc of [trueNaya, soul278, seraphNpc]) Villager.preload(this, npc);
  }

  private get isOver(): boolean {
    const { lumen } = progressStore.getState();
    return lumen === 'told';
  }

  protected spawnPoint(): Point {
    return SERAPH_HALL.spawn;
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

  protected buildWorld(): void {
    this.stage = 'white';
    this.hasBegun = false;
    this.isTurning = false;
    this.calls = [];
    this.hasNayaCalled = false;
    progressStore.setState({ stripped: 0, ...(this.isOver ? {} : { lumen: 'seraph' as const }) });
    const clear = () => {
      bossStore.setState({ name: null, intro: null });
      cutsceneStore.setState({ active: false, subtitle: null });
      // Quem cair no meio acorda inteiro.
      if (progressStore.getState().finale === 'unseen') progressStore.setState({ stripped: 0 });
    };
    clear();
    this.events.once('shutdown', clear);
    this.add.image(0, 0, lumenArt('floor-hall')).setOrigin(0).setDepth(-1);
    this.shade = this.add.graphics().setDepth(1);
    this.marks = this.add.graphics().setDepth(2);
    addMotes(this, SERAPH_HALL, {
      colors: [0xdce3f0, 0xb9c4e0],
      count: 40,
      depth: this.front - 3,
      look: 'page',
    });
    this.boss = new Seraph(
      this,
      this.controller,
      {
        shots: this.shots,
        marks: this.marks,
        shade: this.shade,
        keep: (point) => keepInsideRect(point, { left: 90, right: 490, top: 206, bottom: 388 }),
        wound: (damage) => this.wound(damage),
        erase: () => this.erase(),
      },
      SERAPH_HALL.boss,
    );
    this.boss.still();
  }

  protected tick(deltaMs: number): void {
    if (this.isOver) {
      this.leaveTo('Lumen', 'returned');
      return;
    }
    if (!this.hasBegun) {
      this.hasBegun = true;
      void this.begin();
      return;
    }
    if (this.isTurning || this.stage === 'over') return;
    this.marks.clear();
    this.shade.clear();
    this.boss.update(deltaMs);
    this.focus = frameBoss(this.hero, this.boss.at, 140, 112);
    const { health, maxHealth } = bossStore.getState();
    if (this.stage === 'white' && health <= maxHealth * SERAPH.eraseAt) void this.turn();
    else if (this.stage === 'erase') this.keepErasing(deltaMs);
    else if (this.stage === 'call') this.listen(deltaMs);
    if (health <= 0 && this.stage === 'call') void this.win();
  }

  private async begin(): Promise<void> {
    this.isTurning = true;
    const { boss } = this;
    this.focus = { x: boss.at.x, y: boss.at.y - 40 };
    const { name, title, health } = SERAPH;
    if (!hasHeardEntry) {
      await this.tell(seraphLines.enters);
      hasHeardEntry = true;
      sessionStore.setState({ phase: 'cutscene' });
      boss.still(5);
      playSound('bell');
      bossStore.setState({ intro: { name, title } });
      await this.wait(2400);
    }
    bossStore.setState({ intro: null, name, health, maxHealth: health });
    setHeat(0);
    showNotice(lumenNotices.shadow.title, lumenNotices.shadow.text);
    boss.resume();
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** Enquanto apaga, ele não cai. Só perde de verdade quando alguém lembra do herói. */
  private wound(damage: number): void {
    const { health, maxHealth } = bossStore.getState();
    const isDone = this.stage === 'call' && this.hasNayaCalled;
    const least = this.stage === 'white' ? SERAPH.eraseAt : isDone ? 0 : SERAPH.callAt;
    bossStore.setState({ health: Math.max(maxHealth * least, health - damage) });
  }

  private async turn(): Promise<void> {
    this.isTurning = true;
    this.quiet();
    this.boss.still(5);
    await this.tell(seraphLines.turn);
    this.stage = 'erase';
    this.eraseIn = 900;
    setHeat(1);
    this.boss.resume();
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private quiet(): void {
    this.marks.clear();
    this.shade.clear();
    this.shots.clear();
    this.controller.dropZones();
  }

  private keepErasing(deltaMs: number): void {
    this.eraseIn -= deltaMs;
    if (this.eraseIn > 0) return;
    this.eraseIn = SERAPH.erase.everyMs;
    this.boss.startErase();
  }

  /** Acertando ou não, alguma coisa some: ele só está ajudando. */
  private erase(): void {
    const { stripped } = progressStore.getState();
    // Quem caiu com este golpe já está indo embora.
    if (stripped >= LOSSES || sessionStore.getState().phase !== 'playing') return;
    const next = stripped + 1;
    progressStore.setState({ stripped: next });
    this.cameras.main.flash(420, 255, 255, 255);
    showNotice(lumenNotices.taken, seraphLines.losses[stripped] ?? '');
    playSparks(this, { x: this.hero.x, y: this.hero.y - 14 }, WHITE_COLORS, 30, this.front);
    if (next < LOSSES) return;
    // A alma branca do começo, só com o ataque básico.
    this.hero.wearBody(SOUL_BODY);
    void this.empty();
  }

  private async empty(): Promise<void> {
    this.isTurning = true;
    this.quiet();
    this.boss.still(0);
    cutMusic();
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(1300);
    await this.tell(seraphLines.empty);
    const { promised, kept, gone } = progressStore.getState();
    this.calls = callsFor({ promised, kept, gone }, LOSSES - 1);
    this.callIn = 1400;
    this.stage = 'call';
    heroVitals.heal(heroVitals.stats.maxHealth * 0.35);
    setSceneSong(this.song);
    setHeat(2);
    this.boss.resume();
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** Um por um, gritando o nome do herói. Cada voz devolve alguma coisa. */
  private listen(deltaMs: number): void {
    if (this.hasNayaCalled) return;
    this.callIn -= deltaMs;
    if (this.callIn > 0) return;
    const call = this.calls.shift();
    if (!call) {
      this.callNaya();
      return;
    }
    this.callIn = this.calls[0]?.waitMs ?? 3000;
    this.bark([{ speaker: call.name, text: call.text }]);
    this.giveBack(call.isLoud);
  }

  private giveBack(isLoud: boolean): void {
    const { hero } = this;
    const { stripped } = progressStore.getState();
    // A última coisa quem devolve é a Naya.
    progressStore.setState({ stripped: Math.max(1, stripped - 1) });
    // O primeiro grito já devolve o rosto.
    if (stripped === LOSSES) hero.wearBody(playerBody(this));
    playSound(isLoud ? 'critical' : 'shimmer');
    heroVitals.heal(heroVitals.stats.maxHealth * (isLoud ? 0.2 : 0.12));
    for (const radius of isLoud ? [60, 120, 180] : [70])
      addPulse(this, hero.x, hero.y - 14, { radius, depth: this.front, color: GOLD });
    floatText(this, { x: hero.x, y: hero.y - 48 }, lumenNotices.called, '#d89c48', isLoud);
    if (isLoud) this.cameras.main.shake(260, 0.008);
  }

  private callNaya(): void {
    this.hasNayaCalled = true;
    this.bark([{ speaker: 'Naya', text: seraphLines.naya }]);
    this.giveBack(true);
    progressStore.setState({ stripped: 0 });
    heroVitals.restore();
    this.cameras.main.flash(500, 255, 226, 150);
  }

  private async win(): Promise<void> {
    this.stage = 'over';
    this.isTurning = true;
    this.quiet();
    this.barks.hush();
    this.hero.wearBody(playerBody(this));
    progressStore.setState({ stripped: 0 });
    sessionStore.setState({ phase: 'cutscene' });
    bossStore.setState({ name: null });
    cutMusic();
    this.boss.fallen();
    this.boss.draw();
    playSound('shatter');
    this.cameras.main.shake(500, 0.01);
    playSparks(this, this.boss.at, WHITE_COLORS, 60, this.front);
    this.focus = { x: this.boss.at.x, y: this.boss.at.y - 20 };
    await this.wait(1300);
    const souls = Array.from({ length: 6 }, (_, i) => {
      const soul = new Villager(this, { ...soul278, x: 70 + i * 88, y: 150 + (i % 2) * 12 });
      soul.setAlpha(0);
      this.tweens.add({ targets: soul, alpha: 1, duration: 900, delay: i * 160 });
      return soul;
    });
    await this.tell(seraphLines.falls);
    for (const soul of souls) soul.lookAt(this.hero);
    this.boss.vanish(1500);
    await this.tell(seraphLines.points.slice(0, 4));
    sessionStore.setState({ phase: 'cutscene' });
    await this.lightArrow();
    await this.tell(seraphLines.points.slice(4));
    heroVitals.restore();
    progressStore.setState({ lumen: 'told' });
    this.reward(SERAPH.xp);
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(1200);
    this.cameras.main.fadeOut(1200, 13, 10, 34);
    await this.wait(1300);
    this.scene.start('Lumen', { arrival: 'returned' });
  }

  /** O branco escurece, as estrelas se apagam, e a setinha acende sozinha. */
  private async lightArrow(): Promise<void> {
    const { hero } = this;
    this.focus = { x: hero.x, y: hero.y - 50 };
    const veil = this.add
      .rectangle(0, 0, SERAPH_HALL.width, SERAPH_HALL.height, 0x17132e, 0)
      .setOrigin(0)
      .setDepth(this.front);
    this.tweens.add({ targets: veil, fillAlpha: 0.86, duration: 1800 });
    playSound('sink');
    await this.wait(2100);
    const at = { x: hero.x, y: hero.y - 58 };
    const arrow = this.add
      .triangle(at.x, at.y, 0, 18, 9, 0, 18, 18, 0xffd166)
      .setDepth(this.front + 2)
      .setAlpha(0);
    const glow = addGlow(this, at.x, at.y, {
      radius: 60,
      alpha: 0,
      depth: this.front + 1,
      color: GOLD,
    });
    playSound('shimmer');
    this.tweens.add({ targets: [arrow, glow], alpha: 1, duration: 900 });
    this.tweens.add({ targets: [arrow, glow], y: at.y - 7, duration: 620, yoyo: true, repeat: -1 });
    await this.wait(1500);
  }
}
