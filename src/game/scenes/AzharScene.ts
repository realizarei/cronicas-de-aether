import type * as Phaser from 'phaser';
import { azharLabels, azharTalks, splinterNames } from '@/content/dialogues/azhar';
import {
  AZHAR,
  AZHAR_PROPS,
  SPLINTERS,
  type Splinter,
  WIND_ROCKS,
  WINDY,
} from '@/content/maps/azhar';
import type { Point } from '@/core/movement/ellipse';
import { setHeat } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { playerStore } from '@/shared/stores/playerStore';
import { progressStore, pullSplinter } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { Storm } from '../ambarra/Storm';
import { azharArt, STONE_COLORS } from '../azhar/art';
import { Gaze } from '../azhar/Gaze';
import { Hands } from '../azhar/Hands';
import { Pain } from '../azhar/Pain';
import { RockSlide } from '../azhar/RockSlide';
import { Thorn } from '../azhar/Thorn';
import { floatText, playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { AdventureScene, type Arrival } from './AdventureScene';
import { driftOnAzhar, isOffAzhar, remaining, resolveAzharCollision } from './azharLayout';

const BAR = 'Dor de Azhar';
const SKY_HEIGHT = 760;
const EYE = { shut: 0, narrow: 1, open: 2, calm: 3 };
/** A bênção de Ameth segura quem anda no vento. */
const PUSH = 0.55;
const FALL_DAMAGE = 28;
const LEE_REACH = 70;
/** Tempo entre um tapa e outro perto de cada farpa. */
const SLAPS: Record<Splinter['id'], number> = { mao: 2900, ombro: 2350, testa: 3600 };
const GAZE_REST = 1500;
const POOL_MS = 22000;
const XP = 420;
const done = () => progressStore.getState().splinters;

/** Azhar de pé: a subida da palma até o olho, tirando o que dói, antes que a cidade caia. */
export class AzharScene extends AdventureScene {
  protected readonly area = AZHAR;
  protected override readonly respawn = 'Azhar';
  private thorns: Thorn[] = [];
  private gates = new Map<string, Phaser.GameObjects.Image>();
  private eyes: Phaser.GameObjects.Sprite[] = [];
  private hands!: Hands;
  private rocks!: RockSlide;
  private gaze!: Gaze;
  private pain!: Pain;
  private storm!: Storm;
  private isWindy = false;
  private isDrifting = false;
  private hasWarned = false;
  private haven: Point = AZHAR.spawn;
  private poolRest = 0;

  constructor() {
    super('Azhar');
  }

  override preload(): void {
    super.preload();
    const kinds = [
      'body',
      'sky',
      'splinter',
      'splinter-broken',
      'boulder',
      'hand',
      'curtain',
      'skyline',
      'mini-a',
      'mini-b',
      'mini-c',
      ...AZHAR_PROPS.map(({ kind }) => kind),
    ];
    for (const kind of new Set(kinds)) this.load.image(azharArt(kind), `assets/azhar/${kind}.png`);
    this.load.spritesheet(azharArt('eye'), 'assets/azhar/eye.png', {
      frameWidth: 176,
      frameHeight: 96,
    });
  }

  protected spawnPoint(_arrival: Arrival): Point {
    return remaining(done())[0]?.start ?? AZHAR.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return this.isDrifting ? driftOnAzhar(point, done()) : resolveAzharCollision(point, done());
  }

  /** Tiros voam por cima do vazio e param só na pedra em pé. */
  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return this.thorns.filter(({ splinter }) => splinter.id === this.current?.id);
  }

  /** A farpa da vez. */
  private get current(): Splinter | undefined {
    return remaining(done())[0];
  }

  protected buildWorld(): void {
    this.isWindy = false;
    this.isDrifting = false;
    this.hasWarned = false;
    this.poolRest = 0;
    this.haven = { x: this.hero.x, y: this.hero.y };
    const hideBar = () => bossStore.setState({ name: null, intro: null });
    hideBar();
    this.events.once('shutdown', hideBar);
    this.paintBackdrop();
    this.hands = new Hands(this, this.controller);
    this.rocks = new RockSlide(this, this.controller);
    this.gaze = new Gaze(this, this.controller, this.front);
    this.storm = new Storm(this, WIND_ROCKS, this.front, () => this.explainWind());
    this.pain = new Pain(this, this.front, (line) => this.bark([line]));
    this.thorns = SPLINTERS.map(
      (splinter) =>
        new Thorn(
          this,
          splinter,
          done().includes(splinter.id),
          (damage) =>
            bossStore.setState(({ health }) => ({ health: Math.max(0, health - damage) })),
          () => void this.relieve(splinter),
        ),
    );
    this.gates.clear();
    for (const { id, gate } of remaining(done()))
      if (gate)
        this.gates.set(
          id,
          this.add
            .image(gate.x, gate.y + 12, azharArt('curtain'))
            .setOrigin(0.5, 1)
            .setDepth(gate.y),
        );
    this.interactions = [
      {
        x: AZHAR.pool.x,
        y: AZHAR.pool.y + 24,
        label: azharLabels.drink,
        isActive: () => this.poolRest <= 0,
        run: async () => this.drink(),
      },
    ];
    this.createAir();
    this.time.delayedCall(700, () => void this.wake());
  }

  protected tick(deltaMs: number): void {
    const { current } = this;
    this.poolRest = Math.max(0, this.poolRest - deltaMs);
    const near = current && Math.hypot(this.hero.x - current.x, this.hero.y - current.y) < 250;
    this.hands.update(deltaMs, near ? SLAPS[current.id] : null);
    this.rocks.update(deltaMs);
    this.pain.update(deltaMs);
    const isByEye = current?.id === 'testa' && this.hero.y < 884 && this.hero.x > 376;
    this.gaze.update(deltaMs, isByEye ? GAZE_REST : null);
    this.focus = isByEye
      ? { x: 420 + (this.hero.x - 480) * 0.5, y: 736 + (this.hero.y - 790) * 0.6 }
      : undefined;
    // O olho ferido fica fechado em volta da farpa; o outro vigia.
    this.eyes.forEach((eye, i) => {
      eye.setFrame(i ? EYE.shut : isByEye ? EYE.open : EYE.narrow);
    });
    this.blow(deltaMs);
  }

  private paintBackdrop(): void {
    const { width, height } = this.scale;
    const rate = (length: number, seen: number, whole: number) => (length - seen) / (whole - seen);
    this.add
      .image(0, 0, azharArt('sky'))
      .setOrigin(0)
      .setScrollFactor(
        rate(AZHAR.width, width, AZHAR.width),
        rate(SKY_HEIGHT, height, AZHAR.height),
      )
      .setDepth(-2);
    this.add.image(0, 0, azharArt('body')).setOrigin(0).setDepth(0);
    this.eyes = AZHAR.eyes.map(({ x, y }) =>
      this.add.sprite(x, y, azharArt('eye'), EYE.narrow).setDepth(0.5),
    );
    const scar = addGlow(this, AZHAR.scar.x, AZHAR.scar.y, {
      radius: 130,
      alpha: 0.4,
      depth: 0.6,
      color: 0xffa045,
    });
    this.tweens.add({ targets: scar, alpha: 0.75, duration: 1300, yoyo: true, repeat: -1 });
    for (const { kind, x, y } of AZHAR_PROPS)
      this.add
        .image(x, y, azharArt(kind))
        .setOrigin(0.5, 1)
        .setDepth(kind === 'pool' ? 1 : y);
  }

  /** Azhar fala antes de tudo começar. */
  private async wake(): Promise<void> {
    // Quem fechou o jogo depois da última farpa continua dali, sem uma luta vazia.
    if (progressStore.getState().azhar === 'calm') {
      this.scene.start('Ambarra', { arrival: 'lowered' });
      return;
    }
    if (!remaining(done()).length) {
      sessionStore.setState({ phase: 'cutscene' });
      return this.finish();
    }
    const firstTime = progressStore.getState().azhar === 'asleep';
    sessionStore.setState({ phase: 'cutscene' });
    this.cameras.main.shake(900, 0.007);
    playSound('gate');
    if (firstTime) {
      this.focus = { x: AZHAR.face.x, y: 700 };
      await this.wait(3000);
      for (const eye of this.eyes) eye.setFrame(EYE.open);
      playSound('heart');
      await this.wait(900);
    }
    await this.say(firstTime ? azharTalks.rise : azharTalks.again);
    this.focus = undefined;
    if (firstTime) await this.wait(2600);
    const health = remaining(done()).reduce((sum, splinter) => sum + splinter.health, 0);
    const maxHealth = SPLINTERS.reduce((sum, splinter) => sum + splinter.health, 0);
    bossStore.setState({ name: BAR, health, maxHealth });
    progressStore.setState({ azhar: 'climbing' });
    setHeat(done().length);
    sessionStore.setState({ phase: 'playing' });
    if (firstTime)
      showNotice('A cidade está balançando', 'Tire a farpa antes que a barra roxa acabe.');
  }

  private drink(): void {
    this.poolRest = POOL_MS;
    heroVitals.restore();
    playSound('heal');
    addPulse(this, AZHAR.pool.x, AZHAR.pool.y, { radius: 90, depth: this.front });
    playSparks(
      this,
      { x: this.hero.x, y: this.hero.y - 14 },
      [0xffffff, 0xc9fff6, 0x6ee0e6],
      20,
      this.front,
    );
  }

  // Vento.

  private blow(deltaMs: number): void {
    const { y } = this.hero;
    const inside = y > WINDY.top && y < WINDY.bottom;
    if (!inside) {
      if (this.isWindy) this.storm.hush();
      this.isWindy = false;
      this.isDrifting = false;
      if (!isOffAzhar(this.hero)) this.haven = { x: this.hero.x, y };
      return;
    }
    this.isWindy = true;
    const shelter = WIND_ROCKS.find(
      (rock) => Math.hypot(rock.x - this.hero.x, rock.y - y) < LEE_REACH,
    );
    if (shelter) this.haven = { x: shelter.x, y: shelter.y + 16 };
    const push = this.storm.update(deltaMs, this.hero) * PUSH;
    this.isDrifting = push !== 0;
    if (!push) return;
    const spot = driftOnAzhar({ x: this.hero.x + push, y }, done());
    this.hero.setPosition(spot.x, spot.y);
    if (isOffAzhar(this.hero)) void this.plunge();
  }

  private explainWind(): void {
    if (this.hasWarned) return;
    this.hasWarned = true;
    showNotice('Vento!', 'Fique no círculo azul, atrás de uma pedra.');
  }

  /** Caiu do braço: uma lufada devolve o jogador ao último lugar firme. */
  private async plunge(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    this.isDrifting = false;
    playSound('fall');
    this.tweens.add({
      targets: this.hero,
      y: this.hero.y + 130,
      scale: 0.35,
      alpha: 0,
      duration: 700,
      ease: 'Quad.easeIn',
    });
    this.cameras.main.fadeOut(650, 255, 217, 160);
    await this.wait(750);
    // A queda machuca, mas não mata.
    const damage = Math.min(FALL_DAMAGE, heroVitals.health - 1);
    const taken = damage > 0 ? heroVitals.hurt(damage) : 0;
    const { x, y } = resolveAzharCollision(this.haven, done());
    this.hero.setScale(1).setAlpha(1).setPosition(x, y).face('up');
    this.shots.clear();
    this.cameras.main.fadeIn(380, 255, 217, 160);
    floatText(this, { x, y: y - 34 }, `-${taken}`, '#ff8a7a');
    await this.wait(300);
    sessionStore.setState({ phase: 'playing' });
  }

  // Farpas.

  private async relieve({ id, gate }: Splinter): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    this.hands.clear();
    this.rocks.clear();
    this.gaze.clear();
    this.shots.clear();
    pullSplinter(id);
    this.pain.soothe();
    setHeat(done().length);
    this.barks.hush();
    this.cameras.main.shake(900, 0.008);
    this.cameras.main.flash(300, 201, 184, 255);
    await this.wait(1100);
    await this.say(azharTalks[id]);
    if (!gate) {
      await this.finish();
      return;
    }
    const curtain = this.gates.get(id);
    this.gates.delete(id);
    this.focus = { x: gate.x, y: gate.y };
    await this.wait(900);
    playSound('sink');
    this.tweens.add({ targets: curtain, alpha: 0, scaleX: 0.2, duration: 700 });
    playSparks(this, { x: gate.x, y: gate.y - 30 }, STONE_COLORS, 40, this.front);
    await this.wait(900);
    curtain?.destroy();
    this.focus = undefined;
    heroVitals.heal(heroVitals.stats.maxHealth * 0.4);
    await this.wait(500);
    sessionStore.setState({ phase: 'playing' });
    showNotice(splinterNames[id].title, splinterNames[id].text);
  }

  /** Sem dor, ele reconhece o passo do herói e se deita de novo. */
  private async finish(): Promise<void> {
    bossStore.setState({ name: null });
    this.pain.hide();
    for (const eye of this.eyes) eye.setFrame(EYE.shut);
    this.focus = { x: AZHAR.face.x, y: 640 };
    await this.wait(2200);
    for (const eye of this.eyes) eye.setFrame(EYE.calm);
    playSound('shimmer');
    for (const { x, y } of AZHAR.eyes)
      addPulse(this, x, y, { radius: 130, depth: this.front, color: 0xa6f0dc });
    await this.wait(900);
    await this.say(azharTalks.recognize);
    await this.wait(800);
    await this.talk(playerStore.getState().name ?? 'Você', [azharTalks.answer]);
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(700);
    await this.say(azharTalks.nothing);
    await this.wait(700);
    await this.say(azharTalks.lieDown);
    this.reward(XP);
    progressStore.setState({ azhar: 'calm' });
    // O prêmio: a luz que sobrou das farpas entra no golpe de quem as arrancou.
    const { hero } = this;
    playSound('skill');
    for (const radius of [50, 90, 140])
      addPulse(this, hero.x, hero.y - 14, { radius, depth: this.front });
    showNotice('Golpe do Sol', 'Segure o golpe pesado até a luz estourar.');
    await this.wait(4200);
    playSound('gate');
    this.cameras.main.shake(2600, 0.005);
    for (const x of [140, 340, 540]) playSparks(this, { x, y: 640 }, STONE_COLORS, 30, this.front);
    await this.wait(700);
    this.cameras.main.fadeOut(1900, 255, 240, 200);
    await this.wait(2100);
    this.scene.start('Ambarra', { arrival: 'lowered' });
  }

  private async say(lines: readonly string[]): Promise<void> {
    await this.talk('Azhar', lines);
    sessionStore.setState({ phase: 'cutscene' });
  }

  /** Areia escorrendo do corpo e nuvens passando. */
  private createAir(): void {
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: 0, max: AZHAR.width },
        y: { min: 300, max: AZHAR.height },
        speedY: { min: 40, max: 110 },
        speedX: { min: -8, max: 14 },
        lifespan: { min: 1600, max: 3200 },
        alpha: { values: [0, 0.8, 0] },
        scale: { min: 1, max: 2 },
        tint: STONE_COLORS,
        frequency: 18,
        advance: 3200,
      })
      .setDepth(this.front - 2);
  }
}
