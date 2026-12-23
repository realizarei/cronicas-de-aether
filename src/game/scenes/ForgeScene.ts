import type * as Phaser from 'phaser';
import { duel, flight } from '@/content/dialogues/chapterThree';
import { mineObjects } from '@/content/dialogues/mine';
import { FORGE, FORGE_PROPS, FORGE_VENTS } from '@/content/maps/mine';
import { mineDorna, scarredVesper, vesper } from '@/content/npcs/mine';
import type { SongId } from '@/content/songs';
import type { Point } from '@/core/movement/ellipse';
import { inset } from '@/core/movement/walkways';
import { assetUrl } from '@/shared/assetUrl';
import { prepareSong, setHeat, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { isForgeAsleep, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { Villager } from '../entities/Villager';
import {
  EMBER_LIGHT,
  FIRE_COLORS,
  loadMineImages,
  MINE_LIGHTS,
  mineArt,
  ROCK_COLORS,
} from '../mine/art';
import { Fires } from '../mine/Fires';
import { GRINDER_FRAME, Grinder } from '../mine/Grinder';
import { Heartbeat } from '../mine/Heartbeat';
import { DUEL, Rival } from '../mine/Rival';
import { AdventureScene, type Arrival } from './AdventureScene';
import { keepInArena, resolveForgeCollision } from './mineLayout';

const CORE: Point = { x: FORGE.heart.x, y: FORGE.heart.y - 66 };
const VESPER_LIGHT = 0x9fb4ff;
/** Quem corre dois minutos na frente de uma máquina chega cansado. */
const TIRED = 0.35;
const mine = () => progressStore.getState().mine;

/** O fundo da mina: de onde se foge, e para onde se volta para o duelo. */
export class ForgeScene extends AdventureScene {
  protected readonly area = FORGE;
  protected override readonly respawn = 'Forge';
  private fires!: Fires;
  private heart!: Heartbeat;
  private glow!: Phaser.GameObjects.Image;
  private body!: Phaser.GameObjects.Image;
  private piece: Phaser.GameObjects.Image | undefined;
  private grinder: Grinder | undefined;
  private dorna: Villager | undefined;
  private rival: Rival | undefined;
  private isFighting = false;
  private hasBegun = false;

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
    this.load.spritesheet(mineArt('grinder'), 'assets/mine/grinder.png', GRINDER_FRAME);
    for (const npc of [mineDorna, vesper, scarredVesper]) Villager.preload(this, npc);
    // O retrato com o corte só aparece no fim do duelo: já deixa pronto.
    new Image().src = assetUrl(`assets/characters/npc-${scarredVesper.id}.png`);
  }

  protected spawnPoint(_arrival: Arrival): Point {
    return FORGE.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return this.isFighting ? keepInArena(point) : resolveForgeCollision(point);
  }

  protected blocksShot(point: Point): boolean {
    const { x, y } = resolveForgeCollision(point);
    return Math.hypot(x - point.x, y - point.y) > 26;
  }

  protected targets(): readonly Target[] {
    return this.isFighting && this.rival ? [this.rival] : [];
  }

  protected override get song(): SongId | undefined {
    return mine() === 'quiet' ? undefined : super.song;
  }

  protected buildWorld(): void {
    this.grinder = undefined;
    this.dorna = undefined;
    this.rival = undefined;
    this.piece = undefined;
    this.isFighting = false;
    this.hasBegun = false;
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
    this.interactions = [];
    if (isForgeAsleep()) this.buildAftermath();
    else {
      this.piece = this.add.image(CORE.x, CORE.y, mineArt('piece')).setDepth(FORGE.heart.y + 2);
      prepareSong(mine() === 'quiet' ? 'vesper' : 'chase');
    }
    this.createAir();
  }

  protected tick(deltaMs: number): void {
    this.heart.update(deltaMs);
    this.fires.update(deltaMs);
    this.breathe();
    if (this.isFighting) {
      this.rival?.update(deltaMs);
      const { arena } = FORGE;
      this.focus = {
        x: arena.x + (this.hero.x - arena.x) * 0.6,
        y: arena.y - 10 + (this.hero.y - arena.y) * 0.5,
      };
      return;
    }
    if (this.hero.y > FORGE.exitY) this.leaveTo('Mine', 'returned');
    if (isForgeAsleep() || this.hasBegun || this.hero.y > FORGE.startY) return;
    this.hasBegun = true;
    if (mine() === 'quiet') void this.meetVesper();
    else void this.wakeMachine();
  }

  protected override settle(deltaMs: number): void {
    this.heart?.settle(deltaMs);
    this.grinder?.place(deltaMs);
    this.breathe();
  }

  /** O peito de pedra sobe e desce junto com a batida. */
  private breathe(): void {
    if (!this.glow) return;
    const { pulse } = this.heart;
    this.glow.setAlpha(0.3 + pulse * 0.6).setScale(0.9 + pulse * 0.25);
    this.body.setScale(1 + pulse * 0.012, 1 + pulse * 0.02);
  }

  /** A máquina atravessa a parede, e não há nada a fazer além de correr. */
  private async wakeMachine(): Promise<void> {
    const isFirst = mine() !== 'met';
    sessionStore.setState({ phase: 'cutscene' });
    this.hero.face('up');
    if (isFirst) {
      this.dorna = await this.bringDorna();
      await this.tell(flight.arrive);
    }
    setSceneSong(undefined);
    this.focus = { x: FORGE.arena.x, y: FORGE.arena.y - 40 };
    this.cameras.main.shake(700, 0.007);
    playSound('drill');
    await this.wait(900);
    const { x } = FORGE.arena;
    const grinder = new Grinder(this, FORGE.arena.y - 60, () => x);
    this.grinder = grinder;
    grinder.image.setScale(0.2);
    this.tweens.add({ targets: grinder.image, scale: 1, duration: 620, ease: 'Back.easeOut' });
    for (const dx of [-90, 0, 90])
      playSparks(this, { x: x + dx, y: FORGE.arena.y - 90 }, ROCK_COLORS, 34, this.front);
    playSound('stomp');
    this.cameras.main.flash(260, 255, 150, 70);
    this.cameras.main.shake(900, 0.014);
    await this.wait(1100);
    await this.tell(isFirst ? flight.wakes : flight.again);
    progressStore.setState({ mine: 'met' });
    this.tweens.add({ targets: grinder, y: grinder.y + 90, duration: 700, ease: 'Quad.easeIn' });
    this.tweens.add({ targets: this.hero, y: FORGE.spawn.y, duration: 760 });
    this.hero.dash('down');
    this.cameras.main.fadeOut(620, 6, 4, 15);
    await this.wait(660);
    this.scene.start('Escape', { arrival: 'walked' });
  }

  /** Dorna entra correndo pelo corredor e para ao lado do herói. */
  private async bringDorna(): Promise<Villager> {
    const to = { x: this.hero.x + 34, y: this.hero.y + 10 };
    const dorna = new Villager(this, { ...mineDorna, x: to.x, y: FORGE.exitY });
    await dorna.walkTo(to);
    dorna.face('up');
    return dorna;
  }

  /** O pedaço sai do coração, e outra pessoa chega antes. */
  private async meetVesper(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    heroVitals.crush(TIRED);
    this.hero.face('up');
    const dorna = await this.bringDorna();
    this.dorna = dorna;
    this.focus = { x: CORE.x, y: CORE.y + 30 };
    await this.wait(900);
    await this.tell(duel.heart);
    const { piece } = this;
    const drop = { x: FORGE.heart.x, y: FORGE.heart.y + 34 };
    playSound('shimmer');
    addPulse(this, CORE.x, CORE.y, { radius: 120, depth: this.front });
    this.tweens.add({
      targets: piece,
      x: drop.x,
      y: drop.y - 22,
      duration: 1300,
      ease: 'Sine.easeInOut',
    });
    await this.wait(1800);
    // Ela cai do alto, entre o herói e a luz.
    this.cameras.main.flash(220, 200, 214, 255);
    playSound('wind');
    const rival = this.createRival({ x: drop.x, y: drop.y + 12 });
    playSparks(this, drop, [0xffffff, VESPER_LIGHT, 0x6ef3e0], 40, this.front);
    addPulse(this, drop.x, drop.y - 14, { radius: 90, depth: this.front, color: VESPER_LIGHT });
    rival.body.face('up');
    await this.wait(800);
    this.tweens.add({ targets: piece, scale: 0, y: drop.y - 14, duration: 420 });
    playSound('shimmer');
    await this.wait(700);
    rival.body.face('down');
    await this.tell(duel.arrives);
    void dorna.walkTo({ x: FORGE.arena.x + 10, y: FORGE.arena.y + 150 });
    bossStore.setState({ intro: { name: vesper.name, title: 'A que escolheu antes de você' } });
    await this.wait(2600);
    bossStore.setState({
      intro: null,
      name: vesper.name,
      health: DUEL.health,
      maxHealth: DUEL.health,
    });
    // Aqui ninguém morre: quem perde ouve, e a história segue.
    this.controller.mercy = () => void this.endDuel(false);
    this.controller.dodgeWindow = 250;
    this.isFighting = true;
    sessionStore.setState({ phase: 'playing' });
    showNotice('Espere ela atacar', 'Role na hora do golpe para abrir a guarda.');
  }

  private createRival(at: Point): Rival {
    this.rival = new Rival(
      {
        scene: this,
        hero: this.hero,
        target: this.controller,
        shots: this.shots,
        floor: inset(FORGE.arena, 20),
        wound: (damage) => {
          const health = Math.max(0, bossStore.getState().health - damage);
          bossStore.setState({ health });
          return health <= 0;
        },
        share: () => {
          const share = bossStore.getState().health / DUEL.health;
          if (share < DUEL.halfAt) setHeat(1);
          return share;
        },
        say: (text) => this.bark([{ speaker: vesper.name, text }]),
        onEnd: () => void this.endDuel(true),
      },
      vesper,
      at,
    );
    return this.rival;
  }

  /** Ganhando ou perdendo, ela sai com um corte no rosto e com o pedaço. */
  private async endDuel(hasWon: boolean): Promise<void> {
    const { rival, hero, dorna } = this;
    if (!this.isFighting || !rival) return;
    this.isFighting = false;
    this.controller.mercy = undefined;
    rival.stop();
    this.shots.clear();
    this.barks.hush();
    sessionStore.setState({ phase: 'cutscene' });
    hero.setAlpha(1);
    this.focus = { x: rival.feet.x, y: rival.feet.y - 20 };
    bossStore.setState({ name: null });
    setSceneSong(undefined);
    if (hasWon) {
      this.cameras.main.flash(260, 255, 240, 240);
      this.cameras.main.shake(300, 0.01);
    } else {
      this.tweens.add({ targets: hero, angle: 90, duration: 360, ease: 'Quad.easeIn' });
      await this.wait(1000);
      rival.body.lookAt(hero);
      await this.wait(500);
      await this.tell(duel.hammer);
      await this.throwHammer(rival.center, dorna);
    }
    const at = rival.feet;
    rival.destroy();
    // Já aqui, para o retrato dela também aparecer com o corte.
    progressStore.setState({ mine: 'defeated' });
    const marked = new Villager(this, { ...scarredVesper, ...at });
    marked.lookAt(hero);
    playSparks(this, { x: at.x, y: at.y - 22 }, [0xe23a4a, 0xffffff], 14, this.front);
    playSound('hurt');
    await this.wait(1300);
    await this.tell(hasWon ? duel.won : duel.lost);
    marked.face('up');
    await this.wait(700);
    await this.tell(duel.leaves);
    this.cameras.main.flash(260, 200, 214, 255);
    playSound('wind');
    playSparks(this, { x: at.x, y: at.y - 10 }, [0xffffff, VESPER_LIGHT], 40, this.front);
    marked.leave();
    this.piece?.destroy();
    this.piece = undefined;
    await this.wait(1100);
    this.tweens.add({ targets: hero, angle: 0, duration: 500 });
    heroVitals.heal(heroVitals.stats.maxHealth);
    this.focus = undefined;
    await dorna?.walkTo({ x: hero.x + 34, y: hero.y + 8 });
    dorna?.lookAt(hero);
    await this.tell(duel.after);
    if (dorna) this.offerRide(dorna);
    setSceneSong(this.song);
    sessionStore.setState({ phase: 'playing' });
    this.reward(DUEL.xp);
    showNotice('Vésper fugiu', hasWon ? 'Com o pedaço. E com uma cicatriz.' : 'Com o pedaço.');
  }

  /** O martelo de Dorna passa raspando. */
  private async throwHammer(to: Point, dorna: Villager | undefined): Promise<void> {
    const from = dorna ?? { x: FORGE.arena.x, y: FORGE.arena.y + 150 };
    const hammer = this.add.graphics().setDepth(this.front);
    hammer
      .fillStyle(0x100c20)
      .fillRect(-3, -2, 6, 20)
      .fillRect(-11, -11, 22, 13)
      .fillStyle(0x8b5a40)
      .fillRect(-2, -2, 4, 18)
      .fillStyle(0xb0b6cc)
      .fillRect(-10, -10, 20, 11)
      .setPosition(from.x, from.y - 16);
    playSound('roll');
    this.tweens.add({ targets: hammer, x: to.x, y: to.y - 10, angle: 720, duration: 420 });
    await this.wait(420);
    playSound('critical');
    this.cameras.main.shake(220, 0.009);
    this.tweens.add({
      targets: hammer,
      x: to.x + 60,
      y: to.y + 40,
      angle: 1300,
      alpha: 0,
      duration: 500,
      onComplete: () => hammer.destroy(),
    });
    await this.wait(200);
  }

  /** Voltando depois, só o coração e Dorna. */
  private buildAftermath(): void {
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
