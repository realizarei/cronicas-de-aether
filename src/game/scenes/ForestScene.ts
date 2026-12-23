import type * as Phaser from 'phaser';
import { campfire, forestWalk, GUIDE, lastMinute } from '@/content/dialogues/chapterOne';
import { kingLines } from '@/content/king';
import { hasLost } from '@/content/losses';
import {
  WHISPER_ENEMIES,
  WHISPER_PROPS,
  WHISPER_STORY,
  WHISPER_TREES,
  WHISPERS,
} from '@/content/maps/whispers';
import type { Point } from '@/core/movement/ellipse';
import { cutMusic, prepareSong, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { progressStore, seeksMushroom } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { AETHER, addGlow, GOLD } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { Slime } from '../entities/Slime';
import { lightCampfire } from '../forest/Campfire';
import { STALKER, Stalker } from '../forest/Stalker';
import { GOO_COLORS } from '../king/fight';
import { AdventureScene, type Arrival } from './AdventureScene';
import { isForestBlocked, resolveForestCollision } from './forestLayout';

const key = (kind: string) => `forest-${kind}`;
const SCENERY = [...WHISPER_PROPS, ...WHISPER_TREES];
const RESPAWN_MS = 25_000;
/** Longe o bastante para o jogador não ver a gosma aparecer. */
const RESPAWN_DISTANCE = 290;
const { stone, fork, camp, stalk } = WHISPER_STORY;

const step = () => progressStore.getState().prologue;
const isPassageOpen = () => progressStore.getState().king !== 'sealed';
const near = (a: Point, b: Point, reach: number) => Math.hypot(a.x - b.x, a.y - b.y) < reach;

/** Floresta Sussurrante: o caminho que dá a volta, a fogueira e, depois do Rei, a coisa entre as árvores. */
export class ForestScene extends AdventureScene {
  protected readonly area = WHISPERS;
  private wall: Phaser.GameObjects.Image | undefined;
  private wallGlow: Phaser.GameObjects.Image | undefined;
  private fireflies!: Phaser.GameObjects.Particles.ParticleEmitter;
  private slimes: Slime[] = [];
  private stalker: Stalker | undefined;
  /** Lugares vazios e quanto falta para outra gosma nascer. */
  private vacancies: { spot: (typeof WHISPER_ENEMIES)[number]; wait: number }[] = [];
  private pebble: Phaser.GameObjects.Image | undefined;
  /** O que já aconteceu nesta visita: o guia pegou a pedra, e os dois se perderam. */
  private hasStone = false;
  private hasLoop = false;
  private isWatched = false;
  /** Descansando perto do fogo, com a música de lá. */
  private isResting = false;

  constructor() {
    super('Forest');
  }

  override preload(): void {
    super.preload();
    for (const kind of [
      'ground',
      'goo-wall-half',
      'goo-wall-awake',
      'pebble',
      ...new Set(SCENERY.map((prop) => prop.kind)),
    ])
      this.load.image(key(kind), `assets/forest/${kind}.png`);
    this.load.spritesheet(STALKER.key, 'assets/devourer.png', STALKER);
  }

  protected spawnPoint(arrival: Arrival): Point {
    return arrival === 'returned' ? WHISPERS.passageSpawn : WHISPERS.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return resolveForestCollision(point, isPassageOpen());
  }

  protected blocksShot(point: Point): boolean {
    return isForestBlocked(point);
  }

  protected targets(): readonly Target[] {
    return this.slimes;
  }

  protected buildWorld(): void {
    progressStore.setState({ enteredForest: true });
    this.add.image(0, 0, key('ground')).setOrigin(0);
    this.wall = undefined;
    this.stalker = undefined;
    this.pebble = undefined;
    this.hasStone = false;
    this.hasLoop = false;
    this.isWatched = false;
    this.isResting = false;
    for (const { kind, x, y } of SCENERY) {
      if (kind === 'goo-wall' && isPassageOpen()) continue;
      const image = this.add.image(x, y, key(kind)).setOrigin(0.5, 1).setDepth(y);
      if (kind === 'goo-wall') this.wall = image;
    }
    this.createLights();
    this.createParticles();
    this.vacancies = [];
    this.slimes = [];
    // Na volta com a sombra, a floresta está vazia. Os bichos sabem.
    if (step() !== 'shadow') for (const spot of WHISPER_ENEMIES) this.addSlime(spot);
    if (step() === 'leaving') {
      this.pebble = this.add.image(stone.x, stone.y, key('pebble')).setOrigin(0.5, 1).setDepth(2);
      this.time.delayedCall(1700, () => this.bark(forestWalk.start));
    } else this.keepFire();
    if (step() === 'shadow') prepareSong('dread');
    if (step() === 'leaving') prepareSong('campfire');
    if (step() === 'shadow')
      this.time.delayedCall(1300, () => {
        if (!this.isWatched) this.bark(lastMinute.walking);
      });

    const { x, y } = WHISPERS.barrier;
    this.interactions = [
      {
        x,
        y: y - 24,
        label: 'Tocar na gosma',
        isActive: () => !isPassageOpen(),
        run: () => this.wakeKing(),
      },
      {
        x: camp.x,
        y: camp.y + 8,
        label: 'Descansar na fogueira',
        isActive: () => !['leaving', 'shadow'].includes(step()),
        run: async () => {
          heroVitals.restore();
          playSound('heal');
          // A música do acampamento é uma das coisas que a voz leva.
          const isGone = hasLost('musica', progressStore.getState().cravings);
          setSceneSong(isGone ? undefined : 'campfire');
          this.isResting = true;
          await this.tell(isGone ? campfire.restInSilence : campfire.rest);
          sessionStore.setState({ phase: 'playing' });
        },
      },
    ];
  }

  /** Diante da sombra, ela gira sozinha. */
  protected override get pointsAlways(): boolean {
    return this.stalker !== undefined;
  }

  protected override guideTarget(): Point | undefined {
    if (this.stalker) return { ...this.stalker.position, y: this.stalker.position.y - 90 };
    if (step() === 'shadow') return WHISPERS.spawn;
    if (step() === 'leaving') return this.hasStone ? fork : stone;
    if (progressStore.getState().king !== 'defeated') return WHISPERS.barrier;
    return seeksMushroom() ? { x: WHISPERS.barrier.x, y: WHISPERS.passageY } : undefined;
  }

  protected tick(deltaMs: number): void {
    for (const slime of this.slimes) slime.update(deltaMs, this.slimes);
    this.refill(deltaMs);
    if (this.isResting && !near(this.hero, camp, 120)) {
      this.isResting = false;
      setSceneSong(this.song);
    }
    this.follow();
    if (this.hero.y < WHISPERS.exitY) {
      if (step() === 'shadow') progressStore.setState({ prologue: 'home' });
      this.leaveTo('Village');
    }
    if (this.hero.y > WHISPERS.passageY) this.leaveTo('King');
  }

  /** A câmera acompanha a sombra, que é quase da altura da tela. */
  protected override settle(): void {
    if (this.stalker) {
      const { x, y } = this.stalker.position;
      this.focus = { x, y: y - 86 };
    }
  }

  /** O roteiro anda com os pés do jogador. */
  private follow(): void {
    const { hero } = this;
    if (step() === 'shadow' && !this.isWatched && hero.y < stalk.y + 150) void this.beWatched();
    if (step() !== 'leaving') return;
    if (!this.hasStone && near(hero, stone, 62)) {
      this.hasStone = true;
      this.pebble?.destroy();
      playSound('pop');
      playSparks(this, stone, [0x8f94ac, 0xffffff], 8, stone.y + 4);
      this.bark(forestWalk.stone);
      return;
    }
    if (!near(hero, fork, 78)) return;
    if (this.hasLoop) void this.makeCamp();
    else void this.getLost();
  }

  /** Os dois andam, andam, e saem no mesmo lugar. */
  private async getLost(): Promise<void> {
    this.hasLoop = true;
    this.hasStone = true;
    this.pebble?.destroy();
    sessionStore.setState({ phase: 'cutscene' });
    this.cameras.main.fadeOut(700, 6, 4, 15);
    await this.wait(900);
    this.hero.setPosition(stone.x + 30, stone.y - 26).face('down');
    this.companion?.comeBack(this.hero);
    this.cameras.main.fadeIn(900, 6, 4, 15);
    await this.wait(1100);
    await this.tell(forestWalk.lost);
    const answer = await this.choose(forestWalk.lostAsks, forestWalk.lostAnswers);
    await this.tell([forestWalk.laugh, forestWalk.complain, forestWalk.hurt][answer] ?? []);
    if (answer === 2) {
      // Ele fica quieto. A setinha continua, mas o placar some e a floresta também se cala.
      progressStore.setState({ isSulking: true });
      this.fireflies.stop();
      setSceneSong(undefined);
    }
    sessionStore.setState({ phase: 'playing' });
  }

  private async makeCamp(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    const camera = this.cameras.main;
    camera.fadeOut(900, 6, 4, 15);
    await this.wait(1100);
    for (const slime of this.slimes.filter(({ center }) => near(center, camp, 210))) slime.vanish();
    this.slimes = this.slimes.filter(({ center }) => !near(center, camp, 210));
    this.hero.setPosition(camp.x + 34, camp.y + 6).face('left');
    this.companion?.comeBack({ x: camp.x - 4, y: camp.y + 10 });
    lightCampfire(this, camp);
    heroVitals.restore();
    setSceneSong('campfire');
    this.focus = { x: camp.x, y: camp.y - 24 };
    camera.fadeIn(1400, 6, 4, 15);
    await this.wait(1700);
    await this.tell(campfire.night);
    progressStore.setState({ prologue: 'camped', isSulking: false });
    this.fireflies.start();
    setSceneSong(this.song);
    this.focus = undefined;
    sessionStore.setState({ phase: 'playing' });
  }

  private keepFire(): void {
    lightCampfire(this, camp);
  }

  /** Os grilos param. Depois a música. A tela trava, e só dá para olhar. */
  private async beWatched(): Promise<void> {
    this.isWatched = true;
    this.barks.hush();
    sessionStore.setState({ phase: 'cutscene' });
    cutsceneStore.setState({ active: true, canSkip: false, subtitle: null });
    this.fireflies.stop();
    await this.wait(500);
    cutMusic();
    playSound('flicker');
    await this.wait(1300);
    this.hero.face('up');
    this.stalker = new Stalker(this, { x: this.hero.x + 10, y: this.hero.y - 22 }, () =>
      this.wind.gust(),
    );
    setSceneSong('dread');
    await this.stalker.pass(() => {
      this.cameras.main.shake(900, 0.0015);
    });
    this.stalker = undefined;
    this.focus = undefined;
    setSceneSong(undefined);
    cutsceneStore.setState({ active: false });
    await this.wait(1500);
    this.fireflies.start();
    await this.tell(lastMinute.after);
    sessionStore.setState({ phase: 'playing' });
    setSceneSong(this.song);
  }

  /** A parede abre os olhos: era o Rei o tempo todo. Ele pula por cima da mata e o caminho fica livre. */
  private async wakeKing(): Promise<void> {
    const { wall } = this;
    if (!wall) return;
    this.hero.face('down');
    await this.tell([
      ...kingLines.touch.map((text) => ({ speaker: '', text })),
      { speaker: GUIDE, text: 'Por que você encostou? Por que as pessoas SEMPRE encostam?' },
    ]);
    const { x, y } = WHISPERS.barrier;
    const camera = this.cameras.main;
    this.focus = { x, y: y - 50 };
    camera.shake(900, 0.002);
    await this.wait(900);
    wall.setTexture(key('goo-wall-half'));
    await this.wait(700);
    wall.setTexture(key('goo-wall-awake'));
    camera.shake(250, 0.006);
    await this.wait(900);
    await this.tell(kingLines.wake.map((text) => ({ speaker: '???', text })));
    this.wallGlow?.destroy();
    this.tweens.add({
      targets: wall,
      scaleX: 1.15,
      scaleY: 0.6,
      duration: 420,
      ease: 'Quad.easeOut',
    });
    await this.wait(480);
    camera.shake(500, 0.009);
    playSparks(this, { x, y: y - 10 }, GOO_COLORS, 40, this.front);
    wall.setDepth(this.front);
    this.tweens.add({ targets: wall, y: y - 480, scaleX: 0.85, scaleY: 1.3, duration: 480 });
    await this.wait(1000);
    wall.destroy();
    this.wall = undefined;
    progressStore.setState({ king: 'awake' });
    this.focus = undefined;
    sessionStore.setState({ phase: 'playing' });
  }

  private addSlime(spot: (typeof WHISPER_ENEMIES)[number]): void {
    const slime = new Slime(this, spot.enemy, spot, {
      hero: this.controller,
      shots: this.shots,
      resolve: (point) => resolveForestCollision(point, isPassageOpen()),
      onDeath: () => {
        this.slimes = this.slimes.filter((other) => other !== slime);
        this.vacancies.push({ spot, wait: RESPAWN_MS });
        this.reward(slime.enemy.xp);
        this.companion?.countKill();
      },
    });
    this.slimes.push(slime);
  }

  private refill(deltaMs: number): void {
    this.vacancies = this.vacancies.filter((vacancy) => {
      vacancy.wait -= deltaMs;
      const { x, y } = vacancy.spot;
      const distance = Math.hypot(this.hero.x - x, this.hero.y - y);
      if (vacancy.wait > 0 || distance < RESPAWN_DISTANCE) return true;
      this.addSlime(vacancy.spot);
      return false;
    });
  }

  private createLights(): void {
    for (const { kind, x, y } of WHISPER_PROPS) {
      if (kind === 'mushroom') addGlow(this, x, y - 34, { radius: 46, alpha: 0.42, depth: y + 1 });
      if (kind === 'mushroom-small')
        addGlow(this, x, y - 12, { radius: 28, alpha: 0.36, depth: y + 1, color: 0xc27af0 });
    }
    const { x, y } = WHISPERS.barrier;
    if (isPassageOpen()) return;
    const heart = addGlow(this, x, y - 40, { radius: 60, alpha: 0.35, depth: y + 1, color: GOLD });
    this.wallGlow = heart;
    this.tweens.add({
      targets: heart,
      alpha: 0.7,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private createParticles(): void {
    const area = {
      x: { min: 0, max: WHISPERS.width },
      y: { min: 0, max: WHISPERS.height },
    };
    this.fireflies = this.add
      .particles(0, 0, pixelTexture(this), {
        ...area,
        speedX: { min: -9, max: 9 },
        speedY: { min: -9, max: 5 },
        lifespan: { min: 2600, max: 5200 },
        alpha: { values: [0, 1, 0.2, 1, 0] },
        scale: { min: 1, max: 2 },
        tint: [0xffe27a, 0xd6ffb0, AETHER],
        blendMode: 'ADD',
        frequency: 45,
        advance: 5200,
      })
      .setDepth(this.front);
    // Folhas caindo.
    this.add
      .particles(0, 0, pixelTexture(this), {
        ...area,
        speedX: { min: -16, max: -4 },
        speedY: { min: 8, max: 18 },
        lifespan: { min: 3500, max: 6000 },
        alpha: { values: [0, 0.9, 0.9, 0] },
        scale: { min: 1, max: 2 },
        tint: [0x9cc765, 0x63bd9c, 0x6da253],
        frequency: 120,
        advance: 6000,
      })
      .setDepth(this.front);
  }
}
