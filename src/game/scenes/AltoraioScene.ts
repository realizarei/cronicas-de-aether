import type * as Phaser from 'phaser';
import { clockLabels } from '@/content/dialogues/chapterEight';
import {
  arrest,
  councilTalks,
  councilThanks,
  girlTalks,
  isletFind,
  LETTERS,
  letterChoice,
  rabiolaTalks,
  skyLabels,
  skyTalks,
  trial,
} from '@/content/dialogues/chapterSeven';
import { ALTORAIO, SKY_PROPS } from '@/content/maps/altoraio';
import { altoraioNpcs, beirinha } from '@/content/npcs/altoraio';
import type { DialogueLine } from '@/core/dialogue/types';
import type { Point } from '@/core/movement/ellipse';
import { setMuffled } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { canGlide, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { Villager } from '../entities/Villager';
import { KITE_COUNT, skyArt } from '../sky/art';
import { Partner } from '../systems/Partner';
import { AdventureScene, type Arrival } from './AdventureScene';
import { resolveSkyCollision } from './skyLayout';

const step = () => progressStore.getState().altoraio;
/** Pousar a esta distância da beira ainda é pousar. */
const LEDGE_GRACE = 20;
/** A balsa que segue até Horavã. */
const BOAT: Point = { x: 494, y: 888 };
const ISLET_KEEPSAKE = 'pipa-velha';

/** Altoraio, as ilhas presas por correntes. */
export class AltoraioScene extends AdventureScene {
  protected readonly area = ALTORAIO;
  protected override readonly respawn = 'Altoraio';
  private partner: Partner | undefined;
  private isBusy = false;
  private safeGround: Point = ALTORAIO.spawn;
  private mainland: Point = ALTORAIO.spawn;
  private wasFlying = false;

  constructor() {
    super('Altoraio');
  }

  override preload(): void {
    super.preload();
    for (const kind of new Set(SKY_PROPS.map((prop) => prop.kind)))
      this.load.image(skyArt(kind), `assets/sky/${kind}.png`);
    this.load.image(skyArt('kite-boat'), 'assets/sky/kite-boat.png');
    this.load.image(skyArt('city'), 'assets/sky/city.png');
    Partner.preload(this);
    for (const npc of [...altoraioNpcs, beirinha]) Villager.preload(this, npc);
  }

  protected spawnPoint(arrival: Arrival): Point {
    if (arrival === 'returned') return { x: ALTORAIO.ledge.x - 40, y: ALTORAIO.ledge.y - 20 };
    return ALTORAIO.spawn;
  }

  protected resolveCollision(point: Point): Point {
    if (!canGlide(progressStore.getState())) {
      this.safeGround = resolveSkyCollision(point);
      return this.safeGround;
    }
    // Quem plana sai da ilha. Se não chegar a outra, o vento traz de volta.
    if (this.controller?.isInAir) {
      this.wasFlying = true;
      return {
        x: Math.max(20, Math.min(ALTORAIO.width - 20, point.x)),
        y: Math.max(120, Math.min(ALTORAIO.height - 20, point.y)),
      };
    }
    const ground = resolveSkyCollision(point);
    const gap = Math.hypot(ground.x - point.x, ground.y - point.y);
    if (this.wasFlying && gap > LEDGE_GRACE) {
      this.wasFlying = false;
      void this.blowBack();
      return point;
    }
    this.wasFlying = false;
    this.safeGround = ground;
    return ground;
  }

  /** Ninguém mais tem pipa: a turma espera na beira. */
  protected override get followed(): Point {
    const { islet } = ALTORAIO;
    const { x, y } = this.safeGround;
    if (Math.hypot(x - islet.x, y - islet.y) > 80) this.mainland = this.safeGround;
    return this.mainland;
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    heroVitals.restore();
    this.isBusy = false;
    this.wasFlying = false;
    this.safeGround = { x: this.hero.x, y: this.hero.y };
    this.mainland = this.safeGround;
    this.events.once('shutdown', () => setMuffled(false));
    this.add.image(0, 0, skyArt('city')).setOrigin(0);
    for (const { kind, x, y } of SKY_PROPS) {
      const image = this.add.image(x, y, skyArt(kind)).setOrigin(0.5, 1).setDepth(y);
      if (kind === 'wind-lamp')
        addGlow(this, x, y - 44, { radius: 58, alpha: 0.5, depth: y + 1, color: 0x9fe8ff });
      if (kind === 'wind-house' || kind === 'nest')
        addGlow(this, x, y - 34, { radius: 60, alpha: 0.4, depth: y + 1, color: 0xffc070 });
      if (kind === 'kite-rack')
        this.tweens.add({
          targets: image,
          angle: { from: -1.5, to: 1.5 },
          duration: 1300,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
    }
    this.partner = Partner.join(this, this.hero, this.barks);
    this.tweens.add({
      targets: this.add
        .image(BOAT.x, BOAT.y, skyArt('kite-boat'))
        .setOrigin(0.5, 1)
        .setDepth(BOAT.y),
      y: BOAT.y - 5,
      duration: 1700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.buildTalks();
    this.flyKites();
    this.blowClouds();
  }

  private buildTalks(): void {
    const { box, ledge, islet, spawn } = ALTORAIO;
    const isGirlHere = ['letters', 'met'].includes(step());
    this.interactions = [
      ...altoraioNpcs.map((npc) =>
        this.addVillager({ ...npc, talks: skyTalks[npc.id] ?? npc.talks }, this.speechOf(npc.id)),
      ),
      ...(isGirlHere ? [this.addVillager(beirinha, () => this.talkToGirl())] : []),
      {
        x: box.x,
        y: box.y + 14,
        label: skyLabels.box,
        isActive: () => step() !== 'unseen',
        run: () => this.readLetters(),
      },
      {
        ...ledge,
        label: skyLabels.jump,
        isActive: () => step() === 'met',
        run: async () => this.leaveTo('Skyfall'),
      },
      {
        ...ledge,
        label: skyLabels.beira,
        isActive: () => step() === 'told',
        run: async () => this.leaveTo('Beira'),
      },
      {
        ...islet,
        label: skyLabels.islet,
        isActive: () => !progressStore.getState().kept.includes(ISLET_KEEPSAKE),
        run: () => this.openIslet(),
      },
      {
        x: BOAT.x + 40,
        y: BOAT.y - 14,
        label: clockLabels.climb,
        isActive: () => step() === 'told',
        run: async () => this.leaveTo('Horava'),
      },
      {
        x: spawn.x,
        y: spawn.y + 34,
        label: skyLabels.leave,
        run: async () => this.leaveTo('Brasaforte'),
      },
    ];
  }

  protected tick(deltaMs: number): void {
    this.partner?.update(deltaMs, this.followed, []);
    this.growlTarget = this.partner?.villager;
    if (step() === 'unseen' && !this.isBusy) void this.judge();
  }

  private speechOf(id: string): ((usual: () => Promise<void>) => Promise<void>) | undefined {
    if (id === 'conselho')
      return () => this.tellOn(step() === 'told' ? councilThanks : councilTalks);
    if (id !== 'rabiola') return undefined;
    return () =>
      this.tellOn(
        step() === 'judged'
          ? rabiolaTalks.first
          : step() === 'told'
            ? rabiolaTalks.told
            : rabiolaTalks.after,
      );
  }

  private async tellOn(lines: readonly DialogueLine[]): Promise<void> {
    await this.tell(lines);
    sessionStore.setState({ phase: 'playing' });
  }

  /** Dez segundos em Altoraio, e já é réu. */
  private async judge(): Promise<void> {
    this.isBusy = true;
    const { hero, partner } = this;
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(700);
    const captain = this.villagerOf('biruta');
    const home = captain && { x: captain.x, y: captain.y };
    playSound('warn');
    await captain?.walkTo({ x: hero.x + 40, y: hero.y - 4 });
    captain?.lookAt(hero);
    hero.face('right');
    await this.tell(arrest);
    sessionStore.setState({ phase: 'cutscene' });
    this.cameras.main.fadeOut(500, 13, 10, 34);
    await this.wait(700);
    if (home) captain?.settleAt(home);
    const { dock, lawyer } = ALTORAIO;
    hero.setPosition(dock.x, dock.y + 26).face('up');
    partner?.hold(true);
    partner?.villager.settleAt({ x: lawyer.x + 26, y: lawyer.y + 34 });
    partner?.villager.face('up');
    this.hound?.settleAt({ x: dock.x - 60, y: dock.y + 42 });
    this.safeGround = { x: dock.x, y: dock.y + 26 };
    this.focus = { x: dock.x, y: dock.y - 40 };
    this.cameras.main.fadeIn(600, 13, 10, 34);
    await this.wait(1000);
    playSound('stomp');
    this.cameras.main.shake(160, 0.004);
    await this.tell(trial.charge);
    await this.tell(trial.steps);
    sessionStore.setState({ phase: 'cutscene' });
    const naya = partner?.villager;
    await naya?.walkTo(lawyer);
    naya?.face('up');
    await this.tell(trial.defense.slice(0, 3));
    sessionStore.setState({ phase: 'cutscene' });
    // Ela anda de um lado para o outro. É muito boa nisso.
    await naya?.walkTo({ x: dock.x - 44, y: lawyer.y });
    naya?.face('up');
    await this.tell(trial.defense.slice(3, 4));
    sessionStore.setState({ phase: 'cutscene' });
    // Ninguém tinha falado do casaco. O jogo não comenta.
    await this.wait(900);
    await this.tell(trial.defense.slice(4));
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(700);
    await this.tell(trial.verdict);
    playSound('notice');
    await this.tell(trial.wins);
    partner?.hold(false);
    progressStore.setState({ altoraio: 'judged' });
    this.reward(120);
    this.focus = undefined;
    sessionStore.setState({ phase: 'playing' });
    this.isBusy = false;
  }

  /** Cem anos de cartas para a mesma pessoa. Dá para parar quando quiser. */
  private async readLetters(): Promise<void> {
    setMuffled(true);
    for (const [i, text] of LETTERS.entries()) {
      playSound('select');
      const isLast = i === LETTERS.length - 1;
      const answer = await this.choose(
        { speaker: '', text: `“${text}”` },
        isLast ? [letterChoice.stop] : [letterChoice.more, letterChoice.stop],
      );
      if (isLast) await this.tell([{ speaker: '', text: letterChoice.end }]);
      if (answer === 1) break;
    }
    setMuffled(false);
    if (step() !== 'judged') {
      sessionStore.setState({ phase: 'playing' });
      return;
    }
    progressStore.setState({ altoraio: 'letters' });
    this.interactions = [...this.interactions, this.addVillager(beirinha, () => this.talkToGirl())];
    this.reward(90);
    await this.tellOn(rabiolaTalks.after);
  }

  private async talkToGirl(): Promise<void> {
    if (step() === 'met') return this.tellOn(girlTalks.again);
    await this.tell(girlTalks.before.slice(0, 2));
    sessionStore.setState({ phase: 'cutscene' });
    // Lá embaixo, alguma coisa enorme passa.
    playSound('gate');
    this.cameras.main.shake(1100, 0.007);
    this.cameras.main.flash(160, 232, 251, 255);
    await this.wait(1200);
    await this.tell(girlTalks.before.slice(2));
    progressStore.setState({ altoraio: 'met' });
    sessionStore.setState({ phase: 'playing' });
    showNotice('Queda livre', 'Pule da beira da ilha, atrás do dragão.');
  }

  private async openIslet(): Promise<void> {
    playSound('shimmer');
    await this.talk('', [isletFind]);
    progressStore.setState(({ kept }) => ({ kept: [...kept, ISLET_KEEPSAKE] }));
    this.reward(260);
  }

  /** Caiu fora de tudo: uma pipa pesca o jogador e o devolve. */
  private async blowBack(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    const { hero, safeGround } = this;
    playSound('fall');
    this.tweens.add({
      targets: hero,
      y: hero.y + 70,
      alpha: 0,
      duration: 520,
      ease: 'Quad.easeIn',
    });
    await this.wait(620);
    hero.setPosition(safeGround.x, safeGround.y).setAlpha(1);
    addPulse(this, hero.x, hero.y - 14, { radius: 60, depth: this.front });
    playSound('roll');
    sessionStore.setState({ phase: 'playing' });
  }

  /** Pipas de verdade, sempre no ar. */
  private flyKites(): void {
    for (let i = 0; i < 9; i++) {
      const x = 120 + ((i * 263) % 1000);
      const y = 120 + ((i * 149) % 520);
      const kite = this.add
        .image(x, y, skyArt('kites'), i % KITE_COUNT)
        .setDepth(this.front - 2)
        .setAlpha(0.9);
      this.tweens.add({
        targets: kite,
        x: x + 60,
        y: y - 34,
        angle: { from: -12, to: 14 },
        duration: 2600 + i * 230,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  private blowClouds(): void {
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: -40, max: 480 },
        y: { min: 0, max: 270 },
        speedX: { min: 60, max: 150 },
        speedY: { min: -8, max: 8 },
        lifespan: { min: 1600, max: 3200 },
        alpha: { values: [0, 0.6, 0] },
        scaleX: { min: 4, max: 12 },
        scaleY: 1,
        tint: [0xffffff, 0xc0c0e2],
        frequency: 90,
        advance: 3000,
      })
      .setScrollFactor(0)
      .setDepth(this.front - 1) satisfies Phaser.GameObjects.GameObject;
  }
}
