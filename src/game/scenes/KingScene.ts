import type * as Phaser from 'phaser';
import { GUIDE, heStays, kingFight, wakeUp } from '@/content/dialogues/chapterOne';
import { KING, KING_FRAME, kingLines } from '@/content/king';
import { BELLY, MENHIRS, THRONE, THRONE_PROPS, THRONE_TREES } from '@/content/maps/throne';
import type { SongId } from '@/content/songs';
import {
  type Ellipse,
  keepInside,
  keepInsideAny,
  keepOutside,
  type Point,
} from '@/core/movement/ellipse';
import { prepareSong, setHeat, setMuffled, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore, score, seeksMushroom } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import { heroClass, heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { AETHER, addGlow, addPulse } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { BouncePad } from '../entities/BouncePad';
import { Belly } from '../king/Belly';
import { type Act, type Fight, GOO_COLORS, KING_ART } from '../king/fight';
import { Giant } from '../king/Giant';
import { Twins } from '../king/Twins';
import { AdventureScene, type Arrival } from './AdventureScene';

const forest = (kind: string) => `forest-${kind}`;
const SCENERY = [...THRONE_PROPS, ...THRONE_TREES];
/** Durante a luta a entrada fica fechada pela gosma. */
const RING: Ellipse = { ...THRONE.arena, ry: THRONE.arena.ry - 14 };
const BELLY_FLOOR: Ellipse = { ...BELLY.floor, x: BELLY.x + BELLY.floor.x };
const GATE = { x: THRONE.entrance.x, y: 170 };
const CENTER: Point = { x: THRONE.arena.x, y: THRONE.arena.y - 10 };
const LIFT = 'raizalta-pad-giant';
const DARK_GOO = [28, 42, 69] as const;

/** A luta contra o Rei Gosma: ele rola contra as pedras, engole o jogador e se parte em dois. */
export class KingScene extends AdventureScene {
  protected readonly area = THRONE;
  protected override readonly respawn = 'King';
  private act: (Act & { settle?(deltaMs: number): void }) | undefined;
  private fight!: Fight;
  /** Entre a queda do Rei e a luz, nenhuma música. */
  private isHushed = false;
  private place: 'open' | 'ring' | 'belly' = 'open';
  private lift: BouncePad | undefined;
  private gate!: Phaser.GameObjects.Image;

  constructor() {
    super('King');
  }

  override preload(): void {
    super.preload();
    for (const kind of ['goo-gate', ...new Set(SCENERY.map((prop) => prop.kind))])
      this.load.image(forest(kind), `assets/forest/${kind}.png`);
    this.load.image(LIFT, 'assets/raizalta/pad-giant.png');
    this.load.image('king-ground', 'assets/king/ground.png');
    for (const name of ['crown', 'belly', 'star-piece'])
      this.load.image(`king-${name}`, `assets/king/${name}.png`);
    const sheet = (key: string, file: string, frameWidth: number, frameHeight: number) =>
      this.load.spritesheet(key, `assets/king/${file}.png`, { frameWidth, frameHeight });
    sheet(KING_ART.king, 'king', KING_FRAME.width, KING_FRAME.height);
    sheet(KING_ART.twin, 'twin', KING_FRAME.width, KING_FRAME.height);
    sheet(KING_ART.heart, 'heart', 72, 80);
  }

  protected spawnPoint(arrival: Arrival): Point {
    return arrival === 'flown' ? THRONE.liftLanding : THRONE.spawn;
  }

  protected resolveCollision(point: Point): Point {
    if (this.place === 'belly') return keepInside(point, BELLY_FLOOR);
    let spot =
      this.place === 'ring'
        ? keepInside(point, RING)
        : keepInsideAny(point, [THRONE.arena, THRONE.entrance]);
    for (const { x, y } of MENHIRS) spot = keepOutside(spot, { x, y: y - 7, rx: 27, ry: 13 });
    return spot;
  }

  protected blocksShot(point: Point): boolean {
    const inside = keepInsideAny(point, [
      this.place === 'belly' ? BELLY_FLOOR : THRONE.arena,
      THRONE.entrance,
    ]);
    return Math.hypot(inside.x - point.x, inside.y - point.y) > 18;
  }

  protected targets(): readonly Target[] {
    return this.act?.targets() ?? [];
  }

  protected buildWorld(): void {
    this.act = undefined;
    this.place = 'open';
    this.isHushed = false;
    prepareSong('king');
    bossStore.setState({ name: null, intro: null });
    this.events.once('shutdown', () => bossStore.setState({ name: null, intro: null }));
    this.fight = {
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
    this.add.image(0, 0, 'king-ground').setOrigin(0);
    this.add.image(BELLY.x, 0, KING_ART.belly).setOrigin(0);
    for (const { kind, x, y } of SCENERY) {
      this.add.image(x, y, forest(kind)).setOrigin(0.5, 1).setDepth(y);
      if (kind.startsWith('mushroom'))
        addGlow(this, x, y - (kind === 'mushroom' ? 34 : 12), {
          radius: kind === 'mushroom' ? 46 : 28,
          alpha: 0.42,
          depth: y + 1,
          color: kind === 'mushroom' ? AETHER : 0xc27af0,
        });
    }
    this.gate = this.add
      .image(GATE.x, GATE.y, forest('goo-gate'))
      .setOrigin(0.5, 1)
      .setDepth(GATE.y)
      .setScale(1, 0)
      .setVisible(false);
    this.createParticles();
    this.lift = undefined;
    const { king, prologue } = progressStore.getState();
    if (king === 'defeated' && prologue === 'done') this.growLift();
  }

  protected tick(deltaMs: number): void {
    this.act?.update(deltaMs);
    if (this.place !== 'open') return;
    if (this.hero.y < THRONE.exitY) this.leaveTo('Forest', 'returned');
    const beaten = progressStore.getState().king === 'defeated';
    if (this.lift?.steppedBy(this.hero)) {
      this.lift.squash();
      this.flyTo('Raizalta');
    }
    if (!beaten && this.hero.y > THRONE.startY) void this.begin();
  }

  protected override settle(deltaMs: number): void {
    this.act?.settle?.(deltaMs);
  }

  /** O Rei cai no meio da clareira e a gosma fecha a saída. */
  protected override guideTarget(): Point | undefined {
    if (progressStore.getState().prologue === 'shadow') return THRONE.spawn;
    return seeksMushroom() ? THRONE.lift : undefined;
  }

  protected override get song(): SongId | undefined {
    return this.isHushed ? undefined : super.song;
  }

  private async begin(): Promise<void> {
    const firstTime = progressStore.getState().king !== 'met';
    sessionStore.setState({ phase: 'cutscene' });
    this.place = 'ring';
    this.companion?.stepAside();
    this.moveGate(1);
    this.hero.face('down');
    this.focus = { x: CENTER.x, y: CENTER.y - 34 };
    this.cameras.main.shake(700, 0.002);
    await this.wait(500);
    const giant = new Giant(this.fight, CENTER, () => void this.swallow(giant));
    this.act = giant;
    await new Promise<void>((resolve) => giant.fallFromSky(resolve));
    await this.wait(firstTime ? 700 : 250);
    if (firstTime) {
      giant.roar();
      this.cameras.main.shake(1300, 0.005);
      bossStore.setState({ intro: { name: KING.name, title: KING.title } });
      await this.wait(2600);
      bossStore.setState({ intro: null });
    }
    giant.calm();
    bossStore.setState({ name: KING.name, health: KING.health, maxHealth: KING.health });
    progressStore.setState({ king: 'met' });
    this.focus = undefined;
    sessionStore.setState({ phase: 'playing' });
  }

  private async swallow(giant: Giant): Promise<void> {
    if (!this.controller.alive) return;
    sessionStore.setState({ phase: 'cutscene' });
    const { x, y } = giant.mouth;
    this.hero.setAlpha(1);
    this.tweens.add({
      targets: this.hero,
      x,
      y: y + 6,
      scale: 0.2,
      angle: 540,
      duration: 480,
      ease: 'Quad.easeIn',
    });
    await this.wait(480);
    this.hero.setVisible(false);
    giant.calm();
    this.cameras.main.shake(260, 0.01);
    await this.wait(420);
    this.cameras.main.fadeOut(420, ...DARK_GOO);
    await this.wait(520);

    this.changeAct();
    heroVitals.heal(heroVitals.stats.maxHealth * KING.respite);
    this.place = 'belly';
    setHeat(1);
    setMuffled(true);
    this.hero.setScale(1).setAngle(0).setVisible(true);
    this.hero.setPosition(BELLY_FLOOR.x, BELLY_FLOOR.y + 72).face('up');
    this.showArea({ x: BELLY.x, y: 0, width: BELLY.width, height: BELLY.height });
    this.act = new Belly(this.fight, () => void this.burst());
    this.cameras.main.fadeIn(600, ...DARK_GOO);
    await this.wait(900);
    sessionStore.setState({ phase: 'playing' });
    this.callFromOutside();
  }

  /** De fora, no escuro que ele odeia, o guia não para de gritar. */
  private callFromOutside(): void {
    if (this.place !== 'belly') return;
    if (!this.barks.isBusy) this.bark([{ speaker: GUIDE, text: kingFight.inside }]);
    this.time.delayedCall(9000, () => this.callFromOutside());
  }

  /** O coração racha, a luz da Estrela escapa e o Rei explode por fora. */
  private async burst(): Promise<void> {
    if (!this.controller.alive) return;
    sessionStore.setState({ phase: 'cutscene' });
    const camera = this.cameras.main;
    const heart = { x: BELLY.x + BELLY.heart.x, y: BELLY.heart.y - 26 };
    this.focus = heart;
    camera.shake(1500, 0.008);
    for (let i = 0; i < 3; i++) {
      addPulse(this, heart.x, heart.y, { radius: 90 + i * 60, depth: this.front });
      playSparks(this, heart, [0xffffff, 0xa6f4ee, 0xff9f8f], 26, this.front);
      await this.wait(380);
    }
    camera.fadeOut(300, 255, 255, 255);
    await this.wait(420);

    this.changeAct();
    heroVitals.heal(heroVitals.stats.maxHealth * KING.respite);
    this.place = 'ring';
    setHeat(2);
    setMuffled(false);
    this.focus = undefined;
    this.hero.setPosition(CENTER.x, CENTER.y + 12).face('down');
    this.showArea({ x: 0, y: 0, width: THRONE.width, height: THRONE.height });
    this.act = new Twins(this.fight, CENTER, (at) => void this.win(at));
    camera.fadeIn(500, 255, 255, 255);
    camera.shake(600, 0.01);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const from = { x: CENTER.x + Math.cos(angle) * 40, y: CENTER.y + Math.sin(angle) * 26 };
      playSparks(this, from, GOO_COLORS, 22, this.front);
    }
    await this.wait(800);
    sessionStore.setState({ phase: 'playing' });
    this.bark([
      { speaker: GUIDE, text: kingFight.outside },
      { speaker: GUIDE, text: kingFight.twins },
    ]);
  }

  private async win(at: Point): Promise<void> {
    if (!this.controller.alive) return;
    sessionStore.setState({ phase: 'cutscene' });
    this.shots.clear();
    this.barks.hush();
    const isFirst = progressStore.getState().king !== 'defeated';
    this.focus = at;
    this.cameras.main.flash(500, 255, 255, 255);
    this.cameras.main.shake(700, 0.01);
    bossStore.setState({ health: 0 });
    playSparks(this, at, GOO_COLORS, 60, this.front);
    await this.wait(900);
    // Depois do último golpe, só o silêncio.
    this.isHushed = true;
    setSceneSong(this.song);
    bossStore.setState({ name: null });
    this.changeAct();
    const crown = this.add
      .image(at.x + 30, at.y - 120, KING_ART.crown)
      .setOrigin(0.5, 1)
      .setDepth(at.y + 4);
    this.tweens.add({
      targets: crown,
      y: at.y + 6,
      angle: 14,
      duration: 700,
      ease: 'Bounce.easeOut',
    });
    if (isFirst) this.revealStar({ x: at.x, y: at.y });
    await this.wait(1500);
    this.companion?.comeBack(this.hero);
    if (isFirst) {
      await this.tell(kingFight.points);
      score('guide', 51);
      score('hero', 49);
    }
    this.focus = undefined;
    sessionStore.setState({ phase: 'playing' });
  }

  private revealStar({ x, y }: Point): void {
    const star = this.add.image(x, y, KING_ART.star).setOrigin(0.5, 1).setDepth(y).setScale(0);
    const glow = addGlow(this, x, y - 28, { radius: 74, alpha: 0.7, depth: y + 1 });
    addPulse(this, x, y - 20, { radius: 130, depth: this.front });
    this.tweens.add({ targets: star, scale: 1, y: y - 12, duration: 900, ease: 'Back.easeOut' });
    this.tweens.add({
      targets: star,
      y: y - 17,
      delay: 900,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    let taken = false;
    this.interactions = [
      {
        x,
        y,
        label: 'Pegar o pedaço da Estrela',
        isActive: () => !taken,
        run: async () => {
          taken = true;
          await this.takeStar(star, glow);
        },
      },
    ];
  }

  private async takeStar(
    star: Phaser.GameObjects.Image,
    glow: Phaser.GameObjects.Image,
  ): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    this.hero.face('down');
    const above = { x: this.hero.x, y: this.hero.y - 40 };
    this.tweens.killTweensOf(star);
    star.setDepth(this.front);
    this.tweens.add({ targets: star, ...above, duration: 700, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: glow, x: above.x, y: above.y - 18, duration: 700 });
    await this.wait(900);
    await this.talk('Estrela Mãe', kingLines.star);
    sessionStore.setState({ phase: 'cutscene' });
    this.tweens.add({ targets: star, y: this.hero.y - 6, scale: 0, duration: 500 });
    this.tweens.add({ targets: glow, alpha: 0, delay: 400, duration: 700 });
    await this.wait(500);
    for (const radius of [70, 120, 190])
      addPulse(this, this.hero.x, this.hero.y - 14, { radius, depth: this.front });
    this.cameras.main.flash(400, 166, 244, 238);
    star.destroy();
    progressStore.setState({ king: 'defeated', prologue: 'shadow' });
    heroVitals.gainXp(KING.xp);
    await this.wait(1200);
    await this.remember('calling', [], wakeUp.calling);
    await this.tell(wakeUp.after);
    await this.wait(700);
    await this.stay();
    this.moveGate(0);
    this.place = 'open';
    sessionStore.setState({ phase: 'playing' });
    const { starSkill } = heroClass();
    showNotice(starSkill.name, `${starSkill.description} {Aperte [star]|Toque na estrela}.`);
  }

  /** A Deusa chama o guia de volta. Ele vai até a luz, para, e volta. */
  private async stay(): Promise<void> {
    const { companion, hero } = this;
    if (!companion) return;
    const spot = { x: hero.x + (hero.x < CENTER.x ? 84 : -84), y: hero.y + 4 };
    // Um facho dentro do outro, para a borda ficar macia.
    const beam = this.add.container(
      spot.x,
      spot.y,
      [74, 54, 36, 18].map((width) =>
        this.add.rectangle(0, 0, width, 340, 0xfff3cf, 0.11).setOrigin(0.5, 1).setBlendMode('ADD'),
      ),
    );
    beam.setDepth(this.front).setScale(0, 1);
    this.focus = { x: (hero.x + spot.x) / 2, y: hero.y - 44 };
    hero.face(spot.x > hero.x ? 'right' : 'left');
    const cinema = (active: boolean) =>
      cutsceneStore.setState({ active, canSkip: false, subtitle: null });
    cinema(true);
    const pool = addGlow(this, spot.x, spot.y, { radius: 70, alpha: 0, depth: 2, color: 0xfff3cf });
    playSound('shimmer');
    this.tweens.add({ targets: beam, scaleX: 1, duration: 900, ease: 'Sine.easeOut' });
    this.tweens.add({ targets: pool, alpha: 0.7, duration: 900 });
    await this.wait(1500);
    setSceneSong('campfire');
    cinema(false);
    await this.tell(heStays.light);
    cinema(true);
    await companion.guide.walkTo({ x: spot.x, y: spot.y });
    await this.wait(1900);
    await companion.guide.walkTo({ x: hero.x - 26, y: hero.y + 3 });
    await this.wait(300);
    cinema(false);
    await this.tell(heStays.back);
    this.tweens.add({ targets: beam, alpha: 0, scaleX: 0.1, duration: 2200 });
    this.tweens.add({ targets: pool, alpha: 0, duration: 2200 });
    await this.wait(2300);
    beam.destroy();
    pool.destroy();
    this.focus = undefined;
    await this.tell(heStays.home);
  }

  private growLift(): BouncePad {
    this.lift = new BouncePad(this, THRONE.lift, LIFT, 27);
    return this.lift;
  }

  private changeAct(): void {
    this.act?.destroy();
    this.act = undefined;
    this.shots.clear();
  }

  private moveGate(scaleY: number): void {
    this.gate.setVisible(true);
    this.tweens.add({ targets: this.gate, scaleY, duration: 450, ease: 'Back.easeOut' });
    if (scaleY === 0) this.time.delayedCall(450, () => this.gate.setVisible(false));
  }

  private createParticles(): void {
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: 0, max: THRONE.width },
        y: { min: 0, max: THRONE.height },
        speed: { min: 3, max: 10 },
        lifespan: { min: 2600, max: 5000 },
        alpha: { values: [0, 1, 0.2, 1, 0] },
        scale: { min: 1, max: 2 },
        tint: [0xffe27a, 0xd6ffb0, 0x6ef3e0],
        blendMode: 'ADD',
        frequency: 110,
        advance: 5000,
      })
      .setDepth(this.front);
    // Bolhas subindo dentro da barriga.
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: BELLY.x, max: BELLY.x + BELLY.width },
        y: { min: 60, max: BELLY.height },
        speedY: { min: -30, max: -10 },
        speedX: { min: -4, max: 4 },
        lifespan: { min: 1800, max: 3600 },
        alpha: { values: [0, 0.8, 0.8, 0] },
        scale: { min: 1, max: 3 },
        tint: [0xc8e868, 0x8a4452],
        frequency: 50,
        advance: 3600,
      })
      .setDepth(this.front);
  }
}
