import type * as Phaser from 'phaser';
import { daraStrung, guideInTheater, strungHero } from '@/content/dialogues/chapterTwo';
import { puppeteerLines } from '@/content/dialogues/roots';
import { AUDIENCE, THEATER, THEATER_PROPS } from '@/content/maps/theater';
import { guards } from '@/content/npcs/guards';
import { DARA_BRUISED, PUPPETEER } from '@/content/puppeteer';
import type { Point } from '@/core/movement/ellipse';
import { prepareSong, setHeat } from '@/shared/audio/music';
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
import { FUNGUS_LIGHTS, loadRootImages, rootArt } from '../roots/art';
import { Audience } from '../theater/Audience';
import { LastAct } from '../theater/LastAct';
import { Marionette } from '../theater/Marionette';
import { Master } from '../theater/Master';
import { Scissors } from '../theater/Scissors';
import { Strings } from '../theater/Strings';
import { StrungDara } from '../theater/StrungDara';
import { type Show, type ShowAct, STAGE } from '../theater/show';
import { AdventureScene, type Arrival, type Interaction } from './AdventureScene';
import { keepOnStage, resolveTheaterCollision } from './theaterLayout';

const LIFT = 'raizalta-pad-giant';
/** Onde ele fica enquanto a marionete luta: atrás do palco, no alto. */
const BALCONY: Point = { x: STAGE.x, y: STAGE.y - 92 };
/** O quanto ele passeia de um lado para o outro, para não sumir atrás da marionete. */
const STROLL = 104;
const CENTER: Point = { x: STAGE.x, y: STAGE.y - 14 };
const WARM = 0xffd9a0;
const DARA = guards.find(({ id }) => id === 'dara');

/** Quem cai na luta volta do ato em que estava. Some ao fechar o jogo. */
let reached: 'giant' | 'dara' | 'strings' | 'last' = 'giant';

const isBeaten = () => progressStore.getState().puppeteer === 'defeated';

/** O Grande Teatro das Raízes: a luta em dois atos contra o Titereiro. */
export class TheaterScene extends AdventureScene {
  protected readonly area = THEATER;
  protected override readonly respawn = 'Theater';
  private act: ShowAct | undefined;
  private master: Master | undefined;
  private show!: Show;
  private audience!: Audience;
  /** O refletor que nunca larga o Titereiro. */
  private spot!: Phaser.GameObjects.Image;
  private scissors: Scissors | undefined;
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
      'scissors-open',
      'scissors-shut',
      'pinecone',
      'fruit',
      'handle',
      'potion',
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
    this.scissors = undefined;
    this.interactions = [this.ropeInteraction()];
    this.lift = undefined;
    this.onStage = false;
    this.stroll = 0;
    this.lastHealth = heroStore.getState().health;
    bossStore.setState({ name: null, intro: null });
    this.events.once('shutdown', () => bossStore.setState({ name: null, intro: null }));
    this.spot = addGlow(this, 0, 0, { radius: 74, alpha: 0, depth: 3, color: WARM });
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
    } else {
      prepareSong('theater');
      this.time.delayedCall(1800, () => {
        if (!this.onStage) this.bark(guideInTheater);
      });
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

  override update(time: number, delta: number): void {
    super.update(time, delta);
    const { master } = this;
    if (master?.sprite.active)
      this.spot
        .setPosition(master.sprite.x, master.sprite.y - 50)
        .setDepth(master.ground.y - 1)
        .setAlpha(0.5);
    else this.spot.setAlpha(0);
  }

  protected tick(deltaMs: number): void {
    this.act?.update(deltaMs);
    this.scissors?.update(deltaMs);
    if ((this.act instanceof Marionette || this.act instanceof StrungDara) && this.master) {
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
    if (!this.act) this.master?.place(deltaMs);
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
  }

  private async begin(): Promise<void> {
    const firstTime = progressStore.getState().puppeteer === 'unseen';
    sessionStore.setState({ phase: 'cutscene' });
    this.barks.hush();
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
    progressStore.setState({ puppeteer: 'met' });
    if (reached === 'giant') await this.openShow(firstTime);
    else if (reached === 'dara') await this.stringDara(CENTER);
    else if (reached === 'strings') await this.stringHero();
    else await this.raiseMaster();
  }

  /** Primeiro ato: a marionete gigante, com alguém dentro. */
  private async openShow(firstTime: boolean): Promise<void> {
    const { master } = this;
    if (!master) return;
    master.feel('cast');
    const giant = new Marionette(
      this.show,
      master,
      CENTER,
      false,
      () => {
        this.audience.cheer(4);
        this.cameras.main.shake(300, 0.006);
        showNotice('Um fio arrebentou!', 'A marionete ficou furiosa.');
      },
      () => void this.breakGiant(giant),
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
    master.feel('idle');
    this.setBoss(PUPPETEER.giant, PUPPETEER.giantHealth);
    sessionStore.setState({ phase: 'playing' });
  }

  private setBoss(name: string, health: number, maxHealth = health): void {
    bossStore.setState({ name, health, maxHealth });
  }

  /** Para a luta entre um ato e outro. Falso se o jogador já caiu. */
  private pauseShow(): boolean {
    if (!this.controller.alive || !this.master) return false;
    sessionStore.setState({ phase: 'cutscene' });
    this.shots.clear();
    this.barks.hush();
    this.hero.setAlpha(1);
    return true;
  }

  /** A marionete despenca, e quem sai do peito dela é a Dara. Ainda amarrada. */
  private async breakGiant(giant: Marionette): Promise<void> {
    if (!this.pauseShow()) return;
    this.focus = { x: STAGE.x, y: STAGE.y - 50 };
    this.master?.feel('stunned');
    const at = await giant.collapse();
    await this.wait(900);
    giant.sweep();
    reached = 'dara';
    await this.stringDara({ x: at.x, y: at.y });
    giant.destroy();
  }

  private raiseScissors(): Scissors {
    this.scissors ??= new Scissors(this);
    return this.scissors;
  }

  /** Segundo ato: bater nela é bater numa pessoa. As tesouras é que resolvem. */
  private async stringDara(at: Point): Promise<void> {
    const { master } = this;
    if (!master || !DARA) return;
    this.audience.cheer(3);
    this.focus = { x: STAGE.x, y: STAGE.y - 40 };
    const scissors = this.raiseScissors();
    playSparks(this, { x: at.x, y: at.y - 30 }, [0xff9fb4, 0xffffff], 40, this.front);
    const dara = new StrungDara(this.show, master, scissors, DARA, at, {
      onPain: (text) => this.bark([{ speaker: DARA.name, text }]),
      onCut: (left) => {
        this.audience.cheer(3);
        const text = daraStrung.cut[3 - left];
        if (text) this.bark([{ speaker: DARA.name, text }]);
      },
      onFree: () => void this.freeDara(dara),
    });
    this.act = dara;
    master.feel('cast');
    await this.wait(700);
    await this.tell(daraStrung.out);
    this.setBoss(DARA.name, PUPPETEER.daraHealth);
    setHeat(1);
    showNotice('Não bata na Dara!', 'Faça ela correr até as tesouras para cortar os fios.');
    sessionStore.setState({ phase: 'playing' });
  }

  private async freeDara(dara: StrungDara): Promise<void> {
    if (!this.pauseShow()) return;
    const { health, maxHealth } = bossStore.getState();
    const isBruised = health / maxHealth < PUPPETEER.daraBruised;
    this.audience.cheer(4);
    this.master?.feel('stunned');
    this.focus = { x: dara.center.x, y: dara.center.y - 20 };
    await this.wait(900);
    dara.body.lookAt(this.hero);
    await this.tell(isBruised ? daraStrung.bruised : daraStrung.free);
    bossStore.setState({ name: null });
    markInRoots('dara');
    if (isBruised) markInRoots(DARA_BRUISED);
    this.tweens.add({ targets: dara.body, alpha: 0, duration: 500 });
    await this.wait(520);
    dara.destroy();
    this.act = undefined;
    reached = 'strings';
    await this.stringHero();
  }

  /** Terceiro ato: ele escolhe outra marionete. */
  private async stringHero(): Promise<void> {
    const { master } = this;
    if (!master) return;
    this.focus = { x: STAGE.x, y: STAGE.y - 90 };
    master.feel('idle');
    await this.tell(strungHero.recast);
    master.feel('cast');
    const landing = { x: STAGE.x, y: STAGE.y - 46 };
    this.tweens.add({
      targets: master.ground,
      ...landing,
      duration: 900,
      ease: 'Sine.easeInOut',
      onUpdate: () => master.place(0),
    });
    await this.wait(950);
    heroVitals.heal(heroVitals.stats.maxHealth * PUPPETEER.respite);
    this.setBoss(PUPPETEER.name, PUPPETEER.health);
    setHeat(1);
    this.act = new Strings(this.show, master, this.raiseScissors(), {
      guideAt: () => this.companion?.position,
      onThrow: () => this.bark(strungHero.potion),
      onBind: () => {
        this.audience.cheer(4);
        this.bark(strungHero.hint);
        showNotice('Você está nos fios!', 'Os comandos trocaram. Cada tesoura devolve um.');
      },
      onFree: () => this.audience.cheer(3),
      onDone: () => void this.startFinale(),
    });
    sessionStore.setState({ phase: 'playing' });
  }

  private async startFinale(): Promise<void> {
    if (!this.pauseShow()) return;
    this.act?.destroy();
    this.act = undefined;
    reached = 'last';
    await this.raiseMaster();
  }

  /** Último ato: a plateia escolhe um lado, e os fios dele descem até o palco. */
  private async raiseMaster(): Promise<void> {
    const { master } = this;
    if (!master) return;
    this.scissors?.destroy();
    this.scissors = undefined;
    this.focus = { x: STAGE.x, y: STAGE.y - 80 };
    master.feel('laugh');
    await this.tell(strungHero.finale);
    this.audience.cheer(6);
    heroVitals.heal(heroVitals.stats.maxHealth * PUPPETEER.respite);
    const left = Math.round(PUPPETEER.health * PUPPETEER.finaleAt);
    this.setBoss(PUPPETEER.name, left, PUPPETEER.health);
    setHeat(2);
    this.act = new LastAct(this.show, master, AUDIENCE, {
      onPull: (pulls) =>
        this.bark([{ speaker: '@guia', text: pulls > 1 ? 'Isso! Mais dois!' : 'SÓ MAIS UM!' }]),
      onFall: () => {
        this.audience.cheer(4);
        this.bark([{ speaker: '@guia', text: 'CAIU! Agora bate! Bate nele! Por mim!' }]);
      },
      onWin: () => void this.win(),
    });
    sessionStore.setState({ phase: 'playing' });
  }

  /** O fio que pende no palco segue o que o ato mostra. */
  private ropeInteraction(): Interaction {
    const grip = () => (this.act instanceof LastAct ? this.act.grip : undefined);
    return {
      get x() {
        return grip()?.x ?? 0;
      },
      get y() {
        return grip()?.y ?? 0;
      },
      label: 'Puxar o fio dele',
      isActive: () => grip() !== undefined,
      run: async () => {
        if (this.act instanceof LastAct) this.act.pull();
      },
    };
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
    reached = 'giant';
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
