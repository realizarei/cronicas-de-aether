import type * as Phaser from 'phaser';
import { puppeteerLines, rescueTalks } from '@/content/dialogues/roots';
import { AUDIENCE, THEATER, THEATER_PROPS } from '@/content/maps/theater';
import { guards } from '@/content/npcs/guards';
import { PUPPETEER } from '@/content/puppeteer';
import type { Point } from '@/core/movement/ellipse';
import { bossStore } from '@/shared/stores/bossStore';
import { heroStore } from '@/shared/stores/heroStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { markInRoots, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { BouncePad } from '../entities/BouncePad';
import { Villager } from '../entities/Villager';
import { FUNGUS_LIGHTS, loadRootImages, rootArt, SILK_COLORS } from '../roots/art';
import { Audience } from '../theater/Audience';
import { Finale } from '../theater/Finale';
import { Marionette } from '../theater/Marionette';
import { Master } from '../theater/Master';
import { type Show, type ShowAct, STAGE } from '../theater/show';
import { AdventureScene, type Arrival } from './AdventureScene';
import { keepOnStage, resolveTheaterCollision } from './theaterLayout';

const LIFT = 'raizalta-pad-giant';
/** Onde ele fica enquanto a marionete luta: atrás do palco, no alto. */
const BALCONY: Point = { x: STAGE.x, y: STAGE.y - 92 };
/** O quanto ele passeia de um lado para o outro, para não sumir atrás da marionete. */
const STROLL = 104;
const CENTER: Point = { x: STAGE.x, y: STAGE.y - 14 };
const WARM = 0xffd9a0;
const DARA = guards.find(({ id }) => id === 'dara');

const isBeaten = () => progressStore.getState().puppeteer === 'defeated';

/** O Grande Teatro das Raízes: a luta em dois atos contra o Titereiro. */
export class TheaterScene extends AdventureScene {
  protected readonly area = THEATER;
  protected override readonly respawn = 'Theater';
  private act: ShowAct | undefined;
  private master: Master | undefined;
  private show!: Show;
  private audience!: Audience;
  private curtains: Phaser.GameObjects.Image[] = [];
  private lift: BouncePad | undefined;
  private onStage = false;
  private lastHealth = 0;
  private stroll = 0;

  constructor() {
    super('Theater');
  }

  override preload(): void {
    super.preload();
    loadRootImages(this, [
      'theater',
      'curtain',
      'valance',
      'giant-head',
      'giant-head-open',
      'giant-body',
      'giant-body-empty',
      'giant-hand',
      'giant-fist',
      'giant-bead',
      ...THEATER_PROPS.map(({ kind }) => kind),
      ...AUDIENCE.flatMap(({ kind }) => [kind, `${kind}-face`]),
    ]);
    this.load.spritesheet(rootArt('titereiro'), 'assets/roots/titereiro.png', {
      frameWidth: 96,
      frameHeight: 112,
    });
    this.load.image(LIFT, 'assets/raizalta/pad-giant.png');
    if (DARA) Villager.preload(this, DARA);
  }

  protected spawnPoint(_arrival: Arrival): Point {
    return THEATER.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return this.onStage ? keepOnStage(point) : resolveTheaterCollision(point);
  }

  protected blocksShot(point: Point): boolean {
    const inside = keepOnStage(point);
    return Math.hypot(inside.x - point.x, inside.y - point.y) > 26;
  }

  protected targets(): readonly Target[] {
    return this.act?.targets() ?? [];
  }

  protected buildWorld(): void {
    this.act = undefined;
    this.master = undefined;
    this.lift = undefined;
    this.onStage = false;
    this.stroll = 0;
    this.lastHealth = heroStore.getState().health;
    bossStore.setState({ name: null, intro: null });
    this.events.once('shutdown', () => bossStore.setState({ name: null, intro: null }));
    this.show = {
      scene: this,
      hero: this.hero,
      target: this.controller,
      shots: this.shots,
      wound: (damage, limit) => {
        const health = Math.max(limit, bossStore.getState().health - damage);
        bossStore.setState({ health });
        return health <= limit;
      },
    };
    this.add.image(0, 0, rootArt('theater')).setOrigin(0);
    this.audience = new Audience(this);
    this.buildStage();
    if (isBeaten()) {
      this.audience.slump();
      this.growLift();
    }
  }

  private buildStage(): void {
    const { x, y } = THEATER.curtain;
    this.curtains = [-1, 1].map((side) =>
      this.add
        .image(x, y, rootArt('curtain'))
        .setOrigin(side < 0 ? 1 : 0, 1)
        .setFlipX(side > 0)
        .setDepth(4),
    );
    this.add
      .image(x, y - 150, rootArt('valance'))
      .setOrigin(0.5, 0)
      .setDepth(6);
    if (isBeaten()) this.openCurtains(0);
    for (const { kind, x: left, y: bottom } of THEATER_PROPS) {
      this.add.image(left, bottom, rootArt(kind)).setOrigin(0.5, 1).setDepth(bottom);
      const light = FUNGUS_LIGHTS[kind];
      if (light)
        addGlow(this, left, bottom - light.up, {
          radius: light.radius,
          alpha: 0.5,
          depth: bottom + 1,
          color: light.color,
        });
    }
    addGlow(this, STAGE.x, STAGE.y, { radius: 200, alpha: 0.24, depth: 2, color: WARM });
    // Poeira parada na luz do refletor.
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: STAGE.x - 200, max: STAGE.x + 200 },
        y: { min: 90, max: 520 },
        speed: { min: 2, max: 9 },
        lifespan: { min: 2600, max: 5200 },
        alpha: { values: [0, 0.9, 0.2, 0.9, 0] },
        tint: [0xffe9b8, 0xffb8ea, 0xa6fff0],
        frequency: 70,
        advance: 5000,
      })
      .setDepth(this.front);
  }

  private openCurtains(ms: number): void {
    this.curtains.forEach((curtain, i) => {
      const target = { scaleX: 0.34, x: THEATER.curtain.x + (i ? 1 : -1) * 150 };
      if (ms)
        this.tweens.add({ targets: curtain, ...target, duration: ms, ease: 'Cubic.easeInOut' });
      else curtain.setScale(target.scaleX, 1).setX(target.x);
    });
  }

  protected tick(deltaMs: number): void {
    this.act?.update(deltaMs);
    if (this.act instanceof Marionette && this.master) {
      this.stroll += deltaMs;
      this.master.ground.x = BALCONY.x + Math.sin(this.stroll / 1400) * STROLL;
      this.master.place(deltaMs);
    }
    if (this.onStage) {
      this.watchFight();
      return;
    }
    if (this.lift?.steppedBy(this.hero)) {
      this.lift.squash();
      this.flyTo('Raizalta');
    }
    if (this.hero.y > THEATER.exitY) this.leaveTo('Roots', 'returned');
    if (!isBeaten() && this.hero.y < THEATER.startY) void this.begin();
  }

  protected override settle(deltaMs: number): void {
    if (!(this.act instanceof Finale)) this.master?.place(deltaMs);
    this.act?.settle(deltaMs);
  }

  /** Enquadra o palco e o Titereiro, e repassa à plateia e aos atos o que mudou. */
  private watchFight(): void {
    this.focus = {
      x: STAGE.x + (this.hero.x - STAGE.x) * 0.6,
      y: STAGE.y - 60 + (this.hero.y - STAGE.y) * 0.5,
    };
    const { health } = heroStore.getState();
    if (health < this.lastHealth) this.audience.cheer();
    this.lastHealth = health;
    const boss = bossStore.getState();
    const share = boss.health / boss.maxHealth;
    if (this.act instanceof Marionette && share < PUPPETEER.snapAt) this.act.snap();
    if (this.act instanceof Finale && share < PUPPETEER.furyAt) this.act.furious = true;
  }

  private async begin(): Promise<void> {
    const { puppeteer, roots } = progressStore.getState();
    const firstTime = puppeteer === 'unseen';
    sessionStore.setState({ phase: 'cutscene' });
    this.onStage = true;
    this.hero.face('up');
    this.tweens.add({ targets: this.hero, y: STAGE.y + 62, duration: 500 });
    this.focus = { x: STAGE.x, y: STAGE.y - 90 };
    await this.wait(700);
    this.openCurtains(1400);
    this.master = new Master(this, BALCONY);
    this.audience.cheer(5);
    await this.wait(1500);
    this.master.feel('laugh');
    await this.talk(PUPPETEER.name, firstTime ? puppeteerLines.welcome : puppeteerLines.again);
    sessionStore.setState({ phase: 'cutscene' });
    this.master.feel('cast');
    const giant = new Marionette(
      this.show,
      this.master,
      CENTER,
      roots.includes('dara'),
      () => {
        this.audience.cheer(4);
        this.cameras.main.shake(300, 0.006);
        showNotice('Um fio arrebentou!', 'A marionete ficou furiosa.');
      },
      () => void this.changeActs(giant),
    );
    this.act = giant;
    await giant.descend(1100);
    this.cameras.main.shake(400, 0.008);
    if (firstTime) {
      giant.roar(true);
      bossStore.setState({ intro: { name: PUPPETEER.name, title: PUPPETEER.title } });
      this.cameras.main.shake(900, 0.004);
      await this.wait(2600);
      bossStore.setState({ intro: null });
      giant.roar(false);
    }
    this.master.feel('idle');
    this.setBoss(PUPPETEER.giant, PUPPETEER.giantHealth);
    progressStore.setState({ puppeteer: 'met' });
    sessionStore.setState({ phase: 'playing' });
  }

  private setBoss(name: string, health: number): void {
    bossStore.setState({ name, health, maxHealth: health });
  }

  /** A marionete despenca, a Dara sai de dentro e o Titereiro escolhe outra marionete: o jogador. */
  private async changeActs(giant: Marionette): Promise<void> {
    if (!this.controller.alive || !this.master) return;
    sessionStore.setState({ phase: 'cutscene' });
    this.shots.clear();
    this.focus = { x: STAGE.x, y: STAGE.y - 50 };
    this.master.feel('stunned');
    const at = await giant.collapse();
    bossStore.setState({ name: null });
    await this.wait(900);
    if (DARA && !progressStore.getState().roots.includes('dara')) {
      playSparks(this, { x: at.x, y: at.y - 30 }, SILK_COLORS, 40, this.front);
      const spot = keepOnStage({ x: at.x - 34, y: at.y + 26 });
      const dara = new Villager(this, { ...DARA, x: spot.x, y: spot.y });
      dara.lookAt(this.hero);
      await this.wait(700);
      await this.talk(DARA.name, rescueTalks.dara);
      sessionStore.setState({ phase: 'cutscene' });
      markInRoots('dara');
      this.tweens.add({ targets: dara, alpha: 0, duration: 500, onComplete: () => dara.leave() });
    }
    giant.sweep();
    this.focus = { x: STAGE.x, y: STAGE.y - 90 };
    this.master.feel('idle');
    await this.wait(900);
    await this.talk(PUPPETEER.name, puppeteerLines.recast);
    sessionStore.setState({ phase: 'cutscene' });
    this.master.feel('cast');
    const { ground } = this.master;
    const landing = { x: STAGE.x, y: STAGE.y - 40 };
    this.tweens.add({ targets: ground, ...landing, duration: 900, ease: 'Sine.easeInOut' });
    await this.wait(950);
    giant.destroy();
    heroVitals.heal(heroVitals.stats.maxHealth * PUPPETEER.respite);
    this.setBoss(PUPPETEER.name, PUPPETEER.health);
    this.act = new Finale(this.show, this.master, {
      onTangle: () => this.audience.cheer(4),
      onBreakFree: () => this.audience.cheer(3),
      onWin: () => void this.win(),
    });
    sessionStore.setState({ phase: 'playing' });
  }

  /** O fim da peça: quem puxava os fios também estava pendurado. */
  private async win(): Promise<void> {
    const { master } = this;
    if (!master) return;
    sessionStore.setState({ phase: 'cutscene' });
    this.shots.clear();
    this.act?.destroy();
    this.act = undefined;
    this.cameras.main.flash(400, 255, 240, 220);
    this.cameras.main.shake(400, 0.008);
    bossStore.setState({ name: null });
    this.hero.setAlpha(1);
    this.hero.face('up');
    this.focus = { x: master.ground.x, y: master.ground.y - 50 };
    await this.wait(1300);
    await this.talk(PUPPETEER.name, puppeteerLines.ending);
    sessionStore.setState({ phase: 'cutscene' });
    // A câmera sobe pelos fios dele.
    this.focus = { x: master.ground.x, y: 40 };
    await this.tweenRopes(master);
    this.cameras.main.shake(700, 0.003);
    await this.wait(1100);
    this.focus = { x: master.ground.x, y: master.ground.y - 50 };
    master.feel('limp');
    await this.wait(900);
    await this.talk(PUPPETEER.name, puppeteerLines.empty);
    sessionStore.setState({ phase: 'cutscene' });
    await new Promise<void>((resolve) => master.yank(resolve));
    this.master = undefined;
    this.cameras.main.shake(300, 0.008);
    await this.wait(700);
    this.focus = { x: STAGE.x, y: 450 };
    this.hero.face('down');
    await this.wait(1100);
    this.audience.stare();
    this.cameras.main.shake(160, 0.006);
    await this.wait(900);
    await this.talk('A plateia', puppeteerLines.audience);
    sessionStore.setState({ phase: 'cutscene' });
    this.audience.slump();
    await this.wait(1300);
    this.focus = undefined;
    await this.talk('Grande Teatro das Raízes', puppeteerLines.silence);
    this.onStage = false;
    progressStore.setState({ puppeteer: 'defeated' });
    this.reward(PUPPETEER.xp);
    this.growLift().sprout();
    addPulse(this, THEATER.lift.x, THEATER.lift.y, { radius: 110, depth: this.front });
  }

  private tweenRopes(master: Master): Promise<void> {
    return new Promise((resolve) => {
      this.tweens.add({
        targets: master,
        ropeAlpha: 1,
        duration: 1600,
        onComplete: () => resolve(),
      });
    });
  }

  private growLift(): BouncePad {
    this.lift = new BouncePad(this, THEATER.lift, LIFT, 27);
    return this.lift;
  }
}
