import type * as Phaser from 'phaser';
import { banquetLabels, reunionLines } from '@/content/dialogues/banquet';
import { caravanLabels } from '@/content/dialogues/caravan';
import {
  barnabeTalks,
  festivalLines,
  oasisLabels,
  reflectionLines,
  salinaTalks,
  treasureLines,
} from '@/content/dialogues/oasis';
import { OASIS, OASIS_PROPS, TREASURES, type Treasure } from '@/content/maps/oasis';
import { type LakeFolk, oasisNpcs, smallGula } from '@/content/npcs/oasis';
import type { Point } from '@/core/movement/ellipse';
import { playBell, playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import {
  findTreasure,
  hasAllTreasures,
  isGulaBeaten,
  progressStore,
} from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { banquetArt } from '../banquet/art';
import { caravanArt } from '../caravan/art';
import { floatText, playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow, addPulse, GOLD } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { Villager } from '../entities/Villager';
import { oasisArt, SALT_COLORS, WATER_COLORS } from '../oasis/art';
import { Dusk } from '../oasis/Dusk';
import { Reflections } from '../oasis/Reflections';
import { AdventureScene, type Arrival, type Interaction } from './AdventureScene';
import { resolveOasisCollision } from './oasisLayout';

const FESTIVAL_XP = 180;
const BELL = 392;
const isFound = (id: string) => progressStore.getState().treasures.includes(id);
const isOver = () => progressStore.getState().oasis === 'finished';

/** Vila de barcos num lago seco: o que se perdeu ainda aparece no espelho de sal. */
export class OasisScene extends AdventureScene {
  protected readonly area = OASIS;
  protected override readonly respawn = 'Oasis';
  private reflections!: Reflections;
  private dusk!: Dusk;
  private people: LakeFolk[] = [];

  constructor() {
    super('Oasis');
  }

  override preload(): void {
    super.preload();
    const kinds = [
      'ground',
      'water',
      ...OASIS_PROPS.map(({ kind }) => kind),
      ...TREASURES.map(({ id }) => id),
    ];
    for (const kind of new Set(kinds)) this.load.image(oasisArt(kind), `assets/oasis/${kind}.png`);
    this.load.image(banquetArt('door'), 'assets/banquet/door.png');
    for (const kind of ['leg', 'ladder'])
      this.load.image(caravanArt(kind), `assets/caravan/${kind}.png`);
    for (const npc of [...oasisNpcs, smallGula]) Villager.preload(this, npc);
  }

  protected spawnPoint(arrival: Arrival): Point {
    const { x, y } = OASIS.door;
    if (arrival === 'slid') return { x: OASIS.climb.x - 6, y: OASIS.climb.y + 5 };
    return arrival === 'returned' ? { x, y: y - 26 } : OASIS.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return resolveOasisCollision(point, this.people);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    heroVitals.restore();
    if (progressStore.getState().oasis === 'unseen') progressStore.setState({ oasis: 'arrived' });
    this.add.image(0, 0, oasisArt('ground')).setOrigin(0);
    for (const { kind, x, y } of OASIS_PROPS)
      this.add.image(x, y, oasisArt(kind)).setOrigin(0.5, 1).setDepth(y);
    this.reflections = new Reflections(this);
    this.reflections.add(this.hero);
    this.dusk = new Dusk(this, this.front);
    if (isOver()) {
      this.dusk.fall(0);
      this.dusk.flood(0);
    }
    this.people = isGulaBeaten()
      ? [
          ...oasisNpcs.map((npc) => ({
            ...npc,
            ...npc.party,
            talks: npc.later ?? npc.talks,
            ...npc.healed,
          })),
          smallGula,
        ]
      : oasisNpcs.map((npc) =>
          isOver() ? { ...npc, ...npc.party, talks: npc.later ?? npc.talks } : npc,
        );
    this.interactions = [
      ...this.people.map((npc) =>
        this.addVillager(npc, npc.id === 'salina' ? () => this.talkToSalina() : undefined),
      ),
      {
        x: OASIS.sandBoat.x - 34,
        y: OASIS.sandBoat.y - 22,
        label: oasisLabels.back,
        run: async () => {
          await this.talk('Barnabé', barnabeTalks.back);
          this.leaveTo('Ambarra', 'sailed');
        },
      },
    ];
    for (const { id } of this.people) {
      const villager = this.villagerOf(id);
      if (villager) this.reflections.add(villager);
    }
    for (const treasure of TREASURES)
      if (isFound(treasure.id)) this.showHome(treasure);
      else this.interactions.push(this.hide(treasure));
    if (isOver() && !isGulaBeaten()) this.openDoor();
    if (isGulaBeaten()) this.dockTurtle();
    this.createAir();
  }

  protected tick(deltaMs: number): void {
    this.reflections.update(deltaMs);
    if (progressStore.getState().gula === 'defeated') void this.reunite();
  }

  protected override settle(deltaMs: number): void {
    this.reflections?.update(deltaMs);
  }

  // Peças perdidas.

  /** Só o reflexo aparece, de cabeça para baixo, com uma ondinha em volta. */
  private hide(treasure: Treasure): Interaction {
    const { hidden, id } = treasure;
    const isWanted = () => progressStore.getState().oasis === 'asked' && !isFound(id);
    const image = this.add
      .image(hidden.x, hidden.y, oasisArt(id))
      .setOrigin(0.5, 0)
      .setFlipY(true)
      .setTint(0xe6d8ff)
      .setAlpha(0.72)
      .setDepth(0.7);
    this.tweens.add({
      targets: image,
      scaleX: 1.06,
      alpha: 0.5,
      duration: 1300 + (hidden.x % 5) * 90,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    const ripple = this.time.addEvent({
      delay: 2100,
      loop: true,
      callback: () => this.ripple(hidden, 24),
    });
    return {
      x: hidden.x,
      y: hidden.y + 10,
      label: oasisLabels.pick,
      isActive: isWanted,
      run: async () => {
        ripple.remove();
        await this.pick(treasure, image);
      },
    };
  }

  private ripple({ x, y }: Point, reach: number): void {
    const ring = this.add
      .ellipse(x, y + 8, reach, reach * 0.5)
      .setStrokeStyle(1, 0xffffff, 0.9)
      .setDepth(0.75)
      .setScale(0.3);
    this.tweens.add({
      targets: ring,
      scale: 2,
      alpha: 0,
      duration: 1300,
      ease: 'Sine.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  private async pick(treasure: Treasure, image: Phaser.GameObjects.Image): Promise<void> {
    const { hidden, id } = treasure;
    sessionStore.setState({ phase: 'cutscene' });
    this.tweens.killTweensOf(image);
    this.hero.face(hidden.y > this.hero.y ? 'down' : 'up');
    for (const reach of [24, 40, 60]) this.ripple(hidden, reach);
    playSound('splash');
    await this.wait(400);
    // O reflexo se dobra na linha do sal e vira a coisa de verdade.
    await this.animate(image, { scaleY: 0, duration: 260 });
    image.setFlipY(false).setOrigin(0.5, 1).setAlpha(1).clearTint().setDepth(this.front);
    playSparks(this, { x: hidden.x, y: hidden.y - 6 }, WATER_COLORS, 26, this.front);
    await this.animate(image, { scaleX: 1, scaleY: 1, duration: 320, ease: 'Back.easeOut' });
    playSound('shimmer');
    await this.animate(image, { y: hidden.y - 26, duration: 500, ease: 'Sine.easeOut' });
    await this.wait(300);
    const { name, lines } = treasureLines[id];
    await this.talk('', lines);
    sessionStore.setState({ phase: 'cutscene' });
    await this.animate(image, {
      x: this.hero.x,
      y: this.hero.y - 8,
      scale: 0,
      duration: 380,
      ease: 'Sine.easeIn',
    });
    image.destroy();
    findTreasure(id);
    this.showHome(treasure);
    const left = TREASURES.filter((other) => !isFound(other.id)).length;
    if (!left) await this.lagBehind();
    sessionStore.setState({ phase: 'playing' });
    showNotice(name, left ? `Faltam ${left} no espelho.` : 'Leve tudo à capitã Salina.');
  }

  private animate(
    target: Phaser.GameObjects.Image,
    config: Omit<Phaser.Types.Tweens.TweenBuilderConfig, 'targets'>,
  ): Promise<void> {
    return new Promise((resolve) => {
      this.tweens.add({ targets: target, ...config, onComplete: () => resolve() });
    });
  }

  /** O reflexo do herói não vai embora quando ele vai. */
  private async lagBehind(): Promise<void> {
    await this.wait(500);
    this.hero.face('up');
    this.reflections.update(16);
    const looking = this.hero.frame.name;
    this.hero.face('down');
    this.reflections.hold(this.hero, looking);
    playSound('flicker');
    // Mostra o reflexo acima da caixa de fala.
    this.focus = { x: this.hero.x + 20, y: this.hero.y + 28 };
    const back = resolveOasisCollision({ x: this.hero.x + 46, y: this.hero.y - 26 }, this.people);
    this.tweens.add({ targets: this.hero, ...back, duration: 900 });
    await this.wait(1500);
    this.hero.face('left');
    await this.talk('', reflectionLines);
    await this.glimpse('mirror');
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = undefined;
    this.reflections.release();
    this.ripple(this.hero, 50);
    await this.wait(300);
  }

  /** No barco da capitã, depois de recuperada. */
  private showHome({ id, home }: Treasure): void {
    const depth = id === 'leme' ? OASIS.ship.y + 1 : home.y;
    this.add.image(home.x, home.y, oasisArt(id)).setOrigin(0.5, 1).setDepth(depth);
    if (id === 'lanterna')
      addGlow(this, home.x, home.y - 18, {
        radius: 54,
        alpha: 0.5,
        depth: this.front - 1,
        color: 0xffc070,
      });
  }

  // Festa.

  private async talkToSalina(): Promise<void> {
    const { oasis } = progressStore.getState();
    if (isGulaBeaten()) return this.talk('Capitã Salina', reunionLines.salina);
    if (oasis === 'finished') return this.talk('Capitã Salina', salinaTalks.finished);
    if (oasis === 'asked') {
      if (!hasAllTreasures()) return this.talk('Capitã Salina', salinaTalks.asked);
      await this.talk('Capitã Salina', salinaTalks.ready);
      return this.celebrate();
    }
    await this.talk('Capitã Salina', salinaTalks.arrived);
    progressStore.setState({ oasis: 'asked' });
    return undefined;
  }

  private async celebrate(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    const camera = this.cameras.main;
    camera.fadeOut(700, 20, 14, 52);
    await this.wait(900);
    this.moveToParty();
    this.dusk.fall(0);
    this.focus = { x: OASIS.ship.x, y: OASIS.ship.y + 34 };
    await this.wait(300);
    camera.fadeIn(1200, 20, 14, 52);
    await this.wait(1500);
    await this.say('Capitã Salina', festivalLines.gather);
    const [bell] = TREASURES;
    for (let i = 0; i < 3; i++) {
      playBell(BELL);
      if (bell)
        addPulse(this, bell.home.x, bell.home.y - 16, {
          radius: 90 + i * 40,
          depth: this.front,
          color: GOLD,
        });
      for (const { x, y } of this.people)
        if (i === 2) floatText(this, { x, y: y - 36 }, '!', '#ffe3b0', true);
      await this.wait(850);
    }
    await this.say('Todo mundo', [festivalLines.call]);
    await this.wait(1700);
    await this.say('Silêncio', festivalLines.hush);
    // A água responde.
    playSound('splash');
    this.dusk.flood();
    this.focus = { x: 470, y: 410 };
    for (let i = 0; i < 7; i++) {
      this.ripple({ x: 330 + ((i * 97) % 330), y: 380 + ((i * 53) % 130) }, 40 + i * 8);
      await this.wait(420);
    }
    await this.wait(900);
    await this.say('Maré', festivalLines.mare);
    const mare = this.people.find(({ id }) => id === 'mare');
    if (mare)
      for (let i = 0; i < 4; i++) {
        playSound('splash');
        playSparks(this, { x: mare.x, y: mare.y - 4 }, WATER_COLORS, 14, this.front);
        this.hop('mare');
        await this.wait(420);
      }
    this.focus = { x: OASIS.ship.x, y: OASIS.ship.y + 54 };
    await this.wait(900);
    await this.say('Capitã Salina', festivalLines.salina);
    await this.comeHome();
    this.focus = undefined;
    progressStore.setState({ oasis: 'finished' });
    sessionStore.setState({ phase: 'playing' });
    this.reward(FESTIVAL_XP);
    showNotice('Um dedo de água', 'E, no meio do espelho, o reflexo de uma porta.');
    this.openDoor();
  }

  /** A porta do banquete se abre de cabeça para baixo, só no espelho. */
  private openDoor(): void {
    const { x, y } = OASIS.door;
    const door = this.add
      .image(x, y, banquetArt('door'))
      .setOrigin(0.5, 0)
      .setFlipY(true)
      .setDepth(0.9)
      .setAlpha(0);
    const glow = addGlow(this, x, y + 54, {
      radius: 90,
      alpha: 0,
      depth: this.front - 1,
      color: 0xffd9a0,
    });
    this.tweens.add({ targets: door, alpha: 0.85, duration: 1400 });
    this.tweens.add({ targets: glow, alpha: 0.55, duration: 1400, yoyo: true, repeat: -1 });
    this.time.addEvent({
      delay: 1900,
      loop: true,
      callback: () => this.ripple({ x, y: y + 40 }, 60),
    });
    this.interactions.push({
      x,
      y: y + 8,
      label: banquetLabels.enter,
      run: async () => {
        playSound('splash');
        for (const reach of [30, 60, 90]) this.ripple({ x, y }, reach);
        this.leaveTo('Banquet');
      },
    });
  }

  /** Uma pata do tamanho de uma casa, com uma escada pendurada. */
  private dockTurtle(): void {
    const { x, y } = OASIS.climb;
    this.add
      .image(x + 78, y + 84, caravanArt('leg'))
      .setOrigin(0.5, 1)
      .setFlipX(true)
      .setDepth(y - 8);
    this.add.image(x, y, caravanArt('ladder')).setOrigin(0.5, 1).setDepth(y);
    this.interactions.push({
      x: x - 4,
      y: y - 14,
      label: caravanLabels.climb,
      isActive: () => progressStore.getState().gula === 'told',
      run: async () => this.leaveTo('Caravan'),
    });
  }

  /** Tonho encontra a mulher de novo. */
  private async reunite(): Promise<void> {
    const tonho = this.villagerOf('tonho');
    const ondina = this.villagerOf('ondina');
    if (!tonho || !ondina) return;
    sessionStore.setState({ phase: 'cutscene' });
    const seat = { x: tonho.x, y: tonho.y };
    tonho.settleAt({ x: 610, y: 470 });
    ondina.face('up');
    this.hero.face('right');
    this.focus = { x: 580, y: 400 };
    await this.wait(900);
    tonho.face('up');
    await new Promise<void>((resolve) => {
      this.tweens.add({
        targets: tonho,
        ...seat,
        duration: 1700,
        onUpdate: () => tonho.settleShadow(),
        onComplete: () => resolve(),
      });
    });
    tonho.lookAt(ondina);
    ondina.lookAt(tonho);
    await this.wait(500);
    await this.say('Seu Tonho', reunionLines.tonho);
    await this.wait(1000);
    await this.say('Dona Ondina', reunionLines.ondina);
    addPulse(this, seat.x + 18, seat.y - 18, { radius: 80, depth: this.front, color: GOLD });
    this.hop('mare');
    await this.wait(1200);
    this.focus = { x: smallGula.x - 30, y: smallGula.y + 16 };
    await this.wait(900);
    await this.say('Gula', reunionLines.gula);
    await this.say('Capitã Salina', reunionLines.salina);
    this.focus = undefined;
    progressStore.setState({ gula: 'told' });
    sessionStore.setState({ phase: 'playing' });
    showNotice('Uma vila que anda', 'Suba na tartaruga, na margem perto do barco de areia.');
  }

  /** Todos se juntam diante do barco, menos Tonho, que foi jantar. */
  private moveToParty(): void {
    this.people = this.people.map((npc) => ({
      ...npc,
      ...npc.party,
      talks: npc.later ?? npc.talks,
    }));
    for (const npc of this.people) {
      this.villagerOf(npc.id)?.settleAt(npc);
      const spot = this.interactions.find(({ who }) => who === npc.id);
      if (spot) Object.assign(spot, { x: npc.x, y: npc.y });
    }
    this.villagerOf('tonho')?.setVisible(false);
    const spot = resolveOasisCollision({ x: 508, y: 372 }, this.people);
    this.hero.setPosition(spot.x, spot.y);
    this.hero.face('up');
  }

  /** Tonho volta do jantar sem lembrar de quem ama. */
  private async comeHome(): Promise<void> {
    const tonho = this.villagerOf('tonho');
    const ondina = this.villagerOf('ondina');
    if (!tonho || !ondina) return;
    const to = { x: 612, y: 414 };
    tonho.settleAt({ x: 700, y: 520 });
    tonho.setVisible(true).face('up');
    this.focus = { x: 590, y: 400 };
    ondina.face('down');
    await this.say('Dona Ondina', festivalLines.ondina);
    await new Promise<void>((resolve) => {
      this.tweens.add({
        targets: tonho,
        ...to,
        duration: 2600,
        onUpdate: () => tonho.settleShadow(),
        onComplete: () => resolve(),
      });
    });
    tonho.lookAt(ondina);
    ondina.lookAt(tonho);
    await this.wait(500);
    await this.say('Seu Tonho', festivalLines.tonho);
    await this.wait(900);
    await this.say('Dona Ondina', festivalLines.ondinaAfter);
    await this.wait(500);
    await this.say('Capitã Salina', festivalLines.invitation);
    // Fica ali mesmo, perto dela.
    this.people = this.people.map((npc) => (npc.id === 'tonho' ? { ...npc, ...to } : npc));
    const spot = this.interactions.find(({ who }) => who === 'tonho');
    if (spot) Object.assign(spot, to);
  }

  private hop(id: string): void {
    const villager = this.villagerOf(id);
    if (!villager) return;
    this.tweens.add({
      targets: villager,
      y: villager.y - 9,
      duration: 170,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  private async say(speaker: string, lines: readonly string[]): Promise<void> {
    await this.talk(speaker, lines);
    sessionStore.setState({ phase: 'cutscene' });
  }

  /** Grãos de sal no vento. */
  private createAir(): void {
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: -40, max: OASIS.width },
        y: { min: 0, max: OASIS.height },
        speedX: { min: 10, max: 26 },
        speedY: { min: -6, max: 6 },
        lifespan: { min: 3000, max: 6000 },
        alpha: { values: [0, 1, 0.4, 1, 0] },
        scale: { min: 1, max: 2 },
        tint: SALT_COLORS,
        frequency: 60,
        advance: 6000,
      })
      .setDepth(this.front);
  }
}
