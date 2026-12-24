import type * as Phaser from 'phaser';
import { generalLines, trincaliaNotices } from '@/content/dialogues/chapterFourteen';
import { NO_MANS_LAND } from '@/content/maps/trincalia';
import { trueNaya } from '@/content/npcs/cristalys';
import { scarredVesper } from '@/content/npcs/mine';
import { dorso as dorsoNpc, lira as liraNpc } from '@/content/npcs/trincalia';
import { GENERALS } from '@/content/trincalia';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect } from '@/core/movement/rect';
import { setHeat } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { floatText, playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { addMotes } from '../effects/motes';
import { isInDisc, warnDisc } from '../effects/warnings';
import { Villager } from '../entities/Villager';
import { loadTrincaliaArt, MUD_COLORS, NORTH, SOUTH, trincaliaArt } from '../trincalia/art';
import {
  type General,
  isSpent,
  isTurning,
  other,
  type Pair,
  weakest,
  wounded,
} from '../trincalia/balance';
import { Dorso, Lira } from '../trincalia/GeneralBody';
import { AdventureScene } from './AdventureScene';

const { floor } = NO_MANS_LAND;
type Stage = 'duel' | 'balance' | 'block' | 'over';

/** A fala completa só da primeira vez. */
let hasHeardEntry = false;

/** Terra de ninguém: dois generais, um herói no meio e nenhum inimigo que se possa deixar cair. */
export class GeneralsScene extends AdventureScene {
  protected readonly area = NO_MANS_LAND;
  protected override readonly respawn = 'Generals';
  private marks!: Phaser.GameObjects.Graphics;
  private lira!: Lira;
  private dorso!: Dorso;
  private pair: Pair = { lira: GENERALS.health, dorso: GENERALS.health };
  private stage: Stage = 'duel';
  private hasBegun = false;
  private isTurning = false;
  private executeIn = 0;
  private blocks = 0;
  /** O próximo choque entre os dois: onde ficar e quanto falta. */
  private clash: { at: Point; time: number; ms: number } | undefined;
  private runners: { sprite: Phaser.GameObjects.Sprite; way: number; hasHit: boolean }[] = [];
  private runnerIn = 0;
  private time_ = 0;

  constructor() {
    super('Generals');
  }

  override preload(): void {
    super.preload();
    loadTrincaliaArt(this, ['floor-field', 'lira', 'dorso', 'arrow', 'bags', 'runner', 'fire']);
    for (const npc of [liraNpc, dorsoNpc, trueNaya, scarredVesper]) Villager.preload(this, npc);
  }

  protected spawnPoint(): Point {
    return NO_MANS_LAND.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return keepInsideRect(point, floor);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    if (this.isTurning || this.stage === 'block' || this.stage === 'over') return [];
    return [this.lira, this.dorso].filter((general) => general?.alive);
  }

  protected buildWorld(): void {
    this.stage = 'duel';
    this.hasBegun = false;
    this.isTurning = false;
    this.pair = { lira: GENERALS.health, dorso: GENERALS.health };
    this.blocks = 0;
    this.clash = undefined;
    this.runners = [];
    this.time_ = 0;
    if (!this.isOver) progressStore.setState({ trincalia: 'generals' });
    const clear = () => bossStore.setState({ name: null, intro: null, first: null, second: null });
    clear();
    this.events.once('shutdown', clear);
    this.add.image(0, 0, trincaliaArt('floor-field')).setOrigin(0).setDepth(-1);
    this.marks = this.add.graphics().setDepth(2);
    for (const [i, x] of [70, 168, 436, 536].entries()) {
      this.add.image(x, 122, trincaliaArt('bags')).setOrigin(0.5, 1).setDepth(110);
      addGlow(this, x, 104, { radius: 60, alpha: 0.4, depth: 111, color: i < 2 ? NORTH : SOUTH });
    }
    addMotes(this, NO_MANS_LAND, {
      colors: [0xf0a080, 0xcc6a50],
      count: 34,
      depth: this.front - 3,
    });
    addMotes(this, NO_MANS_LAND, {
      colors: [0x8e8c84, 0x62615e],
      count: 26,
      depth: this.front - 3,
    });
    const world = {
      shots: this.shots,
      marks: this.marks,
      keep: (point: Point) =>
        keepInsideRect(point, { left: 66, right: 534, top: 204, bottom: 396 }),
      wound: (who: General, damage: number) => this.wound(who, damage),
      friendly: (victim: General) => this.friendly(victim),
      execute: (victim: General) => this.execute(victim),
    };
    this.lira = new Lira(
      this,
      this.controller,
      world,
      'lira',
      {
        texture: trincaliaArt('lira'),
        foot: 0.96,
        shadow: [70, 22],
        body: [34, 150],
        heart: 40,
        colors: [NORTH, 0xf4f0e4],
      },
      NO_MANS_LAND.lira,
    );
    this.dorso = new Dorso(
      this,
      this.controller,
      world,
      'dorso',
      {
        texture: trincaliaArt('dorso'),
        foot: 0.95,
        shadow: [104, 30],
        body: [50, 124],
        heart: 40,
        colors: [SOUTH, 0xf4f0e4],
      },
      NO_MANS_LAND.dorso,
    );
    this.lira.rival = this.dorso;
    this.dorso.rival = this.lira;
  }

  private publish(): void {
    bossStore.setState({
      name: GENERALS.name,
      health: this.pair.lira,
      maxHealth: GENERALS.health,
      first: 'Lira',
      second: { name: 'Dorso', health: this.pair.dorso },
    });
  }

  private async begin(): Promise<void> {
    this.isTurning = true;
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = { x: 300, y: 214 };
    this.lira.turnFace(false);
    this.dorso.turnFace(true);
    const friends = [
      new Villager(this, { ...trueNaya, x: 250, y: 408 }),
      new Villager(this, { ...scarredVesper, x: 350, y: 408 }),
    ];
    if (!hasHeardEntry) {
      await this.tell(generalLines.enters);
      hasHeardEntry = true;
      sessionStore.setState({ phase: 'cutscene' });
      playSound('stomp');
      bossStore.setState({ intro: { name: GENERALS.name, title: GENERALS.title } });
      await this.wait(2400);
    }
    for (const friend of friends) friend.leave();
    bossStore.setState({ intro: null });
    this.publish();
    setHeat(0);
    showNotice(trincaliaNotices.fight.title, trincaliaNotices.fight.text);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** Quem fechou o jogo logo depois de vencer não luta de novo. */
  private get isOver(): boolean {
    const { trincalia } = progressStore.getState();
    return trincalia === 'tired' || trincalia === 'answered' || trincalia === 'told';
  }

  protected tick(deltaMs: number): void {
    if (this.isOver) {
      this.leaveTo('Trincalia', 'returned');
      return;
    }
    if (!this.hasBegun) {
      this.hasBegun = true;
      void this.begin();
      return;
    }
    if (this.isTurning || this.stage === 'over') return;
    this.marks.clear();
    this.time_ += deltaMs;
    this.frameBoth();
    if (this.stage === 'block') {
      this.block(deltaMs);
      return;
    }
    this.lira.update(deltaMs);
    this.dorso.update(deltaMs);
    if (this.isTurning) return;
    if (this.stage === 'duel' && isTurning(this.pair)) void this.turnBalance();
    else if (this.stage === 'balance') this.balance(deltaMs);
  }

  /** A câmera segura os dois generais e o herói na mesma tela. */
  private frameBoth(): void {
    const { hero, lira, dorso } = this;
    const middle = { x: (lira.at.x + dorso.at.x) / 2, y: (lira.at.y + dorso.at.y) / 2 - 74 };
    const limit = (value: number, most: number) => Math.max(-most, Math.min(most, value));
    this.focus = {
      x: hero.x + limit((middle.x - hero.x) * 0.6, 130),
      y: hero.y + limit((middle.y - hero.y) * 0.62, 108),
    };
  }

  private wound(who: General, damage: number): void {
    // O herói cansa, mas nunca derruba: para isso existe o outro.
    this.pair = wounded(this.pair, who, damage, { floor: GENERALS.health * 0.12 });
    this.publish();
  }

  private friendly(victim: General): void {
    const { at } = this[victim];
    this.pair = wounded(this.pair, victim, GENERALS.health * GENERALS.friendly, {
      floor: GENERALS.health * 0.1,
    });
    floatText(this, { x: at.x, y: at.y - 150 }, 'Ei!', '#ffe0a0', true);
    this.publish();
  }

  private async turnBalance(): Promise<void> {
    this.isTurning = true;
    this.marks.clear();
    this.shots.clear();
    this.controller.dropZones();
    this.lira.calm();
    this.dorso.calm();
    this.stage = 'balance';
    this.executeIn = 1400;
    await this.tell(generalLines.turn);
    showNotice(trincaliaNotices.balance.title, trincaliaNotices.balance.text);
    setHeat(1);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** De tempos em tempos, o mais forte tenta acabar com o mais fraco. */
  private balance(deltaMs: number): void {
    if (isSpent(this.pair)) {
      void this.armies();
      return;
    }
    if (this.lira.isExecuting || this.dorso.isExecuting) return;
    this.executeIn -= deltaMs;
    if (this.executeIn > 0) return;
    const killer = this[other(weakest(this.pair))];
    if (killer.state === 'stunned') return;
    this.executeIn = GENERALS.execution.everyMs;
    killer.execute();
  }

  private execute(victim: General): void {
    this.pair = wounded(this.pair, victim, GENERALS.health * GENERALS.execution.share);
    this.publish();
    this[victim].stun();
    if (this.pair[victim] > 0) return;
    // Um deles caiu: a guerra ganha mais cem anos, e a luta recomeça.
    this.stage = 'over';
    this[victim].stand('down');
    showNotice(generalLines.fell.title, generalLines.fell.text);
    this.time.delayedCall(1500, () => this.fall());
  }

  /** Os exércitos entram. Agora é só ficar no meio. */
  private async armies(): Promise<void> {
    this.isTurning = true;
    this.marks.clear();
    this.shots.clear();
    this.controller.dropZones();
    this.lira.calm();
    this.dorso.calm();
    sessionStore.setState({ phase: 'cutscene' });
    playSound('stomp');
    this.cameras.main.shake(900, 0.007);
    this.focus = { x: 300, y: 230 };
    await Promise.all([
      this.lira.glideTo({ x: 150, y: 270 }, 900),
      this.dorso.glideTo({ x: 450, y: 270 }, 900),
    ]);
    this.lira.stand('clash');
    this.dorso.stand('clash');
    this.lira.turnFace(false);
    this.dorso.turnFace(true);
    await this.tell(generalLines.armies);
    this.hero.setPosition(300, 300);
    heroVitals.heal(heroVitals.stats.maxHealth * 0.35);
    showNotice(trincaliaNotices.block.title, trincaliaNotices.block.text);
    this.stage = 'block';
    this.runnerIn = 1200;
    setHeat(2);
    this.nextClash();
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private nextClash(): void {
    const { firstMs, leastMs, goal } = GENERALS.block;
    const { x, y } = this.hero;
    let at = { x: 300, y: 270 };
    // Longe o bastante para precisar andar, perto o bastante para dar tempo.
    for (let i = 0; i < 12; i++) {
      at = { x: 222 + Math.random() * 156, y: 190 + Math.random() * 190 };
      const far = Math.hypot(at.x - x, at.y - y);
      if (far > 56 && far < 130) break;
    }
    const ms = firstMs - ((firstMs - leastMs) * this.blocks) / goal;
    this.clash = {
      at,
      time: 0,
      ms: Math.max(ms, (Math.hypot(at.x - x, at.y - y) / 95) * 1000 + 350),
    };
    playSound('warn');
  }

  private block(deltaMs: number): void {
    this.charge(deltaMs);
    const { clash, lira, dorso, marks } = this;
    if (!clash) return;
    clash.time += deltaMs;
    const share = clash.time / clash.ms;
    lira.clash(share);
    dorso.clash(share);
    const { radius, goal } = GENERALS.block;
    const isIn = isInDisc(this.hero, clash.at, radius);
    warnDisc(marks, clash.at, radius, share, isIn ? 0xb8f4e8 : 0xf8e4ac);
    // Os dois golpes correm um para o outro e se encontram no círculo.
    for (const [from, color] of [
      [lira.at, NORTH],
      [dorso.at, SOUTH],
    ] as const) {
      const spot = {
        x: from.x + (clash.at.x - from.x) * share * share,
        y: from.y - 34 + (clash.at.y - from.y + 20) * share * share,
      };
      marks
        .lineStyle(5, color, 0.35 + share * 0.5)
        .lineBetween(from.x, from.y - 34, spot.x, spot.y)
        .fillStyle(0xffffff, 1)
        .fillCircle(spot.x, spot.y, 3 + share * 4);
    }
    if (share < 1) return;
    this.cameras.main.shake(200, 0.011);
    playSparks(
      this,
      { x: clash.at.x, y: clash.at.y - 12 },
      [NORTH, SOUTH, 0xffffff],
      28,
      this.front,
    );
    if (isIn) {
      this.blocks += 1;
      playSound('clink');
      playSound('stomp');
      this.controller.shield(500);
      addPulse(this, this.hero.x, this.hero.y - 14, {
        radius: 80,
        depth: this.front,
        color: 0xb8f4e8,
      });
      floatText(
        this,
        { x: this.hero.x, y: this.hero.y - 48 },
        `Bloqueou! ${this.blocks}/${goal}`,
        '#b8f4e8',
        true,
      );
      this.pair = {
        lira: Math.max(1, GENERALS.health * GENERALS.armiesAt * (1 - this.blocks / goal)),
        dorso: Math.max(1, GENERALS.health * GENERALS.armiesAt * (1 - this.blocks / goal)),
      };
      this.publish();
    } else {
      playSound('thud');
      this.hurtHero(GENERALS.damage.clash, clash.at);
    }
    if (this.blocks >= goal) void this.win();
    else this.nextClash();
  }

  /** Soldados atravessam o campo correndo, de um lado e do outro. */
  private charge(deltaMs: number): void {
    this.runnerIn -= deltaMs;
    if (this.runnerIn <= 0) {
      this.runnerIn = 620;
      const way = Math.random() > 0.5 ? 1 : -1;
      const y = 176 + Math.random() * 226;
      const sprite = this.add
        .sprite(way > 0 ? -20 : 620, y, trincaliaArt('runner'), way > 0 ? 0 : 2)
        .setOrigin(0.5, 1)
        .setFlipX(way < 0)
        .setDepth(y);
      this.runners.push({ sprite, way, hasHit: false });
    }
    for (const runner of this.runners) {
      const { sprite, way } = runner;
      sprite.x += (way * 118 * deltaMs) / 1000;
      sprite.setFrame((way > 0 ? 0 : 2) + (Math.floor(this.time_ / 130 + sprite.y) % 2));
      this.marks
        .fillStyle(way > 0 ? NORTH : SOUTH, 0.28)
        .fillEllipse(sprite.x + way * 20, sprite.y, 56, 12);
      if (
        runner.hasHit ||
        Math.abs(sprite.x - this.hero.x) > 12 ||
        Math.abs(sprite.y - this.hero.y) > 9
      )
        continue;
      runner.hasHit = true;
      this.hurtHero(0.05, sprite);
    }
    this.runners = this.runners.filter(({ sprite }) => {
      const isIn = sprite.x > -40 && sprite.x < 640;
      if (!isIn) sprite.destroy();
      return isIn;
    });
  }

  private hurtHero(share: number, { x, y }: Point): void {
    this.controller.hurt({
      damage: Math.round(heroVitals.stats.maxHealth * share),
      critical: false,
      from: { x, y },
      knockback: 70,
    });
  }

  private async win(): Promise<void> {
    this.stage = 'over';
    this.isTurning = true;
    this.clash = undefined;
    this.marks.clear();
    sessionStore.setState({ phase: 'cutscene' });
    this.lira.stand('down');
    this.dorso.stand('down');
    this.lira.draw();
    this.dorso.draw();
    playSound('thud');
    for (const { at } of [this.lira, this.dorso]) playSparks(this, at, MUD_COLORS, 24, at.y + 2);
    for (const { sprite } of this.runners) sprite.setAngle(sprite.flipX ? 80 : -80);
    await this.wait(1100);
    bossStore.setState({ name: null, first: null, second: null });
    this.focus = { x: 300, y: 230 };
    await this.tell(generalLines.tired);
    sessionStore.setState({ phase: 'cutscene' });
    heroVitals.restore();
    progressStore.setState({ trincalia: 'tired' });
    setHeat(0);
    this.reward(GENERALS.xp);
    await this.wait(1100);
    this.cameras.main.fadeOut(900, 13, 10, 34);
    await this.wait(1000);
    this.scene.start('Trincalia', { arrival: 'returned' });
  }
}
