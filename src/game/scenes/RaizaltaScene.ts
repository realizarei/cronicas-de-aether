import type * as Phaser from 'phaser';
import { stillDancing } from '@/content/dialogues/bestNight';
import { legend, nayaFalls, torenPromise, wrongWay } from '@/content/dialogues/chapterTwo';
import {
  faelarMemory,
  MIRWEN_GIFT,
  mirwenPrayer,
  torenTalks,
  ysoldeTalks,
} from '@/content/dialogues/raizalta';
import {
  RAIZALTA,
  RAIZALTA_GARLANDS,
  RAIZALTA_PADS,
  RAIZALTA_PROPS,
  RAIZALTA_WAY_DOWN,
} from '@/content/maps/raizalta';
import { guards } from '@/content/npcs/guards';
import { raizaltaNpcs } from '@/content/npcs/raizalta';
import type { Npc } from '@/content/npcs/types';
import type { SongId } from '@/content/songs';
import { keepInside, type Point } from '@/core/movement/ellipse';
import { setMuffled } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import {
  isBlessedByMirwen,
  isMotherLulled,
  progressStore,
  promise,
} from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { AETHER, addGlow, addPulse } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { BouncePad } from '../entities/BouncePad';
import { Villager } from '../entities/Villager';
import { FEAST_SPOTS, Feast, isFeastNight, ROPE_SPAWN } from '../raizalta/Feast';
import { openPanel } from '../systems/openPanel';
import { hangGarland } from '../village/Garland';
import { AdventureScene, type Arrival } from './AdventureScene';
import { PRAYER_SPOT, resolveRaizaltaCollision } from './raizaltaLayout';

const key = (kind: string) => `raizalta-${kind}`;
const WIND_SEED = 'ambarra-wind-seed';
const VINE_POST = 'cantiga-vine-post';
const LANTERN = 0xffc070;
const LEAF = 0xa3d168;
const PAD_REACH = 13;
const GUARD_COUNT = 5;
/** Onde Naya espera quando procura Cantiga: ao lado do cipó. */
const NAYA_LOST: Point = { x: 838, y: 452 };

const savedGuards = () => {
  const { roots } = progressStore.getState();
  return guards.filter(({ id }) => roots.includes(id)).length;
};

/** Capital de Raizalta: uma cidade sobre troncos cortados, onde se anda também pulando em cogumelos. */
export class RaizaltaScene extends AdventureScene {
  protected readonly area = RAIZALTA;
  private jumps: { pad: BouncePad; landing: Point }[] = [];
  /** Quem só às vezes está na cidade: os guardas já soltos e a Naya, antes de seguir viagem. */
  private passing: readonly Npc[] = [];
  private wayDown!: BouncePad;
  /** A festa, na noite em que a árvore dorme. */
  private feast: Feast | undefined;
  private mother!: Phaser.GameObjects.Image;

  constructor() {
    super('Raizalta');
  }

  override preload(): void {
    super.preload();
    const kinds = new Set(RAIZALTA_PROPS.map(({ kind }) => kind));
    for (const kind of ['ground', 'pad', 'mother-awake', ...kinds])
      this.load.image(key(kind), `assets/raizalta/${kind}.png`);
    this.load.image(WIND_SEED, 'assets/ambarra/wind-seed.png');
    this.load.image(VINE_POST, 'assets/cantiga/vine-post.png');
    for (const npc of [...raizaltaNpcs, ...guards]) Villager.preload(this, npc);
  }

  protected spawnPoint(arrival: Arrival): Point {
    // Da lenha se sobe direto para a festa.
    if (arrival === 'slid' && isFeastNight()) return ROPE_SPAWN;
    if (arrival === 'slid') return RAIZALTA.vineSpawn;
    return arrival === 'returned' ? RAIZALTA.wellSpawn : RAIZALTA.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return resolveRaizaltaCollision(point, this.passing);
  }

  /** Os tiros passam por cima do vão. */
  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    heroVitals.restore();
    const isFirst = progressStore.getState().raizalta === 'unseen';
    if (isFirst) progressStore.setState({ raizalta: 'arrived' });
    this.add.image(0, 0, key('ground')).setOrigin(0);
    for (const { kind, x, y } of RAIZALTA_PROPS) {
      const image = this.add.image(x, y, key(kind)).setOrigin(0.5, 1).setDepth(y);
      if (kind === 'mother') this.mother = image;
    }
    const { vinePost } = RAIZALTA;
    this.add.image(vinePost.x, vinePost.y, VINE_POST).setOrigin(0.5, 1).setDepth(vinePost.y);
    this.jumps = RAIZALTA_PADS.map(({ x, y, landing }) => ({
      pad: new BouncePad(this, { x, y }, key('pad'), PAD_REACH),
      landing,
    }));
    if (progressStore.getState().mother === 'farewell') this.growSeed();
    this.wayDown = new BouncePad(this, RAIZALTA_WAY_DOWN, key('pad'), PAD_REACH);
    this.createLights();
    this.createParticles();
    for (const [from, to] of RAIZALTA_GARLANDS) hangGarland(this, from, to, this.front);
    const { roots, raizalta, mother, song } = progressStore.getState();
    if (mother === 'open' || mother === 'met') this.wakeMother();
    const naya = raizaltaNpcs.filter(({ id }) => id === 'naya');
    const isLost = raizalta === 'saved' && song === 'unseen';
    this.passing = [
      ...guards.filter(({ id }) => roots.includes(id)),
      ...(isLost ? naya.map((npc) => ({ ...npc, ...NAYA_LOST })) : []),
      ...(raizalta === 'saved' ? [] : naya),
    ];
    if (isFirst) this.time.delayedCall(1500, () => void this.meetNaya());
    const isFeast = isFeastNight();
    // Nesta noite, quem mora longe desce para a praça.
    const placed = (npc: Npc): Npc => ({ ...npc, ...(isFeast ? FEAST_SPOTS[npc.id] : undefined) });
    this.passing = this.passing.map(placed);
    this.feast = isFeast ? this.openFeast() : undefined;
    if (isFeast) setMuffled(progressStore.getState().night === 'lost');
    this.events.once('shutdown', () => setMuffled(false));
    const wellSide = () =>
      keepInside(this.hero, { x: RAIZALTA.well.x, y: RAIZALTA.well.y - 8, rx: 34, ry: 18 });
    this.interactions = [
      ...raizaltaNpcs
        .filter(({ id }) => id !== 'naya')
        .map((npc) => this.addVillager(placed(npc), this.speechOf(npc))),
      ...this.passing.map((npc) => this.addVillager(npc, this.speechOf(npc))),
      ...(this.feast?.interactions ?? []),
      {
        x: RAIZALTA.vinePost.x,
        y: RAIZALTA.vinePost.y + 8,
        label: 'Descer pelo cipó até Cantiga',
        isActive: () => progressStore.getState().raizalta === 'saved' && !isFeastNight(),
        run: () => this.goToCantiga(),
      },
      {
        // A beirada mais perto de quem chega: dá para pular de qualquer lado.
        get x() {
          return wellSide().x;
        },
        get y() {
          return wellSide().y;
        },
        label: 'Pular no poço',
        isActive: () =>
          ['descending', 'saved'].includes(progressStore.getState().raizalta) && !isFeastNight(),
        run: () => this.dive(),
      },
      {
        ...RAIZALTA.door,
        label: 'Atravessar a porta',
        isActive: () => ['open', 'met'].includes(progressStore.getState().mother),
        run: async () => this.leaveTo('Heartwood'),
      },
      {
        x: RAIZALTA.seed.x,
        y: RAIZALTA.seed.y + 4,
        label: 'Voar na semente até Âmbarra',
        isActive: () => progressStore.getState().mother === 'farewell',
        run: async () => this.flyTo('Dunes'),
      },
      { ...PRAYER_SPOT, label: 'Rezar para Mirwen', run: () => this.pray() },
    ];
  }

  /** Naya cai do céu, bem em cima do guia. */
  private async meetNaya(): Promise<void> {
    const naya = this.villagerOf('naya');
    if (sessionStore.getState().phase !== 'playing' || !naya) {
      this.time.delayedCall(300, () => void this.meetNaya());
      return;
    }
    naya.setVisible(false);
    await this.tell(nayaFalls.landing);
    const { x, y } = naya;
    naya.setVisible(true).setDepth(this.front);
    playSound('roll');
    this.tweens.add({
      targets: naya,
      y: { from: y - 260, to: y },
      angle: { from: -200, to: 0 },
      duration: 620,
      ease: 'Quad.easeIn',
    });
    await this.wait(620);
    naya.setDepth(y);
    playSound('stomp');
    this.cameras.main.shake(260, 0.007);
    playSparks(this, { x, y }, [0xc4dc7e, 0x8fbd60, 0xffffff], 34, this.front);
    this.companion?.squash();
    await this.wait(500);
    naya.lookAt(this.hero);
    await this.tell(nayaFalls.crash);
    naya.face('down');
    sessionStore.setState({ phase: 'playing' });
  }

  /** Na primeira vez, um guia e uma cartógrafa mostram o caminho. Dá errado duas vezes. */
  private async goToCantiga(): Promise<void> {
    const naya = this.villagerOf('naya');
    if (progressStore.getState().song === 'unseen' && naya && this.companion) {
      await this.tell(wrongWay.asks);
      await this.wander({ x: 236, y: 446 }, wrongWay.temple);
      await this.wander({ x: 262, y: 778 }, wrongWay.market);
      await this.wander({ x: 862, y: 446 }, wrongWay.fish);
      sessionStore.setState({ phase: 'playing' });
    }
    this.leaveTo('Cantiga', 'slid');
  }

  private async wander(to: Point, lines: Parameters<typeof this.tell>[0]): Promise<void> {
    const camera = this.cameras.main;
    camera.fadeOut(420, 6, 4, 15);
    await this.wait(900);
    this.hero.setPosition(to.x, to.y).face('down');
    this.villagerOf('naya')?.settleAt({ x: to.x + 28, y: to.y + 2 });
    this.companion?.comeBack(to);
    camera.fadeIn(420, 6, 4, 15);
    await this.wait(700);
    await this.tell(lines);
  }

  protected override get song(): SongId | undefined {
    return isFeastNight() ? 'party' : super.song;
  }

  private openFeast(): Feast {
    return new Feast({
      scene: this,
      hero: this.hero,
      front: this.front,
      rope: VINE_POST,
      tell: (lines) => this.tell(lines),
      choose: (line, options, isFading) => this.choose(line, options, isFading),
      wait: (ms) => this.wait(ms),
      companion: () => this.companion,
      villager: (id) => this.villagerOf(id),
      look: (at) => {
        this.focus = at;
      },
      leave: () => this.leaveTo('Woodlot'),
      dawn: () => this.scene.start('Raizalta', { arrival: 'returned' }),
    });
  }

  protected tick(deltaMs: number): void {
    this.feast?.update(deltaMs);
    if (this.wayDown.steppedBy(this.hero)) {
      this.wayDown.squash();
      this.flyTo('King');
      return;
    }
    const jump = this.jumps.find(({ pad }) => pad.steppedBy(this.hero));
    if (!jump) return;
    jump.pad.squash();
    void this.leap(jump.landing);
  }

  /** Quem tem falas que acompanham a história. Os outros seguem as próprias conversas. */
  private speechOf({ id, name }: Npc): ((next: () => Promise<void>) => Promise<void>) | undefined {
    const party = this.feast?.speechOf(id);
    if (party) return party;
    if (id === 'ysolde') return () => this.talkToYsolde(name);
    if (id === 'faelar')
      return (next) => (isMotherLulled() ? this.talk(name, faelarMemory) : next());
    if (id === 'luri')
      return async (next) => {
        await next();
        await openPanel('support');
      };
    if (id === 'toren') return (next) => this.talkToToren(name, next);
    return undefined;
  }

  private async talkToToren(name: string, usual: () => Promise<void>): Promise<void> {
    const { raizalta, puppeteer, promised, kept } = progressStore.getState();
    if (puppeteer === 'defeated') {
      const hasAll = savedGuards() === GUARD_COUNT;
      await this.tell(hasAll ? torenPromise.kept : torenPromise.missing);
      if (hasAll && promised.includes('toren') && !kept.includes('toren'))
        progressStore.setState({ kept: [...kept, 'toren'] });
    } else if (raizalta === 'finished') {
      await this.tell(torenPromise.tells);
      const answer = await this.choose(torenPromise.asks, torenPromise.answers);
      if (answer === 0) promise('toren');
      await this.tell(answer === 0 ? torenPromise.yes : torenPromise.no);
      progressStore.setState({ raizalta: 'descending' });
    } else if (raizalta === 'descending') {
      await this.talk(name, torenTalks.descending);
      return;
    } else {
      await usual();
      return;
    }
    sessionStore.setState({ phase: 'playing' });
  }

  /** Pula no poço de seiva e cai nas raízes. */
  private async dive(): Promise<void> {
    const { x, y } = RAIZALTA.well;
    await this.leap({ x, y: y - 20 });
    this.hero.setVisible(false);
    playSparks(this, { x, y: y - 24 }, [0xffffff, 0xa6f4ee, AETHER], 30, y + 2);
    this.leaveTo('Roots', 'flown');
  }

  private async talkToYsolde(name: string): Promise<void> {
    const { raizalta, puppeteer, song } = progressStore.getState();
    if (raizalta === 'unseen') return;
    if (raizalta === 'descending' && puppeteer === 'defeated') {
      await this.talk(name, ysoldeTalks.defeated);
      progressStore.setState({ raizalta: 'saved' });
      return;
    }
    if (raizalta === 'saved' && song === 'told') {
      await this.talkAboutMother(name);
      return;
    }
    if (raizalta === 'saved' && song === 'sung') {
      await this.talk(name, ysoldeTalks.sung);
      progressStore.setState({ song: 'told' });
      return;
    }
    if (raizalta === 'arrived') {
      await this.tell(legend);
      progressStore.setState({ raizalta: 'heard' });
      sessionStore.setState({ phase: 'playing' });
      return;
    }
    await this.talk(name, ysoldeTalks[raizalta]);
    if (raizalta === 'prayed') progressStore.setState({ raizalta: 'finished' });
  }

  /** Da porta aberta até a despedida. */
  private async talkAboutMother(name: string): Promise<void> {
    const { mother } = progressStore.getState();
    if (mother === 'asleep') {
      await this.talk(name, ysoldeTalks.opening);
      progressStore.setState({ mother: 'open' });
      this.wakeMother();
    } else if (mother === 'lulled') {
      if (progressStore.getState().night === 'after') await this.tell(stillDancing.morning);
      await this.talk(name, ysoldeTalks.farewell);
      progressStore.setState({ mother: 'farewell' });
      this.growSeed();
    } else await this.talk(name, mother === 'farewell' ? ysoldeTalks.peace : ysoldeTalks.open);
  }

  /** A semente gigante brota na chegada quando a história do reino termina. */
  private growSeed(): void {
    const { x, y } = RAIZALTA.seed;
    this.add.image(x, y, WIND_SEED).setOrigin(0.5, 1).setDepth(y);
    addGlow(this, x, y - 56, { radius: 46, alpha: 0.4, depth: y + 1 });
  }

  /** Com a porta aberta, ela fica de olhos abertos sobre a cidade. */
  private wakeMother(): void {
    const { x, y } = RAIZALTA.mother;
    this.mother.setTexture(key('mother-awake'));
    this.cameras.main.shake(700, 0.005);
    for (const side of [-38, 38])
      addGlow(this, x + side, y - 104, { radius: 36, alpha: 0.7, depth: y + 1, color: 0xff7a3c });
    addGlow(this, RAIZALTA.door.x, RAIZALTA.door.y - 22, {
      radius: 40,
      alpha: 0.7,
      depth: y + 1,
      color: 0xffb84d,
    });
  }

  /** Mirwen abençoa quem reza, e a árvore-mãe acorda por um instante. */
  private async pray(): Promise<void> {
    this.hero.face('up');
    if (isBlessedByMirwen()) {
      await this.talk('Templo de Mirwen', mirwenPrayer.again);
      return;
    }
    await this.talk('Templo de Mirwen', mirwenPrayer.hero);
    sessionStore.setState({ phase: 'cutscene' });
    const { x, y } = RAIZALTA.shrine;
    const light = addGlow(this, x, y - 46, {
      radius: 110,
      alpha: 0,
      depth: this.front,
      color: LEAF,
    });
    this.tweens.add({ targets: light, alpha: 0.8, duration: 900 });
    const petals = this.add
      .particles(x, y - 80, pixelTexture(this), {
        x: { min: -50, max: 50 },
        speedY: { min: 12, max: 30 },
        speedX: { min: -14, max: 14 },
        lifespan: 2600,
        scale: { min: 1, max: 2 },
        alpha: { start: 1, end: 0 },
        tint: [0xffffff, 0xffe3ee, 0xf7b4d2],
        frequency: 28,
      })
      .setDepth(this.front);
    await this.wait(1000);
    await this.talk('Mirwen', mirwenPrayer.goddess);
    sessionStore.setState({ phase: 'cutscene' });
    petals.stop();
    for (const radius of [60, 110])
      addPulse(this, this.hero.x, this.hero.y - 14, { radius, depth: this.front, color: LEAF });
    this.tweens.add({ targets: light, alpha: 0, duration: 700 });
    await this.wait(900);
    await this.stirMother();
    progressStore.setState({ raizalta: 'prayed' });
    sessionStore.setState({ phase: 'playing' });
    showNotice(MIRWEN_GIFT.name, MIRWEN_GIFT.description);
  }

  private async stirMother(): Promise<void> {
    const { x, y } = RAIZALTA.mother;
    const camera = this.cameras.main;
    camera.shake(1600, 0.003);
    this.focus = { x, y: y - 90 };
    await this.wait(1500);
    this.mother.setTexture(key('mother-awake'));
    const eyes = [-38, 38].map((side) =>
      addGlow(this, x + side, y - 104, { radius: 34, alpha: 0.7, depth: y + 1, color: 0xffc861 }),
    );
    camera.shake(350, 0.008);
    await this.wait(1500);
    this.mother.setTexture(key('mother'));
    for (const eye of eyes) eye.destroy();
    await this.wait(900);
    this.focus = undefined;
    await this.wait(700);
  }

  private createLights(): void {
    for (const { kind, x, y } of RAIZALTA_PROPS) {
      if (kind === 'lantern')
        addGlow(this, x + 3, y - 31, { radius: 34, alpha: 0.55, depth: y + 1, color: LANTERN });
      if (kind === 'sap') addGlow(this, x, y - 22, { radius: 62, alpha: 0.5, depth: y + 1 });
      if (kind === 'shrine')
        addGlow(this, x, y - 46, { radius: 40, alpha: 0.45, depth: y + 1, color: AETHER });
    }
  }

  private createParticles(): void {
    const { width, height } = RAIZALTA;
    const pixel = pixelTexture(this);
    this.add
      .particles(0, 0, pixel, {
        x: { min: 0, max: width },
        y: { min: 0, max: height },
        speed: { min: 3, max: 12 },
        lifespan: { min: 2600, max: 5200 },
        alpha: { values: [0, 1, 0.3, 1, 0] },
        scale: { min: 1, max: 2 },
        tint: [0xffe27a, 0x8df3d4, 0xd6ee86],
        frequency: 45,
        advance: 5000,
      })
      .setDepth(this.front);
    this.add
      .particles(0, 0, pixel, {
        x: { min: -40, max: width },
        y: { min: -20, max: height },
        speedX: { min: 5, max: 16 },
        speedY: { min: 10, max: 24 },
        lifespan: { min: 4000, max: 7000 },
        alpha: { values: [0, 0.9, 0.9, 0] },
        scale: 2,
        tint: [0xa3d168, 0x6fb25e, 0xd6ee86],
        frequency: 160,
        advance: 7000,
      })
      .setDepth(this.front);
  }
}
