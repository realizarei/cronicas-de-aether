import type * as Phaser from 'phaser';
import { dragonLines } from '@/content/dialogues/chapterSeven';
import { SKYFALL } from '@/content/maps/altoraio';
import { TEMPEST } from '@/content/tempest';
import { keepInside, type Point } from '@/core/movement/ellipse';
import { prepareSong, setHeat } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { skyArt } from '../sky/art';
import { COIL_FRAME, DRAGON_FRAME, Dragon } from '../sky/Dragon';
import { Lightning } from '../sky/Lightning';
import { Wreckage } from '../sky/Wreckage';
import { AdventureScene } from './AdventureScene';

const VILLAGE: Point = { x: 586, y: 214 };
const THROAT: Point = { x: 118, y: 196 };
const NEAR = 62;
const GUST = { every: 1500, push: 150 };
type Stage = 'before' | 'fight' | 'choice' | 'throat' | 'hold' | 'over';

/** A luta contra o Tempestade, do começo ao fim em queda livre. */
export class SkyfallScene extends AdventureScene {
  protected readonly area = SKYFALL;
  protected override readonly respawn = 'Altoraio';
  private dragon!: Dragon;
  private wreckage!: Wreckage;
  private lightning!: Lightning;
  private marks!: Phaser.GameObjects.Graphics;
  private far!: Phaser.GameObjects.TileSprite;
  private near2!: Phaser.GameObjects.TileSprite;
  private stage: Stage = 'before';
  private isLinked = false;
  private isTurning = false;
  private wasInAir = false;
  private hintIn = 0;
  private village: Phaser.GameObjects.Image | undefined;
  private shard: Phaser.GameObjects.Image | undefined;
  private held = 0;
  private gustIn = 0;
  private gust = 0;
  /** O jogador foi atrás do pedaço antes da vila. */
  private tookShard = false;
  private time0 = 0;

  constructor() {
    super('Skyfall');
  }

  override preload(): void {
    super.preload();
    for (const name of ['rush-far', 'rush-near', 'tail', 'firm', 'rock', 'rock-big', 'shard'])
      this.load.image(skyArt(name), `assets/sky/${name}.png`);
    this.load.image(skyArt('beira-chunk'), 'assets/sky/beira-chunk.png');
    this.load.spritesheet(skyArt('dragon'), 'assets/sky/dragon.png', DRAGON_FRAME);
    this.load.spritesheet(skyArt('coil'), 'assets/sky/coil.png', COIL_FRAME);
  }

  protected spawnPoint(): Point {
    return SKYFALL.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return keepInside(point, SKYFALL.floor);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected override get hasGround(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return this.stage === 'fight' ? [this.dragon] : [];
  }

  protected buildWorld(): void {
    this.stage = 'before';
    this.isLinked = false;
    this.isTurning = false;
    this.wasInAir = false;
    this.village = undefined;
    this.shard = undefined;
    this.held = 0;
    this.gust = 0;
    this.gustIn = GUST.every;
    this.tookShard = false;
    const clear = () => bossStore.setState({ name: null, intro: null });
    clear();
    this.events.once('shutdown', clear);
    const { width, height } = SKYFALL;
    this.far = this.add
      .tileSprite(0, 0, width, height, skyArt('rush-far'))
      .setOrigin(0)
      .setDepth(0);
    this.near2 = this.add
      .tileSprite(0, 0, width, height, skyArt('rush-near'))
      .setOrigin(0)
      .setDepth(1)
      .setAlpha(0.55);
    this.marks = this.add.graphics().setDepth(2);
    this.wreckage = new Wreckage(this);
    this.dragon = new Dragon(
      {
        scene: this,
        hero: this.controller,
        marks: this.marks,
        wound: (damage) => this.wound(damage),
        rocks: (count) => this.wreckage.shower(count, this.hero.x),
        columns: (xs) => this.lightning.strike(xs),
      },
      { x: -120, y: 60 },
    );
    this.lightning = new Lightning(this, this.marks, this.controller, this.dragon);
    this.interactions = [];
    prepareSong('tempest');
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: 0, max: 480 },
        y: 290,
        speedY: { min: -900, max: -520 },
        lifespan: 640,
        alpha: { min: 0.2, max: 0.7 },
        scaleX: 1,
        scaleY: { min: 10, max: 34 },
        tint: [0xffffff, 0xc0c0e2, 0x9fe8ff],
        frequency: 26,
      })
      .setScrollFactor(0)
      .setDepth(height * 2 - 1);
  }

  protected tick(deltaMs: number): void {
    this.fallOn(deltaMs);
    if (this.stage === 'before') {
      void this.begin();
      return;
    }
    if (this.isTurning) return;
    this.marks.clear();
    if (this.stage === 'fight') this.fight(deltaMs);
    else this.rescue(deltaMs);
  }

  protected override settle(deltaMs: number): void {
    if (!this.dragon) return;
    this.fallOn(deltaMs);
    if (this.isTurning) this.dragon.update(deltaMs, 1);
  }

  /** O céu passa correndo, e o corpo balança com o vento. */
  private fallOn(deltaMs: number): void {
    this.time0 += deltaMs;
    this.far.tilePositionY += deltaMs * 0.22;
    this.near2.tilePositionY += deltaMs * 0.62;
    this.near2.tilePositionX += deltaMs * 0.02;
    if (!this.isVaulting) this.hero.setAngle(Math.sin(this.time0 / 260) * 7);
  }

  private fight(deltaMs: number): void {
    const { hero, dragon, controller, wreckage } = this;
    dragon.update(deltaMs, this.isLinked ? 1.14 : 1);
    wreckage.update(deltaMs, controller);
    this.lightning.update(deltaMs);
    const footing = wreckage.footing(hero);
    this.hintIn -= deltaMs;
    if (footing && this.hintIn <= 0 && !dragon.isOpen) {
      this.hintIn = 900;
      floatText(this, { x: footing.x, y: footing.y - 40 }, 'Pule!', '#b8ffb0', true);
    }
    // Pular em cima de um destroço vira um salto até a cabeça do dragão.
    const isInAir = controller.isInAir;
    if (isInAir && !this.wasInAir && footing && !this.isVaulting) this.leapOn(footing);
    this.wasInAir = isInAir;
    this.focus = {
      x: hero.x + (dragon.at.x - hero.x) * 0.3,
      y: hero.y - 14 + (dragon.at.y - hero.y) * 0.3,
    };
    const { health, maxHealth } = bossStore.getState();
    if (!this.isLinked && health <= maxHealth * TEMPEST.boltAt) void this.linkIslands();
    else if (this.isLinked && health <= maxHealth * TEMPEST.fallAt) void this.dropVillage();
  }

  private leapOn(footing: Point): void {
    const { dragon, hero } = this;
    playSparks(this, footing, [0x98d0a0, 0xece4e0], 20, hero.y);
    playSound('roll');
    this.vault({ x: dragon.at.x, y: dragon.at.y - 14 }, () => {
      if (this.stage === 'fight') dragon.stun(TEMPEST.leap, 'Em cheio!');
      const away = this.resolveCollision({ x: hero.x + (hero.x < 360 ? 70 : -70), y: hero.y + 54 });
      this.tweens.add({ targets: hero, ...away, duration: 220, ease: 'Quad.easeOut' });
    });
  }

  private wound(damage: number): void {
    const { health, maxHealth } = bossStore.getState();
    const floor = maxHealth * (this.isLinked ? TEMPEST.fallAt : TEMPEST.boltAt);
    bossStore.setState({ health: Math.max(floor, health - damage) });
  }

  private async begin(): Promise<void> {
    this.stage = 'fight';
    this.isTurning = true;
    const isFirst = !sessionSeen.has(this.scene.key);
    sessionSeen.add(this.scene.key);
    sessionStore.setState({ phase: 'cutscene' });
    this.hero.face('down');
    this.focus = { x: 360, y: 190 };
    playSound('fall');
    if (isFirst) await this.tell(dragonLines.enters);
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(900);
    playSound('gate');
    this.cameras.main.shake(900, 0.009);
    this.cameras.main.flash(140, 232, 251, 255);
    const { name, title, health } = TEMPEST;
    if (isFirst) {
      bossStore.setState({ intro: { name, title } });
      await this.wait(2500);
      bossStore.setState({ intro: null });
    }
    bossStore.setState({ name, health, maxHealth: health });
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
    showNotice('Use os destroços!', 'Chegue num pedaço com capim e pule para cair em cima dele.');
  }

  private async linkIslands(): Promise<void> {
    this.isTurning = true;
    this.shots.clear();
    this.marks.clear();
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = { x: 360, y: 210 };
    this.cameras.main.shake(1200, 0.01);
    playSound('gate');
    this.lightning.link();
    setHeat(1);
    await this.wait(1500);
    this.cameras.main.flash(200, 232, 251, 255);
    playSound('critical');
    this.isLinked = true;
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
    this.bark(dragonLines.bolts);
    showNotice('Vire para o dragão!', 'O raio atravessa você e vai para onde o seu corpo aponta.');
  }

  /** De um lado, o pedaço da Estrela. Do outro, gente. */
  private async dropVillage(): Promise<void> {
    this.isTurning = true;
    this.shots.clear();
    this.marks.clear();
    this.lightning.calm();
    this.wreckage.clear();
    bossStore.setState({ name: null });
    sessionStore.setState({ phase: 'cutscene' });
    this.dragon.hold(THROAT);
    this.village = this.add.image(VILLAGE.x, -140, skyArt('beira-chunk')).setDepth(6).setAngle(-9);
    this.shard = this.add.image(THROAT.x + 34, THROAT.y + 8, skyArt('shard')).setAlpha(0);
    this.cameras.main.shake(1500, 0.012);
    playSound('gate');
    this.focus = { x: 480, y: 180 };
    this.tweens.add({
      targets: this.village,
      y: VILLAGE.y - 70,
      duration: 1500,
      ease: 'Quad.easeOut',
    });
    await this.wait(1500);
    await this.tell(dragonLines.falls.slice(0, 1));
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = { x: 240, y: 190 };
    this.shard.setAlpha(1).setDepth(this.front);
    addGlow(this, this.shard.x, this.shard.y, { radius: 46, alpha: 0.8, depth: this.front - 1 });
    playSound('shimmer');
    await this.wait(1100);
    await this.tell(dragonLines.falls.slice(1));
    this.hero.setPosition(360, 220);
    this.focus = undefined;
    this.stage = 'choice';
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private rescue(deltaMs: number): void {
    const { hero, village, dragon, marks } = this;
    dragon.update(deltaMs, 1);
    if (!village) return;
    village.setAngle(Math.sin(this.time0 / 300) * 7);
    const ring = (at: Point, color: number, share: number) =>
      marks
        .lineStyle(3, color, 0.9)
        .strokeEllipse(at.x, at.y, NEAR * 2, NEAR * 1.3)
        .fillStyle(color, 0.22)
        .fillEllipse(at.x, at.y, NEAR * 2 * share, NEAR * 1.3 * share);
    const under = { x: VILLAGE.x - 14, y: VILLAGE.y + 40 };
    const mouth = { x: THROAT.x + 44, y: THROAT.y + 26 };
    const isAt = (at: Point) => Math.hypot(hero.x - at.x, (hero.y - at.y) * 1.4) < NEAR;
    if (this.stage === 'choice') {
      ring(under, 0xffc070, 0.4);
      ring(mouth, 0x6ef3e0, 0.4);
      if (isAt(under)) this.startHold();
      else if (isAt(mouth)) {
        this.tookShard = true;
        this.stage = 'throat';
        playSound('warn');
      }
      return;
    }
    if (this.stage === 'throat') {
      if (isAt(mouth)) this.held += deltaMs;
      ring(mouth, 0x6ef3e0, this.held / TEMPEST.throatMs);
      // Enquanto isso, a vila continua caindo.
      village.y += deltaMs * 0.014;
      if (this.held < TEMPEST.throatMs) return;
      this.shard?.destroy();
      playSound('shimmer');
      addPulse(this, hero.x, hero.y - 14, { radius: 90, depth: this.front });
      this.stage = 'choice';
      this.held = 0;
      this.startRun(under);
      return;
    }
    if (this.stage !== 'hold') return;
    this.blow(deltaMs);
    if (isAt(under)) this.held += deltaMs;
    else this.held = Math.max(0, this.held - deltaMs * 0.5);
    ring(under, 0xffc070, Math.min(1, this.held / TEMPEST.holdMs));
    bossStore.setState({ health: Math.min(TEMPEST.holdMs, this.held) });
    hero.face('up');
    if (this.held >= TEMPEST.holdMs) void this.finish();
  }

  /** Com o pedaço na mão, só falta a vila. */
  private startRun(under: Point): void {
    this.shard = undefined;
    showNotice('Beira!', 'Corra até a vila, antes que ela suma.');
    addPulse(this, under.x, under.y, { radius: 80, depth: this.front, color: 0xffc070 });
    this.stage = 'choice';
  }

  private startHold(): void {
    this.stage = 'hold';
    this.held = 0;
    playSound('stomp');
    this.cameras.main.shake(300, 0.01);
    bossStore.setState({ name: 'Segure Beira', health: 0, maxHealth: TEMPEST.holdMs });
    showNotice('Segure a vila!', 'O vento empurra. Fique embaixo dela.');
  }

  /** Rajadas de lado, sempre avisadas pelo som. */
  private blow(deltaMs: number): void {
    this.gustIn -= deltaMs;
    if (this.gustIn <= 0) {
      this.gustIn = GUST.every;
      this.gust = Math.random() < 0.5 ? -GUST.push : GUST.push;
      playSound('roll');
    }
    this.hero.x += (this.gust * deltaMs) / 1000;
    this.gust *= Math.max(0, 1 - deltaMs / 620);
  }

  private async finish(): Promise<void> {
    if (this.stage === 'over') return;
    this.stage = 'over';
    this.isTurning = true;
    this.marks.clear();
    bossStore.setState({ name: null });
    sessionStore.setState({ phase: 'cutscene' });
    this.hero.setAngle(0).face('up');
    this.focus = { x: VILLAGE.x - 60, y: VILLAGE.y };
    this.cameras.main.flash(300, 255, 240, 200);
    playSound('shimmer');
    await this.wait(900);
    if (this.tookShard) await this.tell(dragonLines.late);
    else {
      this.dragon.visit({ x: this.hero.x - 96, y: this.hero.y - 6 });
      for (let i = 0; i < 60 && !this.dragon.hasArrived; i++) {
        this.shard?.setPosition(this.dragon.at.x + 40, this.dragon.at.y + 10);
        await this.wait(50);
      }
      await this.wait(700);
      this.hero.face('left');
      this.shard?.destroy();
      addPulse(this, this.hero.x, this.hero.y - 14, { radius: 100, depth: this.front });
      playSound('shimmer');
      await this.tell(dragonLines.curious);
    }
    sessionStore.setState({ phase: 'cutscene' });
    this.reward(TEMPEST.xp);
    progressStore.setState({
      altoraio: 'defeated',
      beira: this.tookShard ? 'broken' : 'whole',
    });
    this.cameras.main.fadeOut(1100, 255, 244, 224);
    await this.wait(1300);
    this.scene.start('Beira', { arrival: 'walked' });
  }
}

/** A apresentação inteira só aparece uma vez por sessão. */
const sessionSeen = new Set<string>();
