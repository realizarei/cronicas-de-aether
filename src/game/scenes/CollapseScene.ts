import type * as Phaser from 'phaser';
import { fallLines, umbravelNotices } from '@/content/dialogues/chapterFifteen';
import { HERO } from '@/content/dialogues/chapterOne';
import { UMBRA_FALL } from '@/content/maps/umbravel';
import { scarredVesper } from '@/content/npcs/mine';
import { FALL } from '@/content/umbravel';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect } from '@/core/movement/rect';
import { setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { GAME_HEIGHT, GAME_WIDTH } from '@/shared/display';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { holdStore } from '@/shared/stores/holdStore';
import { codesFor } from '@/shared/stores/keysStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { playerStore } from '@/shared/stores/playerStore';
import { isVesperGone, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { addMotes } from '../effects/motes';
import { warnDisc } from '../effects/warnings';
import { Villager } from '../entities/Villager';
import { HeldKeys } from '../systems/HeldKeys';
import { loadUmbravelArt, MASK_COLORS, umbravelArt } from '../umbravel/art';
import { AdventureScene } from './AdventureScene';

const { floor, gaps, doors, bridge, spawn } = UMBRA_FALL;
const MIDDLE = (floor.top + floor.bottom) / 2;
const VOID = 0x08060d;
const LIGHTS = [0xfdf6f6, 0xf08ca4, 0xffd8b0, 0xb8c4ff];

let hasSeenStart = false;

interface Rubble extends Point {
  time: number;
}

/** O castelo cai: correr, pular e, no fim, segurar uma mão. */
export class CollapseScene extends AdventureScene {
  protected readonly area = UMBRA_FALL;
  protected override readonly respawn = 'Collapse';
  private marks!: Phaser.GameObjects.Graphics;
  private dark!: Phaser.GameObjects.Graphics;
  private eyes: Phaser.GameObjects.Image[] = [];
  private vesper!: Villager;
  private hasBegun = false;
  private isTurning = false;
  /** Até onde o escuro chegou. */
  private edge = 0;
  private biteIn = 0;
  private rubble: Rubble[] = [];
  private rubbleIn = 0;
  private doorSprites: { sprite: Phaser.GameObjects.Sprite; x: number; isOpen: boolean }[] = [];
  private hasShouted = false;
  private solid: Point = spawn;
  private keys: HeldKeys | undefined;
  /** A cena da mão: quanto dela já passou, de 0 a 1. */
  private grip: number | undefined;
  private shown = -1;
  private falling!: Phaser.GameObjects.Sprite;
  private arm!: Phaser.GameObjects.Image;
  private rise!: Phaser.GameObjects.Graphics;
  private onLetGo: (() => void) | undefined;

  constructor() {
    super('Collapse');
  }

  override preload(): void {
    super.preload();
    loadUmbravelArt(this, ['floor-fall', 'door', 'rubble', 'hold-back', 'hold-arm', 'hold-vesper']);
    Villager.preload(this, scarredVesper);
  }

  protected spawnPoint(): Point {
    return spawn;
  }

  protected resolveCollision(point: Point): Point {
    const inside = keepInsideRect(point, { ...floor, right: bridge[0] - 6 });
    // Porta fechada ainda não deixa passar.
    const door = this.doorSprites.find(
      ({ isOpen, x }) => !isOpen && inside.x > x - 14 && this.solid.x < x,
    );
    return door ? { x: door.x - 14, y: inside.y } : inside;
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected override get canHearVoice(): boolean {
    return false;
  }

  protected buildWorld(): void {
    this.hasBegun = false;
    this.isTurning = false;
    this.hasShouted = false;
    this.edge = spawn.x - FALL.lead;
    this.biteIn = 0;
    this.rubble = [];
    this.rubbleIn = 1200;
    this.solid = spawn;
    this.grip = undefined;
    this.shown = -1;
    this.onLetGo = undefined;
    if (!this.isOver) progressStore.setState({ umbravel: 'falling' });
    this.controller.wading = 1.25;
    this.add.image(0, 0, umbravelArt('floor-fall')).setOrigin(0).setDepth(-1);
    this.marks = this.add.graphics().setDepth(2);
    this.doorSprites = doors.map((x) => ({
      sprite: this.add
        .sprite(x, floor.bottom + 8, umbravelArt('door'), 0)
        .setOrigin(0.5, 1)
        .setDepth(floor.bottom),
      x,
      isOpen: false,
    }));
    for (let x = 60; x < bridge[0] - 140; x += 120)
      addGlow(this, x, 82, { radius: 60, alpha: 0.35, depth: 1, color: 0x9b2d4f });
    addMotes(this, UMBRA_FALL, { colors: [0xfdf6f6, 0xf08ca4], count: 90, depth: this.front - 3 });
    this.vesper = new Villager(this, { ...scarredVesper, x: spawn.x + 70, y: spawn.y - 8 });
    addGlow(this, 0, 0, { radius: 10, alpha: 0, depth: 1 });
    this.dark = this.add.graphics().setDepth(this.front - 1);
    this.eyes = Array.from({ length: 16 }, (_, i) =>
      addGlow(this, 0, 14 + ((i * 47) % 270), {
        radius: 9 + (i % 3) * 5,
        alpha: 0.8,
        depth: this.front - 0.8,
        color: LIGHTS[i % LIGHTS.length] ?? 0xffffff,
      }),
    );
    const clear = () => {
      holdStore.setState({ isActive: false, isHeld: false, strength: 1 });
      cutsceneStore.setState({ active: false, subtitle: null });
      this.keys?.destroy();
      this.keys = undefined;
    };
    clear();
    this.events.once('shutdown', clear);
    this.drawDark();
  }

  /** Quem fechou o jogo logo depois da ponte não passa por ela de novo. */
  private get isOver(): boolean {
    return isVesperGone(progressStore.getState());
  }

  protected tick(deltaMs: number): void {
    if (this.isOver) {
      this.leaveTo('Umbravel', 'returned');
      return;
    }
    if (!this.hasBegun) {
      this.hasBegun = true;
      if (!hasSeenStart) this.bark(fallLines.runs);
      hasSeenStart = true;
      showNotice(umbravelNotices.run.title, umbravelNotices.run.text);
      return;
    }
    if (this.isTurning) return;
    this.marks.clear();
    this.advance(deltaMs);
    this.leadWay(deltaMs);
    this.dropRubble(deltaMs);
    this.watchGaps();
    if (!this.hasShouted && this.hero.x > 1160) {
      this.hasShouted = true;
      this.bark(fallLines.middle);
    }
    // Um pouco à frente, para ver o que vem.
    this.focus = { x: this.hero.x + 70, y: 160 };
    if (this.hero.x > bridge[0] - 44) void this.leapBridge();
  }

  /** O escuro anda sozinho, e nunca fica longe demais. */
  private advance(deltaMs: number): void {
    const { hero } = this;
    this.edge = Math.max(this.edge + (FALL.speed * deltaMs) / 1000, hero.x - FALL.lead);
    this.drawDark();
    this.biteIn -= deltaMs;
    if (hero.x > this.edge + 6 || this.biteIn > 0) return;
    this.biteIn = 900;
    this.edge -= 46;
    this.controller.crush(0, { x: hero.x - 20, y: hero.y }, true);
    this.controller.shield(0);
    heroVitals.hurt(heroVitals.stats.maxHealth * FALL.hurt * 1.4);
    playSound('scream');
    if (heroVitals.isDown) {
      this.isTurning = true;
      this.fall();
    }
  }

  private drawDark(): void {
    const { dark, edge } = this;
    const now = this.time.now;
    dark
      .clear()
      .fillStyle(VOID, 1)
      .fillRect(-200, 0, edge + 200, UMBRA_FALL.height);
    // Dedos de escuro, cada um no seu tempo.
    for (let y = 0; y < UMBRA_FALL.height; y += 15) {
      const long = 26 + Math.sin(now / 210 + y) * 13 + ((y * 7) % 23);
      dark.fillTriangle(edge - 2, y - 8, edge + long, y + 6, edge - 2, y + 20);
    }
    for (const [i, eye] of this.eyes.entries())
      eye.setX(edge - 14 - ((i * 61) % 170) + Math.sin(now / 500 + i) * 5);
  }

  /** Vésper vai na frente e derruba as portas. */
  private leadWay(deltaMs: number): void {
    const { vesper, hero } = this;
    const door = this.doorSprites.find(({ isOpen }) => !isOpen);
    const goal = Math.min(hero.x + 96, door ? door.x + 4 : bridge[0] - 20);
    if (goal > vesper.x + 1) {
      const isOverGap = gaps.some(([a, b]) => vesper.x > a - 8 && vesper.x < b + 8);
      const x = Math.min(goal, vesper.x + (150 * deltaMs) / 1000);
      vesper.settleAt({ x, y: MIDDLE - 10 });
      if (isOverGap) vesper.setY(vesper.y - 20);
      vesper.run('right');
    } else vesper.face('left');
    if (!door || vesper.x < door.x - 8) return;
    door.isOpen = true;
    door.sprite.setFrame(1).setDepth(1);
    playSound('shatter');
    this.cameras.main.shake(220, 0.009);
    playSparks(
      this,
      { x: door.x, y: MIDDLE - 20 },
      [0x8c6a70, 0x664a56, 0x302430],
      34,
      this.front - 4,
    );
  }

  private dropRubble(deltaMs: number): void {
    this.rubbleIn -= deltaMs;
    if (this.rubbleIn <= 0) {
      this.rubbleIn = 620;
      const x = this.hero.x + 60 + Math.random() * 130;
      const isFloor = x < bridge[0] - 40 && !gaps.some(([a, b]) => x > a - 24 && x < b + 24);
      if (isFloor)
        this.rubble.push({
          x,
          y: floor.top + 10 + Math.random() * (floor.bottom - floor.top - 14),
          time: 0,
        });
    }
    for (const [i, rock] of this.rubble.entries()) {
      rock.time += deltaMs;
      const share = rock.time / 900;
      warnDisc(this.marks, rock, 18, share, 0xcc4c70);
      if (share < 1) continue;
      playSound('thud');
      const piece = this.add
        .image(rock.x, rock.y + 4, umbravelArt('rubble'), i % 3)
        .setOrigin(0.5, 0.8)
        .setDepth(rock.y);
      this.tweens.add({
        targets: piece,
        alpha: 0,
        delay: 700,
        duration: 300,
        onComplete: () => piece.destroy(),
      });
      playSparks(this, rock, [0x694680, 0x4b2e5a], 10, rock.y + 2);
      if (Math.hypot(this.hero.x - rock.x, (this.hero.y - rock.y) * 1.3) < 18)
        this.controller.hurt({
          damage: Math.round(heroVitals.stats.maxHealth * FALL.hurt),
          critical: false,
          from: rock,
          knockback: 40,
        });
    }
    this.rubble = this.rubble.filter(({ time }) => time < 900);
  }

  /** Cair num buraco devolve o herói para a beirada de antes, com o escuro mais perto. */
  private watchGaps(): void {
    const { hero } = this;
    const gap = gaps.find(([a, b]) => hero.x > a + 3 && hero.x < b - 3);
    if (!gap) {
      if (!this.controller.isInAir) this.solid = { x: hero.x, y: hero.y };
      return;
    }
    if (!this.controller.canBeCaught) return;
    playSound('fall');
    const [a, b] = gap;
    // Quem já tinha quase passado termina de passar.
    const isAcross = hero.x > (a + b) / 2 + 8;
    playSparks(this, hero, MASK_COLORS, 12, hero.y + 1);
    hero.setPosition(isAcross ? b + 8 : a - 10, hero.y);
    this.controller.hurt({
      damage: Math.round(heroVitals.stats.maxHealth * FALL.hurt * 0.7),
      critical: false,
      from: hero,
      knockback: 0,
    });
  }

  private async leapBridge(): Promise<void> {
    this.isTurning = true;
    this.marks.clear();
    this.focus = { x: (bridge[0] + bridge[1]) / 2, y: 160 };
    sessionStore.setState({ phase: 'cutscene' });
    await this.tell(fallLines.bridge);
    sessionStore.setState({ phase: 'cutscene' });
    this.hero.setPosition(bridge[0] - 14, MIDDLE);
    this.vesper.settleAt({ x: bridge[0] - 44, y: MIDDLE + 4 });
    void this.leap({ x: bridge[1] + 26, y: MIDDLE });
    await this.wait(420);
    this.vesper.run('right');
    this.tweens.add({
      targets: this.vesper,
      x: bridge[1] - 34,
      duration: 700,
      onUpdate: () => this.vesper.settleShadow(),
    });
    await this.wait(720);
    sessionStore.setState({ phase: 'cutscene' });
    this.isTurning = true;
    // A ponte cede com ela em cima.
    playSound('shatter');
    playSound('stomp');
    this.cameras.main.shake(700, 0.016);
    const hole = this.add.graphics().setDepth(1).fillStyle(VOID, 1);
    hole.fillRect(bridge[0] + 6, 170, bridge[1] - bridge[0] - 8, 62);
    for (let i = 0; i < 9; i++) {
      const plank = this.add
        .rectangle(bridge[0] + 14 + i * 14, MIDDLE + 2, 8, 34, i % 2 ? 0x664a56 : 0x8c6a70)
        .setDepth(MIDDLE - 20);
      this.tweens.add({
        targets: plank,
        y: 330,
        angle: (i - 4) * 40,
        alpha: 0,
        duration: 800 + i * 40,
        ease: 'Quad.easeIn',
      });
    }
    this.hero.face('left');
    this.tweens.add({
      targets: this.vesper,
      y: this.vesper.y + 34,
      duration: 380,
      ease: 'Quad.easeIn',
    });
    await this.wait(330);
    setSceneSong(undefined);
    this.cameras.main.fadeOut(140, 8, 6, 13);
    await this.wait(260);
    await this.holdHand();
    await this.afterFall();
  }

  /** A tela mostra só uma tecla: segurar. */
  private async holdHand(): Promise<void> {
    const depth = this.front * 3;
    const pin = <T extends Phaser.GameObjects.Image>(image: T) =>
      image.setScrollFactor(0).setDepth(depth);
    pin(this.add.image(0, 0, umbravelArt('hold-back')).setOrigin(0));
    this.rise = this.add
      .graphics()
      .setScrollFactor(0)
      .setDepth(depth + 1);
    this.falling = pin(this.add.sprite(0, 0, umbravelArt('hold-vesper'), 0))
      .setOrigin(0)
      .setDepth(depth + 2);
    this.arm = pin(this.add.image(0, 0, umbravelArt('hold-arm')))
      .setOrigin(0)
      .setDepth(depth + 3);
    this.keys = new HeldKeys(window);
    this.grip = 0;
    this.placeHands(0);
    holdStore.setState({ isActive: true, isHeld: false, strength: 1 });
    cutsceneStore.setState({ active: true, canSkip: false, subtitle: null });
    this.cameras.main.fadeIn(500, 8, 6, 13);
    await new Promise<void>((resolve) => {
      this.onLetGo = resolve;
    });
  }

  private placeHands(shake: number): void {
    const now = this.time.now;
    const sway = Math.sin(now / 900) * 2;
    const jitter = shake * (Math.random() - 0.5) * 3;
    const sink = (this.grip ?? 0) * 7;
    this.arm.setPosition(Math.round(jitter), Math.round(-14 + sink * 0.5));
    this.falling.setPosition(Math.round(84 + sway + jitter), Math.round(76 + sink));
  }

  /** Roda durante a cena, quando o jogador só tem uma tecla. */
  protected override settle(deltaMs: number): void {
    if (this.grip === undefined || !this.onLetGo) return;
    const isHeld = this.keys?.has(...codesFor('act')) ?? false;
    const step = Math.min(deltaMs, 50) / FALL.holdMs;
    // Quem solta não derruba ninguém: o tempo só não anda, e a mão treme.
    if (isHeld) this.grip = Math.min(1, this.grip + step);
    holdStore.setState({ isHeld, strength: 1 - this.grip * 0.97 });
    this.placeHands(isHeld ? this.grip * 0.7 : 2);
    this.falling.setFrame(this.grip < 0.36 ? 0 : this.grip < 0.46 ? 1 : 2);
    this.drawRise();
    const line = fallLines.held.findLastIndex(({ at }) => (this.grip ?? 0) >= at);
    if (line !== this.shown) {
      this.shown = line;
      const said = fallLines.held[line];
      if (said) {
        const name = said.speaker === HERO ? (playerStore.getState().name ?? HERO) : said.speaker;
        cutsceneStore.setState({
          subtitle: name ? { text: `${name}: ${said.text}`, voice: name } : { text: said.text },
        });
        if (line === fallLines.held.length - 1) {
          playSound('rail');
          this.cameras.main.shake(400, 0.008);
        }
      }
    }
    if (this.grip < 1) return;
    const done = this.onLetGo;
    this.onLetGo = undefined;
    done();
  }

  /** O escuro que sobe, com as luzes de quem ele levou. */
  private drawRise(): void {
    const top = GAME_HEIGHT - 18 - (this.grip ?? 0) * 78;
    const now = this.time.now;
    this.rise
      .clear()
      .fillStyle(VOID, 1)
      .fillRect(0, top + 8, GAME_WIDTH, GAME_HEIGHT);
    for (let x = 0; x < GAME_WIDTH; x += 20) {
      const tall = 16 + Math.sin(now / 320 + x) * 9 + ((x * 3) % 14);
      this.rise.fillTriangle(x - 8, top + 10, x + 10, top - tall, x + 28, top + 10);
    }
    for (let i = 0; i < 14; i++)
      this.rise
        .fillStyle(LIGHTS[i % LIGHTS.length] ?? 0xffffff, 0.5 + Math.sin(now / 260 + i) * 0.3)
        .fillRect(((i * 73) % 460) + 10, top + 24 + ((i * 29) % 60), 3, 3);
  }

  /** É ela quem abre os dedos. A tecla continua na tela. */
  private async afterFall(): Promise<void> {
    this.falling.setFrame(3);
    playSound('shimmer');
    cutsceneStore.setState({ subtitle: { text: fallLines.lets } });
    this.tweens.add({ targets: this.arm, y: this.arm.y - 26, duration: 700, ease: 'Quad.easeOut' });
    this.tweens.add({
      targets: this.falling,
      y: GAME_HEIGHT + 40,
      x: this.falling.x - 8,
      duration: 2600,
      delay: 500,
      ease: 'Quad.easeIn',
    });
    await this.wait(3200);
    cutsceneStore.setState({ subtitle: null });
    // Cinco segundos com a tecla na tela, e ninguém para segurar.
    const watch = this.time.addEvent({
      delay: 60,
      loop: true,
      callback: () =>
        holdStore.setState({ isHeld: this.keys?.has(...codesFor('act')) ?? false, strength: 0 }),
    });
    await this.wait(FALL.afterMs);
    watch.remove();
    holdStore.setState({ isActive: false });
    this.cameras.main.fadeOut(1600, 8, 6, 13);
    await this.wait(2600);
    cutsceneStore.setState({ active: false, subtitle: null });
    heroVitals.restore();
    progressStore.setState({ umbravel: 'camp' });
    this.scene.start('Umbravel', { arrival: 'returned' });
  }
}
