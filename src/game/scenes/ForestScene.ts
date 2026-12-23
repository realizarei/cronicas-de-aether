import type * as Phaser from 'phaser';
import { kingLines } from '@/content/king';
import { WHISPER_ENEMIES, WHISPER_PROPS, WHISPER_TREES, WHISPERS } from '@/content/maps/whispers';
import type { Point } from '@/core/movement/ellipse';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { AETHER, addGlow, GOLD } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { Slime } from '../entities/Slime';
import { GOO_COLORS } from '../king/fight';
import { AdventureScene, type Arrival } from './AdventureScene';
import { isForestBlocked, resolveForestCollision } from './forestLayout';

const key = (kind: string) => `forest-${kind}`;
const SCENERY = [...WHISPER_PROPS, ...WHISPER_TREES];
const RESPAWN_MS = 25_000;
/** Longe o bastante para o jogador não ver a gosma aparecer. */
const RESPAWN_DISTANCE = 290;

const isPassageOpen = () => progressStore.getState().king !== 'sealed';

/** Primeiro pedaço da Floresta Sussurrante, com gosmas soltas. */
export class ForestScene extends AdventureScene {
  protected readonly area = WHISPERS;
  private wall: Phaser.GameObjects.Image | undefined;
  private wallGlow: Phaser.GameObjects.Image | undefined;
  private slimes: Slime[] = [];
  /** Lugares vazios e quanto falta para outra gosma nascer. */
  private vacancies: { spot: (typeof WHISPER_ENEMIES)[number]; wait: number }[] = [];

  constructor() {
    super('Forest');
  }

  override preload(): void {
    super.preload();
    for (const kind of [
      'ground',
      'goo-wall-half',
      'goo-wall-awake',
      ...new Set(SCENERY.map((prop) => prop.kind)),
    ])
      this.load.image(key(kind), `assets/forest/${kind}.png`);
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
    for (const { kind, x, y } of SCENERY) {
      if (kind === 'goo-wall' && isPassageOpen()) continue;
      const image = this.add.image(x, y, key(kind)).setOrigin(0.5, 1).setDepth(y);
      if (kind === 'goo-wall') this.wall = image;
    }
    this.createLights();
    this.createParticles();
    this.vacancies = [];
    this.slimes = [];
    for (const spot of WHISPER_ENEMIES) this.addSlime(spot);

    const { x, y } = WHISPERS.barrier;
    this.interactions = [
      {
        x,
        y: y - 24,
        label: 'Tocar na gosma',
        isActive: () => !isPassageOpen(),
        run: () => this.wakeKing(),
      },
    ];
  }

  protected override guideTarget(): Point | undefined {
    const { king } = progressStore.getState();
    return king === 'defeated' ? undefined : WHISPERS.barrier;
  }

  protected tick(deltaMs: number): void {
    for (const slime of this.slimes) slime.update(deltaMs, this.slimes);
    this.refill(deltaMs);
    if (this.hero.y < WHISPERS.exitY) this.leaveTo('Village');
    if (this.hero.y > WHISPERS.passageY) this.leaveTo('King');
  }

  /** A parede abre os olhos: era o Rei o tempo todo. Ele pula por cima da mata e o caminho fica livre. */
  private async wakeKing(): Promise<void> {
    const { wall } = this;
    if (!wall) return;
    this.hero.face('down');
    await this.talk('Gosma gigante', kingLines.touch);
    sessionStore.setState({ phase: 'cutscene' });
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
    await this.talk('???', kingLines.wake);
    sessionStore.setState({ phase: 'cutscene' });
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
    const heart = addGlow(this, x, y - 40, {
      radius: 60,
      alpha: 0.35,
      depth: y + 1,
      color: GOLD,
    });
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
    // Vaga-lumes.
    this.add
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
