import * as Phaser from 'phaser';
import { type Blessing, blessings } from '@/content/blessings';
import { classes } from '@/content/classes';
import { GUIDE, guideArrives } from '@/content/dialogues/chapterOne';
import {
  goddessAsksClass,
  goddessAsksLook,
  goddessAsksName,
  goddessAwakening,
  goddessOffersBlessing,
  goddessOffersGuide,
  goddessSaysFarewell,
} from '@/content/dialogues/goddessAwakening';
import { guideName, guides } from '@/content/guides';
import { races } from '@/content/races';
import { sceneSongs } from '@/content/songs';
import { type Choice, toChoice } from '@/core/character/types';
import { keepInside, keepOutside } from '@/core/movement/ellipse';
import { setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { commands } from '@/shared/commands';
import { GAME_WIDTH } from '@/shared/display';
import { choiceStore } from '@/shared/stores/choiceStore';
import { playerStore } from '@/shared/stores/playerStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { heroVitals } from '../combat/heroVitals';
import { DAWN } from '../effects/dawn';
import { AETHER, addGlow, addPulse } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import {
  AltarRing,
  blessingSymbol,
  guideOffering,
  type Offering,
  statueOf,
  weaponOf,
} from '../entities/AltarRing';
import { Goddess } from '../entities/Goddess';
import { Guide } from '../entities/Guide';
import { Hero } from '../entities/Hero';
import { playerBody } from '../entities/heroBody';
import { askLook, cancelAskLook } from '../systems/askLook';
import { askName, cancelAskName } from '../systems/askName';
import { forgetTips } from '../systems/Companion';
import { MoveInput } from '../systems/MoveInput';
import { cancelDialogue, playDialogue } from '../systems/playDialogue';
import {
  altarSpots,
  BRAZIERS,
  COLUMNS,
  GODDESS,
  OBSTACLES,
  SOUL_START,
  STAR,
  WALKABLE,
  WORLD,
} from './sanctuaryLayout';

const key = (name: string) => `sanctuary-${name}`;
const IMAGES = ['void', 'island', 'column', 'column-broken', 'brazier'] as const;
const FLAME = key('flame');
/** Enquadra a deusa inteira e a alma acima da caixa de fala. */
const INTRO_SCROLL_Y = 52;
const CAMERA_OFFSET_Y = -12;
/** Desce a câmera para a caixa de fala não cobrir os altares da frente. */
const CAMERA_OFFSET_ALTARS = 36;
const FRONT = WORLD.height * 2;
/** Em statues.png cada linha é uma raça: a coluna 0 é sem classe e as outras são as classes. */
const STATUE_COLUMNS = classes.length + 1;

/** Abertura: a deusa acorda a alma, que escolhe nos altares quem será e diz seu nome. */
export class SanctuaryScene extends Phaser.Scene {
  private hero!: Hero;
  private heroGlow!: Phaser.GameObjects.Image;
  private heroShadow!: Phaser.GameObjects.Ellipse;
  private goddess!: Goddess;
  private guide: Guide | undefined;
  private goddessGlow!: Phaser.GameObjects.Image;
  private altars!: AltarRing;
  private choices: readonly Choice[] = [];
  private finishChoice?: (index: number) => void;
  private moveInput!: MoveInput;
  private cameraOffsetY = CAMERA_OFFSET_Y;
  /** Posição do jogador em pixels inteiros: seguir o valor fracionário faria a câmera tremer. */
  private readonly cameraTarget = new Phaser.Math.Vector2();

  constructor() {
    super('Sanctuary');
  }

  preload(): void {
    Goddess.preload(this);
    AltarRing.preload(this);
    Guide.preload(this);
    for (const name of IMAGES) this.load.image(key(name), `assets/sanctuary/${name}.png`);
    this.load.spritesheet(FLAME, 'assets/sanctuary/flame.png', { frameWidth: 20, frameHeight: 26 });
  }

  create(): void {
    Goddess.createAnimations(this);
    this.add.image(0, 0, key('void')).setOrigin(0).setScrollFactor(0);
    this.add.image(0, 0, key('island')).setOrigin(0);
    this.createProps();
    this.createCharacters();
    this.createStarDust();
    this.moveInput = new MoveInput(this);
    this.guide = undefined;
    setSceneSong(sceneSongs.Sanctuary);

    this.cameraOffsetY = CAMERA_OFFSET_Y;
    playerStore.setState({ race: null, job: null, blessing: null, name: null, look: null });
    const offConfirm = commands.on('choice:confirm', () => this.confirmChoice());
    const cleanUp = () => {
      offConfirm();
      cancelDialogue();
      cancelAskName();
      cancelAskLook();
      choiceStore.setState({ option: null });
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanUp);
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanUp);
    void this.playStory();
  }

  override update(time: number, delta: number): void {
    const playing = sessionStore.getState().phase === 'playing';
    if (playing) this.movePlayer(delta);
    const x = Math.round(this.hero.x);
    const y = Math.round(this.hero.y);
    this.hero.setDepth(y);
    this.heroShadow.setPosition(x, y);
    this.heroGlow.setPosition(x, y - 12);
    this.cameraTarget.set(x, y + Math.round(this.cameraOffsetY));

    this.guide?.update(delta, this.hero);

    const near = this.altars.update(this.hero, time);
    const option = (playing && this.choices[near]) || null;
    if (choiceStore.getState().option !== option) choiceStore.setState({ option });
  }

  private movePlayer(delta: number): void {
    const input = this.moveInput.read();
    this.hero.move(input.x, input.y, delta);
    let position = keepInside(this.hero, WALKABLE);
    for (const obstacle of [...OBSTACLES, ...this.altars.obstacles])
      position = keepOutside(position, obstacle);
    this.hero.setPosition(position.x, position.y);
  }

  private async playStory(): Promise<void> {
    this.raiseAltars(races.map((_, row) => statueOf(row, 0, STATUE_COLUMNS)));
    await this.playAwakening();
    const race = await this.choose(races, races.map(toChoice));
    playerStore.setState({ race });
    await this.becomeAtStar({ body: playerBody(this) });

    // As estátuas das classes já aparecem com a raça escolhida.
    const row = races.findIndex(({ id }) => id === race.id);
    this.raiseAltars(
      classes.map((_, column) => ({
        ...statueOf(row, column + 1, STATUE_COLUMNS),
        dormant: weaponOf(column),
      })),
    );
    this.moveCamera(CAMERA_OFFSET_ALTARS);
    await playDialogue(goddessAsksClass);
    this.moveCamera(CAMERA_OFFSET_Y);
    const job = await this.choose(classes, classes.map(toChoice));
    playerStore.setState({ job });
    await this.becomeAtStar({ body: playerBody(this) });

    await playDialogue(goddessAsksLook);
    const look = await askLook();
    playerStore.setState({ look });
    await this.becomeAtStar({ body: playerBody(this) });

    this.raiseAltars(blessings.map((_, index) => blessingSymbol(index)));
    await playDialogue(goddessOffersBlessing);
    const blessing = await this.choose(blessings, blessings);
    await this.becomeAtStar({ blessing });
    playerStore.setState({ blessing });

    await playDialogue(goddessAsksName);
    const name = await askName();
    playerStore.setState({ name });
    const guide = await this.chooseGuide();
    await playDialogue(goddessSaysFarewell(name, race.name, job.name));
    await this.leaveForAurora(guide);
  }

  /** Última dádiva: um bichinho para o começo da jornada. */
  private async chooseGuide(): Promise<string> {
    this.raiseAltars(guides.map((_, row) => guideOffering(row)));
    await playDialogue(goddessOffersGuide);
    const kind = await this.choose(guides, guides);
    await this.becomeAtStar({});
    this.guide = new Guide(this, kind, this.hero);
    this.guide.comeTo(this.hero);
    playSound('shimmer');
    await this.wait(900);
    await playDialogue(
      guideArrives.map(({ speaker, text }) => ({
        speaker: speaker === GUIDE ? guideName(kind) : speaker,
        text,
      })),
    );
    return kind.id;
  }

  /** A luz da estrela cresce até cobrir tudo, e o jogador acorda na vila. */
  private async leaveForAurora(guide: string): Promise<void> {
    addPulse(this, STAR.x, STAR.y - 14, { radius: 180, depth: FRONT });
    this.cameras.main.fadeOut(1300, ...DAWN);
    await this.wait(1400);
    heroVitals.begin();
    forgetTips();
    progressStore.setState({ guide });
    this.scene.start('Village', { arrival: 'born' });
  }

  private raiseAltars(offerings: readonly Offering[]): void {
    this.altars.raise(altarSpots(offerings.length), offerings);
  }

  private async playAwakening(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    const camera = this.cameras.main;
    camera.setBounds(0, 0, WORLD.width, WORLD.height);
    camera.setScroll((WORLD.width - GAME_WIDTH) / 2, INTRO_SCROLL_Y);
    // A abertura termina numa luz branca, e é dela que a alma acorda.
    camera.fadeIn(1800, 255, 255, 255);

    await this.wait(2000);
    this.goddess.wake();
    addPulse(this, GODDESS.x, GODDESS.y - 76, { radius: 150, depth: GODDESS.y - 1 });
    this.tweens.add({ targets: this.goddessGlow, alpha: 0.42, duration: 900 });
    await this.wait(1000);
    await playDialogue(goddessAwakening);

    camera.pan(this.cameraTarget.x, this.cameraTarget.y, 1000, 'Sine.easeInOut');
    camera.once(Phaser.Cameras.Scene2D.Events.PAN_COMPLETE, () =>
      camera.startFollow(this.cameraTarget, true),
    );
    await this.wait(1100);
  }

  /** Desperta os altares e espera o jogador escolher em um deles. */
  private async choose<T>(options: readonly T[], choices: readonly Choice[]): Promise<T> {
    await this.altars.awaken();
    this.choices = choices;
    sessionStore.setState({ phase: 'playing' });
    const index = await new Promise<number>((resolve) => {
      this.finishChoice = resolve;
    });
    this.choices = [];
    choiceStore.setState({ option: null });
    sessionStore.setState({ phase: 'cutscene' });
    const chosen = options[index];
    if (chosen === undefined) throw new Error(`Não existe a escolha ${index}`);
    return chosen;
  }

  private confirmChoice(): void {
    const { option } = choiceStore.getState();
    if (!option) return;
    this.finishChoice?.(this.choices.indexOf(option));
    this.finishChoice = undefined;
  }

  /** Leva o jogador até a estrela do chão e o transforma em uma onda de luz. */
  private async becomeAtStar({
    body,
    blessing,
  }: {
    body?: string;
    blessing?: Blessing;
  }): Promise<void> {
    await this.altars.dismiss();
    await this.hero.walkTo(STAR.x, STAR.y);
    this.hero.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    await this.wait(260);
    addPulse(this, STAR.x, STAR.y - 14, { radius: 110, depth: FRONT, color: blessing?.color });
    if (body) this.hero.wearBody(body);
    if (blessing) {
      this.heroGlow.setTint(blessing.color).setAlpha(0.45);
      this.hero.speedFactor = blessing.moveSpeed ?? 1;
    }
    await this.wait(160);
    this.hero.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    await this.wait(700);
  }

  private moveCamera(offsetY: number): void {
    this.tweens.add({
      targets: this,
      cameraOffsetY: offsetY,
      duration: 700,
      ease: 'Sine.easeInOut',
    });
  }

  private wait(ms: number): Promise<void> {
    return new Promise((resolve) => {
      this.time.delayedCall(ms, () => resolve());
    });
  }

  private createProps(): void {
    this.anims.create({
      key: FLAME,
      frames: this.anims.generateFrameNumbers(FLAME, {}),
      frameRate: 10,
      repeat: -1,
    });
    for (const { x, y, broken } of COLUMNS) {
      this.add
        .image(x, y, key(broken ? 'column-broken' : 'column'))
        .setOrigin(0.5, 1)
        .setDepth(y);
    }
    BRAZIERS.forEach(({ x, y }, index) => {
      addGlow(this, x, y - 32, { radius: 56, alpha: 0.34, depth: y - 1 });
      this.add.image(x, y, key('brazier')).setOrigin(0.5, 1).setDepth(y);
      this.add
        .sprite(x, y - 26, FLAME)
        .setOrigin(0.5, 1)
        .setDepth(y + 1)
        .play({ key: FLAME, startFrame: (index * 3) % 8 });
    });
    this.altars = new AltarRing(this);
  }

  private createCharacters(): void {
    this.add.ellipse(GODDESS.x, 183, 44, 9, 0x0d0a22, 0.4);
    this.goddessGlow = addGlow(this, GODDESS.x, GODDESS.y - 76, {
      radius: 130,
      alpha: 0.16,
      depth: GODDESS.y - 1,
    });
    this.goddess = new Goddess(this, GODDESS.x, GODDESS.y).setDepth(GODDESS.y);

    const { x, y } = SOUL_START;
    this.heroGlow = addGlow(this, x, y, { radius: 44, alpha: 0.3, depth: 1 });
    this.heroShadow = this.add.ellipse(x, y, 15, 5, 0x0d0a22, 0.55).setDepth(2);
    this.hero = new Hero(this, x, y);
    this.hero.face('up');
  }

  private createStarDust(): void {
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: 0, max: WORLD.width },
        y: { min: 0, max: WORLD.height },
        speedX: { min: -4, max: 4 },
        speedY: { min: -16, max: -5 },
        lifespan: { min: 2500, max: 5000 },
        alpha: { values: [0, 1, 0.5, 0] },
        tint: [AETHER, 0xffe2a0, 0xffffff],
        frequency: 40,
        advance: 5000,
      })
      .setDepth(FRONT);
  }
}
