import type * as Phaser from 'phaser';
import { forgeLines, mineObjects, vesperLines } from '@/content/dialogues/mine';
import { FORGE_BOSS } from '@/content/forge';
import { FORGE, FORGE_PROPS, FORGE_VENTS } from '@/content/maps/mine';
import { mineDorna, vesper } from '@/content/npcs/mine';
import { keepOutside, type Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { isForgeAsleep, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { Villager } from '../entities/Villager';
import { EMBER_LIGHT, FIRE_COLORS, loadMineImages, MINE_LIGHTS, mineArt } from '../mine/art';
import { Fires } from '../mine/Fires';
import { Forja } from '../mine/Forja';
import { Heartbeat } from '../mine/Heartbeat';
import { AdventureScene, type Arrival } from './AdventureScene';
import { keepInArena, resolveForgeCollision } from './mineLayout';

const POST: Point = { x: FORGE.arena.x, y: FORGE.arena.y - 18 };
/** Onde a máquina fica depois de desligada. */
const REST: Point = { x: 250, y: 306 };
/** De onde o herói assiste ao fim. */
const WITNESS: Point = { x: 356, y: 352 };
const CORE: Point = { x: FORGE.heart.x, y: FORGE.heart.y - 66 };
const VESPER_LIGHT = 0x9fb4ff;

/** O fundo da mina: a luta contra a Forja Viva, diante do coração. */
export class ForgeScene extends AdventureScene {
  protected readonly area = FORGE;
  protected override readonly respawn = 'Forge';
  private fires!: Fires;
  private heart!: Heartbeat;
  private glow!: Phaser.GameObjects.Image;
  private body!: Phaser.GameObjects.Image;
  private piece: Phaser.GameObjects.Image | undefined;
  private forja: Forja | undefined;
  private dorna: Villager | undefined;
  private isFighting = false;

  constructor() {
    super('Forge');
  }

  override preload(): void {
    super.preload();
    loadMineImages(this, [
      'chamber',
      'chamber-veins',
      'vent',
      'piece',
      ...FORGE_PROPS.map(({ kind }) => kind),
    ]);
    this.load.spritesheet(mineArt('forja'), 'assets/mine/forja.png', {
      frameWidth: 152,
      frameHeight: 136,
    });
    for (const npc of [mineDorna, vesper]) Villager.preload(this, npc);
  }

  protected spawnPoint(_arrival: Arrival): Point {
    return FORGE.spawn;
  }

  protected resolveCollision(point: Point): Point {
    if (this.isFighting && this.forja) {
      const { x, y } = this.forja.feet;
      return keepInArena(keepOutside(point, { x, y: y - 4, rx: 40, ry: 15 }));
    }
    const at = this.forja ? keepOutside(point, { ...this.forja.feet, rx: 46, ry: 16 }) : point;
    return resolveForgeCollision(at);
  }

  protected blocksShot(point: Point): boolean {
    const { x, y } = resolveForgeCollision(point);
    return Math.hypot(x - point.x, y - point.y) > 26;
  }

  protected targets(): readonly Target[] {
    return this.isFighting && this.forja ? [this.forja] : [];
  }

  protected buildWorld(): void {
    this.forja = undefined;
    this.dorna = undefined;
    this.piece = undefined;
    this.isFighting = false;
    const clearBoss = () => bossStore.setState({ name: null, intro: null });
    clearBoss();
    this.events.once('shutdown', clearBoss);
    this.add.image(0, 0, mineArt('chamber')).setOrigin(0);
    const veins = this.add.image(0, 0, mineArt('chamber-veins')).setOrigin(0);
    this.fires = new Fires(this, this.controller);
    this.heart = new Heartbeat(this, veins, FORGE_VENTS, this.fires, false);
    for (const { kind, x, y } of FORGE_PROPS) {
      const image = this.add.image(x, y, mineArt(kind)).setOrigin(0.5, 1).setDepth(y);
      if (kind === 'heart') this.body = image;
      const light = MINE_LIGHTS[kind];
      if (light)
        addGlow(this, x, y - light.up, {
          radius: light.radius,
          alpha: 0.42,
          depth: y + 1,
          color: EMBER_LIGHT,
        });
    }
    this.glow = addGlow(this, CORE.x, CORE.y, {
      radius: 150,
      alpha: 0.4,
      depth: FORGE.heart.y + 1,
      color: EMBER_LIGHT,
    });
    if (isForgeAsleep()) this.buildAftermath();
    else {
      this.piece = this.add.image(CORE.x, CORE.y, mineArt('piece')).setDepth(FORGE.heart.y + 2);
      this.forja = this.createForja(POST);
    }
    this.createAir();
  }

  protected tick(deltaMs: number): void {
    this.heart.update(deltaMs);
    this.fires.update(deltaMs);
    this.breathe();
    if (this.isFighting) {
      this.forja?.update(deltaMs);
      this.watchFight();
      return;
    }
    if (this.hero.y > FORGE.exitY) this.leaveTo('Mine', 'returned');
    if (!isForgeAsleep() && this.hero.y < FORGE.startY) void this.begin();
  }

  protected override settle(deltaMs: number): void {
    this.heart?.settle(deltaMs);
    this.breathe();
    if (!isForgeAsleep()) this.forja?.settle(deltaMs);
  }

  /** O peito de pedra sobe e desce junto com a batida. */
  private breathe(): void {
    if (!this.glow) return;
    const { pulse } = this.heart;
    this.glow.setAlpha(0.3 + pulse * 0.6).setScale(0.9 + pulse * 0.25);
    this.body.setScale(1 + pulse * 0.012, 1 + pulse * 0.02);
  }

  private createForja(at: Point): Forja {
    return new Forja(
      {
        scene: this,
        hero: this.controller,
        shots: this.shots,
        fires: this.fires,
        wound: (damage) => {
          const health = Math.max(0, bossStore.getState().health - damage);
          bossStore.setState({ health });
          return health <= 0;
        },
        onEnd: () => void this.win(),
      },
      at,
    );
  }

  private watchFight(): void {
    const { arena } = FORGE;
    this.focus = {
      x: arena.x + (this.hero.x - arena.x) * 0.6,
      y: arena.y - 26 + (this.hero.y - arena.y) * 0.5,
    };
    const { health, maxHealth } = bossStore.getState();
    if (!this.forja || this.forja.isFurious || health > maxHealth * FORGE_BOSS.furyAt) return;
    this.forja.isFurious = true;
    this.heart.isAngry = true;
    this.heart.pace = 1.15;
    this.cameras.main.shake(700, 0.007);
    this.cameras.main.flash(300, 255, 150, 60);
    playSound('heart');
    showNotice('O coração acordou!', 'Saia de cima dos respiros quando eles brilharem.');
  }

  private async begin(): Promise<void> {
    if (!this.forja) return;
    const firstTime = progressStore.getState().mine !== 'met';
    this.isFighting = true;
    sessionStore.setState({ phase: 'cutscene' });
    this.hero.face('up');
    this.tweens.add({ targets: this.hero, y: FORGE.arena.y + 92, duration: 500 });
    await this.wait(600);
    if (firstTime) {
      this.dorna = await this.bringDorna();
      await this.speak(mineDorna.name, forgeLines.arrive);
    }
    this.focus = { x: POST.x, y: POST.y - 50 };
    await this.wait(700);
    this.cameras.main.shake(500, 0.006);
    playSound('drill');
    await this.speak(FORGE_BOSS.name, firstTime ? forgeLines.machine : forgeLines.again);
    if (firstTime) {
      bossStore.setState({ intro: { name: FORGE_BOSS.name, title: FORGE_BOSS.title } });
      this.cameras.main.shake(900, 0.004);
      this.dorna?.leave();
      this.dorna = undefined;
      await this.wait(2600);
    }
    const { name, health } = FORGE_BOSS;
    bossStore.setState({ intro: null, name, health, maxHealth: health });
    progressStore.setState({ mine: 'met' });
    sessionStore.setState({ phase: 'playing' });
  }

  /** Dorna entra correndo pelo corredor e para ao lado do herói. */
  private async bringDorna(): Promise<Villager> {
    const to = { x: this.hero.x + 34, y: this.hero.y + 10 };
    const dorna = new Villager(this, { ...mineDorna, x: to.x, y: FORGE.exitY });
    dorna.face('up');
    await this.slide(dorna, to, 1100);
    return dorna;
  }

  private slide(who: Villager, { x, y }: Point, ms: number): Promise<void> {
    return new Promise((resolve) => {
      this.tweens.add({
        targets: who,
        x,
        y,
        duration: ms,
        onUpdate: () => who.settleShadow(),
        onComplete: () => resolve(),
      });
    });
  }

  private async speak(name: string, texts: readonly string[]): Promise<void> {
    await this.talk(name, texts);
    sessionStore.setState({ phase: 'cutscene' });
  }

  /** Ela não cai: cansa, e só para quando quem a ligou manda parar. */
  private async win(): Promise<void> {
    const { forja } = this;
    if (!forja) return;
    sessionStore.setState({ phase: 'cutscene' });
    this.shots.clear();
    this.fires.clear();
    this.heart.isAngry = false;
    this.heart.pace = 1;
    this.cameras.main.flash(400, 255, 220, 170);
    this.cameras.main.shake(500, 0.009);
    bossStore.setState({ name: null });
    forja.tire();
    this.focus = { x: REST.x + 40, y: REST.y - 26 };
    await this.wait(900);
    this.tweens.add({ targets: this.hero, ...WITNESS, duration: 1300 });
    await forja.retreat(REST, 1500);
    this.hero.face('left');
    await this.speak(FORGE_BOSS.name, forgeLines.tired);
    const dorna = new Villager(this, { ...mineDorna, x: FORGE.arena.x, y: FORGE.exitY });
    this.dorna = dorna;
    dorna.face('up');
    await this.slide(dorna, { x: REST.x + 30, y: REST.y + 26 }, 1900);
    dorna.lookAt(REST);
    await this.wait(700);
    await this.speak(mineDorna.name, forgeLines.goodnight);
    await this.wait(500);
    await this.speak(FORGE_BOSS.name, forgeLines.off);
    forja.sleep();
    playSound('sink');
    await this.wait(1600);
    this.isFighting = false;
    await this.showPiece(dorna);
  }

  /** O pedaço sai do coração, e outra pessoa chega antes. */
  private async showPiece(dorna: Villager): Promise<void> {
    this.focus = { x: CORE.x, y: CORE.y + 30 };
    this.hero.face('up');
    dorna.face('up');
    await this.wait(1000);
    await this.speak(mineDorna.name, forgeLines.heart);
    const { piece } = this;
    const drop = { x: FORGE.heart.x, y: FORGE.heart.y + 34 };
    playSound('shimmer');
    addPulse(this, CORE.x, CORE.y, { radius: 120, depth: this.front });
    await new Promise<void>((resolve) => {
      this.tweens.add({
        targets: piece,
        x: drop.x,
        y: drop.y - 22,
        duration: 1300,
        ease: 'Sine.easeInOut',
        onComplete: () => resolve(),
      });
    });
    piece?.setDepth(this.front);
    await this.wait(500);

    // Vésper cai do alto, entre o herói e a luz.
    this.cameras.main.flash(220, 200, 214, 255);
    playSound('wind');
    const rival = new Villager(this, { ...vesper, x: drop.x, y: drop.y });
    playSparks(
      this,
      { x: drop.x, y: drop.y - 10 },
      [0xffffff, VESPER_LIGHT, 0x6ef3e0],
      34,
      this.front,
    );
    addPulse(this, drop.x, drop.y - 14, { radius: 90, depth: this.front, color: VESPER_LIGHT });
    rival.face('up');
    await this.wait(700);
    this.tweens.add({ targets: piece, scale: 0, y: drop.y - 14, duration: 420 });
    playSound('shimmer');
    await this.wait(700);
    await this.speak('???', vesperLines.steal);
    rival.face('down');
    await this.wait(500);
    await this.speak(vesper.name, vesperLines.name);
    rival.face('up');
    await this.wait(500);
    this.cameras.main.flash(260, 200, 214, 255);
    playSound('wind');
    playSparks(this, { x: drop.x, y: drop.y - 10 }, [0xffffff, VESPER_LIGHT], 40, this.front);
    rival.leave();
    piece?.destroy();
    this.piece = undefined;
    await this.wait(1100);
    this.focus = undefined;
    dorna.lookAt(this.hero);
    await this.speak(mineDorna.name, vesperLines.after);
    progressStore.setState({ mine: 'defeated' });
    this.offerRide(dorna);
    sessionStore.setState({ phase: 'playing' });
    this.reward(FORGE_BOSS.xp);
    showNotice('A Forja Viva descansou', 'Vésper levou o pedaço da Estrela.');
  }

  /** Voltando depois, a máquina dorme num canto e Dorna oferece a subida. */
  private buildAftermath(): void {
    this.forja = this.createForja(REST);
    this.forja.sleep();
    const dorna = new Villager(this, { ...mineDorna, x: 330, y: 330 });
    this.dorna = dorna;
    this.offerRide(dorna);
  }

  private offerRide(dorna: Villager): void {
    this.interactions = [
      {
        x: dorna.x,
        y: dorna.y,
        label: mineObjects.up,
        run: async () => {
          dorna.lookAt(this.hero);
          await this.talk(mineDorna.name, vesperLines.wait);
          this.leaveTo('Ambarra', 'returned');
        },
      },
    ];
  }

  private createAir(): void {
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: 120, max: FORGE.width - 120 },
        y: { min: 180, max: FORGE.height },
        speedY: { min: -30, max: -8 },
        speedX: { min: -6, max: 6 },
        lifespan: { min: 2000, max: 4200 },
        alpha: { values: [0, 0.9, 0.3, 0.8, 0] },
        scale: { min: 1, max: 2 },
        tint: FIRE_COLORS,
        blendMode: 'ADD',
        frequency: 60,
        advance: 4200,
      })
      .setDepth(this.front);
  }
}
