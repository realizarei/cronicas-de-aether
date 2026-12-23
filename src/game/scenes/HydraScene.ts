import type * as Phaser from 'phaser';
import { hydraLines } from '@/content/dialogues/chapterFour';
import { type HeadKind, HYDRA, HYDRA_COMBOS, type HydraMove } from '@/content/hydra';
import { HYDRA_MAP } from '@/content/maps/hydra';
import { keepInside, type Point } from '@/core/movement/ellipse';
import { prepareSong, setHeat, setMuffled } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks, SQUASH } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { Debris } from '../hydra/Debris';
import { Flood } from '../hydra/Flood';
import { HydraHead, type Lair } from '../hydra/HydraHead';
import { FOAM_COLORS, seaArt } from '../sea/art';
import { Swimmer } from '../sea/Swimmer';
import { Tide } from '../sea/Tide';
import { Partner } from '../systems/Partner';
import { AdventureScene } from './AdventureScene';

const HEAD_FRAME = { frameWidth: 168, frameHeight: 178 };
const CLAM_FRAME = { frameWidth: 156, frameHeight: 106 };
const CLAM_REACH = 58;
const SHELTER_REACH = 46;
/** De quanto em quanto tempo a outra cabeça ajuda. */
const HELP_EVERY = 4200;
/** Sequências da terceira cabeça entre uma onda e outra. */
const FLOOD_EVERY = 2;
/** Uma cabeça que ainda não foi presa não morre. */
const LAST_BREATH = 160;

type Stage = 'stone' | 'water' | 'both' | 'last' | 'abyss';

interface Clam {
  at: Point;
  image: Phaser.GameObjects.Sprite;
  isShut: boolean;
}

/** A luta contra a Hidra das Marés: o mar sobe e desce, e cada maré acorda uma cabeça. */
export class HydraScene extends AdventureScene {
  protected readonly area = HYDRA_MAP;
  protected override readonly respawn = 'Hydra';
  private tide!: Tide;
  private swimmer!: Swimmer;
  private partner: Partner | undefined;
  private partnerSwim: Swimmer | undefined;
  private marks!: Phaser.GameObjects.Graphics;
  private debris!: Debris;
  private heads!: Record<HeadKind, HydraHead>;
  private life!: Record<HeadKind, number>;
  private clams: Clam[] = [];
  private flood: Flood | undefined;
  private stage: Stage = 'stone';
  private lastCombo: Partial<Record<HeadKind, number>> = {};
  private helpIn = HELP_EVERY;
  private rounds = 0;
  private isFighting = false;
  private isTurning = false;
  private hasBegun = false;

  constructor() {
    super('Hydra');
  }

  override preload(): void {
    super.preload();
    for (const name of ['grotto', 'water', 'reach', 'neck-stone', 'neck-water', 'neck-abyss'])
      this.load.image(seaArt(name), `assets/sea/${name}.png`);
    for (const kind of ['stone', 'water', 'abyss'])
      this.load.spritesheet(seaArt(`head-${kind}`), `assets/sea/head-${kind}.png`, HEAD_FRAME);
    this.load.spritesheet(seaArt('clam'), 'assets/sea/clam.png', CLAM_FRAME);
    Partner.preload(this);
  }

  protected spawnPoint(): Point {
    return HYDRA_MAP.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return keepInside(point, HYDRA_MAP.floor);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return this.isFighting ? Object.values(this.heads) : [];
  }

  protected buildWorld(): void {
    this.stage = 'stone';
    this.lastCombo = {};
    this.helpIn = HELP_EVERY;
    this.rounds = 0;
    this.isFighting = false;
    this.isTurning = false;
    this.hasBegun = false;
    this.flood = undefined;
    this.life = { ...HYDRA.parts };
    const clearBoss = () => bossStore.setState({ name: null, intro: null });
    clearBoss();
    this.events.once('shutdown', () => {
      clearBoss();
      setMuffled(false);
    });
    this.add.image(0, 0, seaArt('grotto')).setOrigin(0);
    this.marks = this.add.graphics().setDepth(2);
    this.tide = new Tide(this, HYDRA_MAP, 0, this.front);
    this.tide.hold(0);
    this.swimmer = new Swimmer(this, this.hero);
    this.partner = Partner.join(this, this.hero, this.barks);
    this.partnerSwim = this.partner && new Swimmer(this, this.partner.villager);
    this.clams = HYDRA_MAP.clams.map((at) => ({
      at,
      image: this.add
        .sprite(at.x, at.y + 22, seaArt('clam'), 0)
        .setOrigin(0.5, 1)
        .setDepth(at.y - 34),
      isShut: false,
    }));
    this.debris = new Debris(this, this.controller, this.marks);
    const lair: Lair = {
      scene: this,
      hero: this.controller,
      marks: this.marks,
      drag: (to, step) => this.drag(to, step),
      wound: (kind, damage) => this.wound(kind, damage),
      bait: (head, at) => this.bait(head, at),
      rocks: (count) => this.debris.dropRocks(count),
      ring: (from) => this.debris.ring(from),
    };
    this.heads = {
      stone: new HydraHead(lair, 'stone'),
      water: new HydraHead(lair, 'water'),
      abyss: new HydraHead(lair, 'abyss'),
    };
    prepareSong('hydra');
    this.interactions = [];
  }

  protected tick(deltaMs: number): void {
    this.marks.clear();
    this.flow(deltaMs);
    if (!this.hasBegun) {
      if (this.hero.y < HYDRA_MAP.startY) void this.begin();
      return;
    }
    if (!this.isFighting || this.isTurning) return;
    const { stone, water, abyss } = this.heads;
    const pace = this.stage === 'last' ? 1.25 : this.stage === 'abyss' ? 1.1 : 1;
    for (const head of [stone, water, abyss]) head.update(deltaMs, pace);
    this.debris.update(deltaMs);
    if (this.flood && !this.flood.update(deltaMs)) this.flood = undefined;
    this.partner?.update(deltaMs, this.hero, this.targets());
    this.direct(deltaMs);
    this.turnStage();
    const { floor } = HYDRA_MAP;
    this.focus = {
      x: floor.x + (this.hero.x - floor.x) * 0.72,
      y: 330 + (this.hero.y - floor.y) * 0.6,
    };
  }

  protected override settle(deltaMs: number): void {
    if (!this.heads) return;
    this.marks.clear();
    this.flow(deltaMs);
    for (const head of Object.values(this.heads)) head.settle(deltaMs);
  }

  /** A água, e quem está dentro dela. */
  private flow(deltaMs: number): void {
    this.tide.update(deltaMs);
    this.swimmer.update(deltaMs, this.isSheltered() ? 0 : this.tide.level);
    this.partnerSwim?.update(deltaMs, this.tide.level);
  }

  private drag(to: Point, step: number): void {
    const [dx, dy] = [to.x - this.hero.x, to.y - this.hero.y];
    const far = Math.max(1, Math.hypot(dx, dy));
    const pull = Math.min(step, far);
    this.hero.setPosition(this.hero.x + (dx / far) * pull, this.hero.y + (dy / far) * pull);
  }

  // Direção da luta.

  /** A cabeça que manda nesta maré. */
  private get owner(): HydraHead {
    if (this.stage === 'abyss') return this.heads.abyss;
    if (this.stage === 'stone') return this.heads.stone;
    if (this.stage === 'water') return this.heads.water;
    const { stone, water } = this.heads;
    if (this.stage === 'last') return stone.isOut ? water : stone;
    return this.tide.isHigh ? water : stone;
  }

  private direct(deltaMs: number): void {
    const { owner } = this;
    if (this.flood) return;
    if (owner.isIdle) {
      if (this.stage === 'abyss' && this.rounds >= FLOOD_EVERY) {
        this.rounds = 0;
        this.startFlood();
        return;
      }
      this.rounds += 1;
      owner.attack(this.pickCombo(owner.kind));
    }
    if (this.stage !== 'both') return;
    // A outra ajuda de longe, do buraco dela.
    this.helpIn -= deltaMs;
    const other = owner.kind === 'stone' ? this.heads.water : this.heads.stone;
    if (this.helpIn > 0 || !other.isIdle) return;
    this.helpIn = HELP_EVERY;
    other.attack([other.kind === 'stone' ? 'rocks' : 'ring']);
  }

  private pickCombo(kind: HeadKind): readonly HydraMove[] {
    const combos = HYDRA_COMBOS[kind];
    const choices = combos.map((_, i) => i).filter((i) => i !== this.lastCombo[kind]);
    const pick = choices[Math.floor(Math.random() * choices.length)] ?? 0;
    this.lastCombo[kind] = pick;
    return combos[pick] ?? [];
  }

  private wound(kind: HeadKind, damage: number): void {
    this.life[kind] = Math.max(this.floorOf(kind), this.life[kind] - damage);
    this.showLife();
  }

  /** Cada cabeça só cai na hora dela. */
  private floorOf(kind: HeadKind): number {
    if (this.stage === kind && kind !== 'abyss') return HYDRA.parts[kind] * HYDRA.retreatAt;
    return this.stage === 'both' ? LAST_BREATH : 0;
  }

  private showLife(): void {
    const { stone, water, abyss } = this.life;
    bossStore.setState({ health: Math.round(stone + water + abyss) });
  }

  private turnStage(): void {
    const { stone, water, abyss } = this.life;
    const { parts, retreatAt } = HYDRA;
    if (this.stage === 'stone' && stone <= parts.stone * retreatAt) void this.wakeWater();
    else if (this.stage === 'water' && water <= parts.water * retreatAt) void this.wakeBoth();
    else if (this.stage === 'last' && Math.min(stone, water) <= 0 && this.owner.alive) {
      if ((this.owner.kind === 'stone' ? stone : water) <= 0) void this.wakeAbyss();
    } else if (this.stage === 'abyss' && abyss <= 0) void this.finish();
  }

  // Cenas da luta.

  private async begin(): Promise<void> {
    this.hasBegun = true;
    const isFirst = progressStore.getState().hydra === 'unseen';
    sessionStore.setState({ phase: 'cutscene' });
    this.hero.face('up');
    this.focus = { x: HYDRA_MAP.holes.stone.x + 60, y: 260 };
    if (isFirst) await this.tell(hydraLines.arrive);
    sessionStore.setState({ phase: 'cutscene' });
    this.cameras.main.shake(900, 0.007);
    playSound('gate');
    await this.wait(700);
    this.heads.stone.rise();
    await this.wait(1200);
    if (isFirst) {
      bossStore.setState({ intro: { name: HYDRA.name, title: HYDRA.title } });
      this.cameras.main.shake(600, 0.01);
      await this.wait(2400);
    }
    const health = Object.values(HYDRA.parts).reduce((sum, part) => sum + part, 0);
    bossStore.setState({ intro: null, name: HYDRA.name, health, maxHealth: health });
    progressStore.setState({ hydra: 'met' });
    this.isFighting = true;
    sessionStore.setState({ phase: 'playing' });
  }

  /** Uma parada curta entre as partes, para ninguém apanhar durante a virada. */
  private async turn(change: () => Promise<void>): Promise<void> {
    if (this.isTurning) return;
    this.isTurning = true;
    this.shots.clear();
    this.debris.clear();
    this.flood?.clear();
    this.flood = undefined;
    sessionStore.setState({ phase: 'cutscene' });
    await change();
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private wakeWater(): Promise<void> {
    return this.turn(async () => {
      this.stage = 'water';
      this.heads.stone.retreat();
      this.tide.hold(1);
      this.focus = { x: HYDRA_MAP.holes.water.x - 60, y: 270 };
      playSound('wave');
      await this.wait(1500);
      this.heads.water.rise();
      this.cameras.main.shake(500, 0.008);
      await this.wait(1400);
      showNotice('Maré cheia!', 'Ela vem de todos os lados.');
    });
  }

  private wakeBoth(): Promise<void> {
    return this.turn(async () => {
      this.stage = 'both';
      setHeat(1);
      this.focus = { x: HYDRA_MAP.floor.x, y: 290 };
      this.heads.stone.rise();
      this.cameras.main.shake(700, 0.01);
      await this.wait(1500);
      this.tide.hold(undefined);
      this.bark(hydraLines.clams);
      showNotice('As duas juntas!', 'Faça uma delas cair dentro de uma concha.');
    });
  }

  /** A concha se fecha em quem caiu dentro. */
  private bait(head: HydraHead, at: Point): boolean {
    if (this.stage !== 'both') return false;
    const clam = this.clams.find(
      (one) => !one.isShut && Math.hypot(at.x - one.at.x, (at.y - one.at.y) / SQUASH) < CLAM_REACH,
    );
    if (!clam) return false;
    clam.isShut = true;
    clam.image.setFrame(1).setDepth(clam.at.y + 24);
    head.trap();
    this.life[head.kind] = 0;
    this.stage = 'last';
    this.showLife();
    playSound('stomp');
    playSound('critical');
    this.cameras.main.shake(500, 0.014);
    this.cameras.main.flash(160, 241, 210, 255);
    playSparks(this, clam.at, [0xffffff, 0xc08cec, 0xff9fbe], 60, clam.at.y + 60);
    this.tweens.add({
      targets: clam.image,
      angle: { from: -4, to: 4 },
      duration: 70,
      yoyo: true,
      repeat: 9,
      onComplete: () => clam.image.setAngle(0),
    });
    // Sem a irmã, a outra perde a guarda por um instante.
    this.tide.hold(this.owner.kind === 'water' ? 1 : 0);
    this.owner.gasp(3200);
    showNotice('Presa!', 'Agora acabe com a outra.');
    return true;
  }

  private wakeAbyss(): Promise<void> {
    const fallen = this.owner;
    return this.turn(async () => {
      fallen.die();
      this.stage = 'abyss';
      this.rounds = 0;
      this.tide.hold(0);
      this.focus = { ...fallen.ground };
      setMuffled(true);
      await this.wait(1700);
      this.focus = { x: HYDRA_MAP.holes.abyss.x, y: 250 };
      this.cameras.main.shake(1500, 0.012);
      playSound('gate');
      await this.wait(1100);
      setMuffled(false);
      setHeat(2);
      this.heads.abyss.rise();
      heroVitals.heal(heroVitals.stats.maxHealth * 0.3);
      await this.wait(1500);
      this.bark(hydraLines.third);
      addGlow(this, fallen.ground.x, fallen.ground.y - 10, {
        radius: 60,
        alpha: 0.4,
        depth: fallen.ground.y + 20,
        color: 0xffe07a,
      });
    });
  }

  // A onda.

  private get shelter(): HydraHead | undefined {
    const { stone, water } = this.heads;
    return [stone, water].find((head) => head.isFallen);
  }

  private isSheltered(): boolean {
    const mouth = this.stage === 'abyss' && this.shelter?.ground;
    return Boolean(
      mouth && Math.hypot(this.hero.x - mouth.x, this.hero.y - mouth.y - 8) < SHELTER_REACH,
    );
  }

  private startFlood(): void {
    const { abyss } = this.heads;
    abyss.gulp();
    showNotice('Ela engoliu o mar!', 'Entre na boca da cabeça caída!');
    const mouth = this.shelter?.ground;
    if (mouth)
      for (const wait of [0, 700, 1400, 2100])
        this.time.delayedCall(wait, () =>
          addPulse(this, mouth.x, mouth.y, { radius: 90, depth: this.front, color: 0xffe07a }),
        );
    this.flood = new Flood(
      {
        scene: this,
        heroAt: () => ({ x: this.hero.x, y: this.hero.y }),
        mouth: () => abyss.center,
        drag: (to, step) => this.drag(to, step),
        isSheltered: () => this.isSheltered(),
        onDrown: () => {
          const from = { x: this.hero.x, y: this.hero.y - 60 };
          const isLast = heroVitals.health <= heroVitals.stats.maxHealth * HYDRA.flood;
          if (isLast) this.controller.hurt({ damage: 9999, critical: false, from, knockback: 0 });
          else this.controller.crush(HYDRA.flood, from, true);
        },
        onTide: (level) => this.tide.hold(level),
        onDone: () => {
          this.time.delayedCall(700, () => this.tide.hold(0));
          abyss.gasp(3400);
        },
      },
      this.front,
    );
  }

  /** A Hidra leva o herói para o fundo. Alguém puxa de volta. */
  private async finish(): Promise<void> {
    if (this.isTurning) return;
    this.isTurning = true;
    this.isFighting = false;
    const { abyss } = this.heads;
    const { hero, cameras } = this;
    sessionStore.setState({ phase: 'cutscene' });
    this.shots.clear();
    this.debris.clear();
    this.flood?.clear();
    this.barks.hush();
    bossStore.setState({ name: null });
    cameras.main.flash(400, 255, 255, 255);
    abyss.die();
    this.focus = { ...abyss.ground };
    await this.wait(1600);
    this.focus = { x: hero.x, y: hero.y };
    // Ainda não acabou.
    this.tide.hold(1);
    playSound('wind');
    cameras.main.shake(1200, 0.01);
    this.tweens.add({ targets: hero, angle: 160, y: hero.y + 26, scale: 0.7, duration: 1500 });
    const deep = this.add
      .rectangle(0, 0, this.scale.width, this.scale.height, 0x061026)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(this.front + 5)
      .setAlpha(0);
    this.tweens.add({ targets: deep, alpha: 1, duration: 1500 });
    setMuffled(true);
    await this.wait(2100);
    await this.reachDown();
    deep.destroy();
    hero.setAngle(0).setScale(1).setPosition(HYDRA_MAP.spawn.x, HYDRA_MAP.spawn.y);
    this.partner?.hold(true);
    this.partner?.villager.settleAt({ x: hero.x + 30, y: hero.y + 4 });
    this.partner?.villager.lookAt(hero);
    this.focus = undefined;
    this.tide.hold(0);
    setMuffled(false);
    hero.face('right');
    cameras.main.fadeIn(700, 255, 255, 255);
    playSparks(this, { x: hero.x, y: hero.y - 10 }, FOAM_COLORS, 40, this.front);
    await this.wait(900);
    await this.tell(hydraLines.saved);
    progressStore.setState({ hydra: 'defeated' });
    this.reward(HYDRA.xp);
    playSound('skill');
    for (const radius of [50, 90, 140])
      addPulse(this, hero.x, hero.y - 14, { radius, depth: this.front });
    showNotice('Fôlego do Mar', 'Role duas vezes seguidas e ande debaixo d’água.');
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(4000);
    cameras.main.fadeOut(900, 6, 8, 30);
    await this.wait(1000);
    this.scene.start('Shore', { arrival: 'walked' });
  }

  /** No escuro, uma mão desce. */
  private async reachDown(): Promise<void> {
    const { width, height } = this.scale;
    const place = (y: number, isDown: boolean) =>
      this.add
        .image(width / 2 + (isDown ? 4 : -4), y, seaArt('reach'))
        .setOrigin(0.5, 0)
        .setScale(3)
        .setFlipY(isDown)
        .setScrollFactor(0)
        .setDepth(this.front + 7);
    const hers = place(-140, true);
    const own = place(height, false).setTint(0x5f7fae);
    this.tweens.add({ targets: own, y: height / 2 + 6, duration: 1500, ease: 'Sine.easeOut' });
    await this.wait(900);
    this.tweens.add({ targets: hers, y: height / 2 - 122, duration: 700, ease: 'Quad.easeIn' });
    await this.wait(720);
    playSound('critical');
    this.cameras.main.shake(200, 0.01);
    await this.wait(500);
    this.tweens.add({ targets: [hers, own], y: '-=260', duration: 420, ease: 'Quad.easeIn' });
    await this.wait(300);
    this.cameras.main.flash(500, 255, 255, 255);
    await this.wait(160);
    hers.destroy();
    own.destroy();
  }
}
