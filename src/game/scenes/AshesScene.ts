import type * as Phaser from 'phaser';
import {
  ashLabels,
  ashTalks,
  auroraBurns,
  dudaInAshes,
  hungerLines,
  morning,
  type Neighbor,
  relics,
} from '@/content/dialogues/chapterFive';
import { guideName, guides } from '@/content/guides';
import { AURORA, BUILDINGS, GARLANDS, PARTY, PROPS } from '@/content/maps/aurora';
import { auroraNpcs, duda } from '@/content/npcs/aurora';
import { scarredVesper } from '@/content/npcs/mine';
import type { Npc } from '@/content/npcs/types';
import type { SongId } from '@/content/songs';
import type { Point } from '@/core/movement/ellipse';
import { prepareSong, setHeat, setMuffled, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { ashArt, BLAZE_FRAME, Blaze, EMBERS } from '../ashes/Blaze';
import { HUNGER, Hunger } from '../ashes/Hunger';
import { Rescues } from '../ashes/Rescues';
import { maelisStands } from '../ashes/reckoning';
import { SHADE } from '../ashes/Shade';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import type { Daylight } from '../effects/Darkness';
import { addGlow } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { Villager } from '../entities/Villager';
import { STALKER } from '../forest/Stalker';
import { Partner } from '../systems/Partner';
import { AdventureScene, type Interaction } from './AdventureScene';
import { resolveVillageCollision } from './villageLayout';

const state = () => progressStore.getState().aurora;
const isNight = () => state() === 'burning' || state() === 'besieged';
const FOUNTAIN = { x: AURORA.plaza.x, y: 604 };
const DUEL_SPOT = { x: AURORA.plaza.x, y: 520 };
/** Onde o fogo já pegou quando o jogador chega. */
const FIRES: readonly (Point & { size: number })[] = [
  { x: 262, y: 470, size: 1.2 },
  { x: 338, y: 452, size: 1 },
  { x: 866, y: 458, size: 1.3 },
  { x: 950, y: 470, size: 1.1 },
  { x: 334, y: 726, size: 1.1 },
  { x: 398, y: 744, size: 0.9 },
  { x: 862, y: 858, size: 1.2 },
  { x: 922, y: 872, size: 1 },
  { x: 560, y: 262, size: 1 },
  { x: 648, y: 254, size: 1.2 },
  { x: 494, y: 552, size: 0.8 },
  { x: 706, y: 552, size: 0.8 },
  { x: 716, y: 428, size: 0.9 },
  { x: 1034, y: 686, size: 1 },
  { x: 418, y: 902, size: 0.9 },
  { x: 160, y: 700, size: 1.1 },
  { x: 1060, y: 860, size: 1.1 },
];
const LANTERN_EVERY = 1150;

/** A noite em que Aurora queimou, e tudo o que veio depois dela. */
export class AshesScene extends AdventureScene {
  protected readonly area = AURORA;
  protected override readonly respawn = 'Ashes';
  private blaze!: Blaze;
  private rescues: Rescues | undefined;
  private hunger: Hunger | undefined;
  private shard: Phaser.GameObjects.Image | undefined;
  private lanterns: { image: Phaser.GameObjects.Image; at: Point }[] = [];
  private partner: Partner | undefined;
  private cried = 0;
  private hasGuideCried = false;
  private isFighting = false;
  private fightMs = 0;
  private isDue = false;

  constructor() {
    super('Ashes');
  }

  override preload(): void {
    super.preload();
    const kinds = new Set([...BUILDINGS, ...PROPS, ...PARTY].map(({ kind }) => kind));
    for (const kind of [...kinds, 'ground', 'beam', 'heap', 'sword', 'whistle', 'note'])
      this.load.image(ashArt(kind), `assets/ashes/${kind}.png`);
    this.load.image('village-shard', 'assets/village/shard.png');
    this.load.spritesheet(ashArt('blaze'), 'assets/ashes/blaze.png', BLAZE_FRAME);
    this.load.spritesheet(ashArt('shade'), 'assets/ashes/shade.png', SHADE.frame);
    this.load.spritesheet(STALKER.key, 'assets/devourer.png', STALKER);
    for (const npc of [...auroraNpcs, duda, scarredVesper]) Villager.preload(this, npc);
    Partner.preload(this);
  }

  protected spawnPoint(): Point {
    if (state() === 'burning') return { x: 600, y: 420 };
    if (state() === 'besieged') return { x: 600, y: 700 };
    return { x: 600, y: 760 };
  }

  protected resolveCollision(point: Point): Point {
    const spot = resolveVillageCollision(point, false);
    if (!this.isFighting) return spot;
    // A luta não sai da praça: o fogo fecha em volta.
    const { x, y, rx, ry } = AURORA.plaza;
    const far = Math.hypot((spot.x - x) / (rx + 60), (spot.y - y) / (ry + 62));
    return far <= 1 ? spot : { x: x + (spot.x - x) / far, y: y + (spot.y - y) / far };
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    if (this.hunger && this.isFighting) return [this.hunger];
    return this.rescues?.targets ?? [];
  }

  protected override get song(): SongId | undefined {
    return isNight() ? 'burning' : 'ashes';
  }

  protected override get daylight(): Daylight {
    return isNight() ? { dark: 0x7a4a5c, night: 1 } : { dark: 0xa8a0b0, night: 0.35 };
  }

  protected buildWorld(): void {
    this.rescues = undefined;
    this.hunger = undefined;
    this.shard = undefined;
    this.lanterns = [];
    this.partner = undefined;
    this.cried = 0;
    this.hasGuideCried = false;
    this.isFighting = false;
    this.fightMs = 0;
    this.isDue = true;
    bossStore.setState({ name: null, intro: null });
    this.events.once('shutdown', () => {
      bossStore.setState({ name: null, intro: null });
      cutsceneStore.setState({ active: false });
      setMuffled(false);
      this.sound.mute = false;
    });
    this.add.image(0, 0, ashArt('ground')).setOrigin(0);
    for (const { kind, x, y } of [...BUILDINGS, ...PROPS, ...PARTY])
      this.add.image(x, y, ashArt(kind)).setOrigin(0.5, 1).setDepth(y);
    this.blaze = new Blaze(this);
    this.interactions = [];
    if (isNight()) this.buildNight();
    else this.buildMorning();
    this.createAsh();
  }

  protected tick(deltaMs: number): void {
    this.blaze.update(deltaMs);
    if (this.isDue) {
      this.isDue = false;
      if (state() === 'burning') void this.comeDown();
      else if (state() === 'besieged') void this.faceHunger();
      else if (state() === 'mourning') void this.wakeToAshes();
      return;
    }
    this.rescues?.update(deltaMs);
    this.partner?.update(deltaMs, this.hero, []);
    if (this.isFighting) this.fight(deltaMs);
    if (!isNight() && this.hero.y > 962 && Math.abs(this.hero.x - 600) < 40) this.hero.setY(960);
  }

  protected override settle(deltaMs: number): void {
    this.blaze?.update(deltaMs);
  }

  // A noite.

  private buildNight(): void {
    for (const { size, ...at } of FIRES) this.blaze.add(at, size);
    this.shard = this.add
      .image(FOUNTAIN.x, FOUNTAIN.y - 84, 'village-shard')
      .setOrigin(0.5, 1)
      .setDepth(FOUNTAIN.y + 2);
    addGlow(this, FOUNTAIN.x, FOUNTAIN.y - 108, {
      radius: 74,
      alpha: 0.4,
      depth: FOUNTAIN.y + 1,
    });
    this.hangLanterns();
    prepareSong('hunger');
    if (state() !== 'burning') return;
    this.rescues = new Rescues({
      scene: this,
      hero: this.controller,
      barks: this.barks,
      front: this.front,
      resolve: (point) => resolveVillageCollision(point, false),
      tell: (lines) => this.tell(lines),
      wait: (ms) => this.wait(ms),
      resume: () => sessionStore.setState({ phase: 'playing' }),
      reward: (xp) => this.reward(xp),
      onOver: (lost) => void this.countLoss(lost),
    });
    this.interactions = [
      this.rescues.interaction,
      {
        ...FOUNTAIN,
        y: FOUNTAIN.y + 12,
        label: ashLabels.fountain,
        run: () => this.tellAndPlay(auroraBurns.fountain),
      },
    ];
  }

  /** As lanternas da festa ainda estão penduradas. Pegam fogo uma por uma. */
  private hangLanterns(): void {
    for (const [from, to] of GARLANDS)
      for (const t of [0.25, 0.5, 0.75]) {
        const at = {
          x: from.x + (to.x - from.x) * t,
          y: from.y + (to.y - from.y) * t - 52 + Math.sin(t * Math.PI) * 14,
        };
        const image = addGlow(this, at.x, at.y, {
          radius: 13,
          alpha: 0.95,
          depth: this.front - 3,
          color: 0xffd27a,
        });
        this.lanterns.push({ image, at });
      }
    this.time.addEvent({
      delay: LANTERN_EVERY,
      loop: true,
      callback: () => {
        const near = this.lanterns
          .filter(({ at }) => Math.hypot(at.x - this.hero.x, at.y - this.hero.y) < 240)
          .at(0);
        const lantern = near ?? this.lanterns[0];
        if (!lantern) return;
        this.lanterns = this.lanterns.filter((one) => one !== lantern);
        playSound('pop');
        playSparks(this, lantern.at, EMBERS, 18, this.front - 2);
        lantern.image.setTint(0xff6a30).setScale(1.9);
        this.tweens.add({
          targets: lantern.image,
          y: lantern.at.y + 50,
          alpha: 0,
          duration: 900,
          ease: 'Quad.easeIn',
          onComplete: () => lantern.image.destroy(),
        });
      },
    });
  }

  private async comeDown(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    const naya = new Villager(this, { ...this.nayaNpc, x: 630, y: 414 });
    this.focus = { x: FOUNTAIN.x, y: 470 };
    await this.wait(1800);
    this.focus = undefined;
    this.hero.face('down');
    naya.face('down');
    await this.tell(auroraBurns.arrive);
    sessionStore.setState({ phase: 'playing' });
    await naya.walkTo({ x: 860, y: 560 });
    naya.leave();
  }

  private get nayaNpc(): Npc {
    return { id: 'naya', name: 'Naya', x: 0, y: 0, talks: [] };
  }

  /** O terceiro grito parou. Ele já está na praça. */
  private async countLoss(lost: Neighbor): Promise<void> {
    progressStore.setState(({ gone }) => ({ gone: [...gone, lost], aurora: 'besieged' }));
    setSceneSong(undefined);
    await this.wait(2600);
    sessionStore.setState({ phase: 'cutscene' });
    this.cameras.main.fadeOut(900, 8, 4, 10);
    await this.wait(1000);
    this.hero.setPosition(600, 680).face('up');
    this.cameras.main.fadeIn(700, 8, 4, 10);
    await this.faceHunger();
  }

  // O Devorador.

  private async faceHunger(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    this.rescues = undefined;
    this.interactions = [];
    heroVitals.heal(heroVitals.stats.maxHealth * 0.5);
    cutsceneStore.setState({ active: true, canSkip: false, subtitle: null });
    this.hero.face('up');
    this.focus = { x: DUEL_SPOT.x, y: DUEL_SPOT.y - 50 };
    for (let i = 0; i < 3; i++) {
      playSound('sink');
      this.cameras.main.shake(260, 0.007);
      await this.wait(620);
    }
    const { x, y, rx, ry } = AURORA.plaza;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const at = { x: x + Math.cos(a) * (rx + 84), y: y + Math.sin(a) * (ry + 84) };
      if (at.y < 700 || Math.abs(at.x - x) > 60) this.blaze.add(at, 0.9);
      playSound('pop');
      await this.wait(70);
    }
    this.hunger = new Hunger(
      {
        scene: this,
        hero: this.hero,
        target: this.controller,
        shots: this.shots,
        floor: { x, y, rx: rx + 40, ry: ry + 44 },
        share: () => bossStore.getState().health / HUNGER.health,
        wound: (damage) => {
          const least = HUNGER.health * HUNGER.floor;
          bossStore.setState(({ health }) => ({ health: Math.max(least, health - damage) }));
        },
        onCry: () => this.hearLight(),
        onMimic: () => setHeat(1),
      },
      DUEL_SPOT,
    );
    playSound('heart');
    await this.wait(1300);
    cutsceneStore.setState({ active: false });
    await this.tell(hungerLines.comes);
    bossStore.setState({ name: 'Devorador', health: HUNGER.health, maxHealth: HUNGER.health });
    setSceneSong('hunger');
    this.isFighting = true;
    this.fightMs = 0;
    sessionStore.setState({ phase: 'playing' });
  }

  private fight(deltaMs: number): void {
    const { hunger } = this;
    if (!hunger) return;
    hunger.update(deltaMs);
    this.focus = {
      x: (this.hero.x + hunger.position.x) / 2,
      y: (this.hero.y + hunger.position.y) / 2 - 40,
    };
    const share = bossStore.getState().health / HUNGER.health;
    if (share > HUNGER.floor + 0.001 || !this.hasGuideCried) return;
    this.fightMs += deltaMs;
    // Quase todo mundo para. É aí que ele perde.
    if (hunger.sinceHit > HUNGER.spareMs || this.fightMs > HUNGER.limitMs) void this.lose();
  }

  /** Cada golpe no peito acorda uma luz. Uma delas tem a voz do guia. */
  private hearLight(): void {
    const share = bossStore.getState().health / HUNGER.health;
    const guide = guides.find(({ id }) => id === progressStore.getState().guide);
    const name = guide ? guideName(guide) : '...';
    if (share <= HUNGER.guideAt) {
      if (this.hasGuideCried && this.barks.isBusy) return;
      const text = this.hasGuideCried
        ? (hungerLines.guideHurts[this.cried++ % hungerLines.guideHurts.length] ?? '')
        : hungerLines.guide;
      if (!this.hasGuideCried) {
        this.barks.hush();
        this.cried = 0;
        setMuffled(true);
        setHeat(2);
        this.cameras.main.flash(300, 255, 224, 150);
      }
      this.hasGuideCried = true;
      this.bark([{ speaker: name, text }]);
      return;
    }
    if (share < HUNGER.mimicAt) setHeat(1);
    if (this.barks.isBusy || Math.random() < 0.45) return;
    this.bark([{ speaker: '???', text: hungerLines.lights[this.cried++ % 6] ?? '' }]);
  }

  private async lose(): Promise<void> {
    const { hunger, shard, hero } = this;
    if (!this.isFighting || !hunger || !shard) return;
    this.isFighting = false;
    sessionStore.setState({ phase: 'cutscene' });
    this.shots.clear();
    this.barks.hush();
    hunger.halt();
    playSound('stomp');
    this.cameras.main.shake(700, 0.018);
    this.cameras.main.flash(200, 20, 8, 20);
    this.controller.crush(1, hunger.position, true);
    bossStore.setState({ name: null });
    // A última pancada joga os dois para a frente da fonte, à vista de todo mundo.
    this.cameras.main.fadeOut(260, 8, 4, 10);
    await this.wait(420);
    const at = { x: 726, y: 672 };
    hero.setPosition(560, 676);
    hunger.destroy();
    this.focus = { x: 610, y: 620 };
    await this.wait(400);
    this.cameras.main.fadeIn(500, 8, 4, 10);
    this.hunger = undefined;
    await maelisStands(
      {
        scene: this,
        hero,
        controller: this.controller,
        shard,
        front: this.front,
        tell: (lines) => this.tell(lines),
        wait: (ms) => this.wait(ms),
        look: (spot) => {
          this.focus = spot;
        },
      },
      at,
    );
    progressStore.setState({ aurora: 'mourning' });
    this.reward(420);
    this.cameras.main.fadeOut(1800, 10, 8, 14);
    await this.wait(2300);
    this.scene.restart({ arrival: 'walked' });
  }

  // De manhã, só cinza.

  private buildMorning(): void {
    heroVitals.restore();
    const { gone } = progressStore.getState();
    const isFirst = state() === 'mourning';
    for (const at of [
      { x: 338, y: 452 },
      { x: 862, y: 858 },
      { x: 160, y: 700 },
    ])
      this.blaze.add(at, 0.45);
    const talk = (npc: Npc, id = npc.id): Interaction =>
      this.addVillager({ ...npc, talks: ashTalks[id] ?? npc.talks });
    const people = auroraNpcs.filter(({ id }) => !gone.includes(id) && id !== 'luri');
    this.interactions = people.map((npc) =>
      npc.id === 'maelis' ? talk({ ...npc, x: 560, y: 668 }) : talk(npc),
    );
    if (gone.includes('bram')) {
      // A forja fica com uma aprendiz.
      this.interactions.push(
        talk({ ...duda, id: 'duda', name: 'Aprendiz', x: 356, y: 540 }, 'aprendiz'),
      );
      this.addRelic('sword', { x: 404, y: 508 }, { x: 404, y: 536 });
    }
    if (gone.includes('ivo')) this.addRelic('whistle', { x: 560, y: 952 }, { x: 560, y: 966 });
    if (gone.includes('mercador')) this.addRelic('note', { x: 806, y: 672 }, { x: 806, y: 704 });
    if (isFirst) return;
    // O palco queimou, e ela continua do lado dele.
    this.interactions.push(this.addVillager({ ...duda, talks: dudaInAshes }));
    this.partner = Partner.join(this, this.hero, this.barks);
    this.interactions.push({
      x: 600,
      y: 944,
      label: ashLabels.leave,
      run: async () => this.leaveTo('Brasaforte'),
    });
  }

  private addRelic(kind: keyof typeof relics, at: Point, reach: Point): void {
    this.add
      .image(at.x, at.y, ashArt(kind))
      .setOrigin(0.5, 1)
      .setDepth(reach.y + 1);
    addGlow(this, at.x, at.y - 6, { radius: 24, alpha: 0.35, depth: reach.y + 2, color: 0xffe0a0 });
    this.interactions.push({
      ...reach,
      label: ashLabels[kind],
      run: () => this.talk('', relics[kind]),
    });
  }

  private async tellAndPlay(lines: Parameters<AdventureScene['tell']>[0]): Promise<void> {
    await this.tell(lines);
    sessionStore.setState({ phase: 'playing' });
  }

  /** Vésper cava. Atrás dela, Naya ajuda uma criança a achar o sapato. */
  private async wakeToAshes(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    const digger = { x: 700, y: 742 };
    const vesper = new Villager(this, { ...scarredVesper, ...digger });
    const child = new Villager(this, { ...duda, x: 812, y: 716 });
    const naya = new Villager(this, { ...this.nayaNpc, x: 786, y: 720 });
    child.setScale(0.78);
    vesper.face('left');
    naya.face('right');
    child.face('left');
    this.hero.setPosition(620, 748).face('right');
    this.focus = { x: 706, y: 716 };
    await this.wait(1200);
    for (let i = 0; i < 7; i++) {
      this.tweens.add({ targets: vesper, y: digger.y + 5, duration: 170, yoyo: true });
      playSound('sink');
      playSparks(
        this,
        { x: digger.x - 12, y: digger.y + 6 },
        [0x8f8494, 0x544858],
        12,
        digger.y + 8,
      );
      await this.wait(640);
    }
    await this.wait(500);
    vesper.lookAt(this.hero);
    await this.tell(morning.vesper.slice(0, 1));
    await this.wait(900);
    await this.tell(morning.vesper.slice(1));
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(600);
    this.focus = { x: 780, y: 706 };
    this.tweens.add({ targets: naya, y: naya.y + 7, duration: 420, yoyo: true });
    await this.wait(1100);
    await this.tell(morning.shoe);
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(1600);
    this.focus = { x: 706, y: 716 };
    await naya.walkTo({ x: 736, y: 752 });
    await this.tell(morning.leave);
    this.cameras.main.fadeOut(600, 10, 8, 14);
    await this.wait(700);
    progressStore.setState({ aurora: 'ashes' });
    this.scene.restart({ arrival: 'walked' });
  }

  private createAsh(): void {
    const night = isNight();
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: -20, max: 500 },
        y: night ? { min: 120, max: 300 } : -8,
        speedY: night ? { min: -70, max: -24 } : { min: 12, max: 30 },
        speedX: { min: -16, max: 22 },
        lifespan: { min: 2600, max: 5600 },
        alpha: { values: [0, 0.95, 0.5, 0] },
        scale: { min: 1, max: 2 },
        tint: night ? EMBERS : [0xc8bcc8, 0x9a8e9c],
        frequency: night ? 26 : 90,
        advance: 5000,
      })
      .setScrollFactor(0)
      .setDepth(this.front - 1);
  }
}
