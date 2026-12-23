import type * as Phaser from 'phaser';
import {
  jocaTalks,
  LULLABY,
  lumeTalks,
  nereTalks,
  nightOfSong,
  SONG_GIFT,
  VERSES,
  type VerseId,
} from '@/content/dialogues/cantiga';
import { guideInCantiga } from '@/content/dialogues/chapterTwo';
import { BELLS, CANTIGA, CANTIGA_FERRIES, CANTIGA_PROPS } from '@/content/maps/cantiga';
import { cantigaNpcs, type LakeNpc } from '@/content/npcs/cantiga';
import type { Point } from '@/core/movement/ellipse';
import { showNotice } from '@/shared/stores/noticeStore';
import { playerStore } from '@/shared/stores/playerStore';
import { isSongSung, learnVerse, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { BELL_COLORS, BellGarden } from '../cantiga/BellGarden';
import { Fireflies } from '../cantiga/Fireflies';
import { LilyFerry } from '../cantiga/LilyFerry';
import { Night } from '../cantiga/Night';
import { floatText, playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { AETHER, addGlow, addPulse, GOLD } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { Villager } from '../entities/Villager';
import { AdventureScene, type Interaction } from './AdventureScene';
import { resolveCantigaCollision } from './cantigaLayout';

const key = (kind: string) => `cantiga-${kind}`;
const MOTHER = 'raizalta-mother';
const MOTHER_AWAKE = 'raizalta-mother-awake';
const SONG_XP = 120;
/** Quanto tempo o Joca quer de silêncio, e até onde é "do lado dele". */
const SIT_MS = 6000;
const SIT_REACH = 52;
const WATER = [0xffffff, 0xffe3b0, 0xa4dcf4];

const hasVerse = (id: VerseId) => progressStore.getState().verses.includes(id);
const hasAllVerses = () => VERSES.every(hasVerse);

/** Vila no meio de um lago: três versos para aprender e uma noite para cantar. */
export class CantigaScene extends AdventureScene {
  protected readonly area = CANTIGA;
  /** Ligado antes de recomeçar a cena já de noite, para a canção. */
  private singing = false;
  private people: readonly LakeNpc[] = [];
  private ferries: LilyFerry[] = [];
  private fireflies: Fireflies | undefined;
  private garden: BellGarden | undefined;
  private night: Night | undefined;
  private lotus!: Phaser.GameObjects.Image;
  /** Tempo parado ao lado do Joca. Sem valor enquanto ele não pediu. */
  private sitting: number | undefined;
  private lastSpot: Point = { x: 0, y: 0 };

  constructor() {
    super('Cantiga');
  }

  override preload(): void {
    super.preload();
    const bells = BELLS.flatMap((_, i) => [`bell-${i}`, `bell-${i}-lit`]);
    const kinds = CANTIGA_PROPS.map(({ kind }) => kind);
    const loose = ['ground', 'lotus', 'lotus-open', 'ferry', 'firefly', 'fish', 'sky-lantern'];
    for (const kind of new Set([...loose, ...bells, ...kinds]))
      this.load.image(key(kind), `assets/cantiga/${kind}.png`);
    this.load.image(MOTHER, 'assets/raizalta/mother.png');
    this.load.image(MOTHER_AWAKE, 'assets/raizalta/mother-awake.png');
    for (const npc of cantigaNpcs) Villager.preload(this, npc);
  }

  protected spawnPoint(): Point {
    return this.singing ? CANTIGA.singer : CANTIGA.spawn;
  }

  protected resolveCollision(point: Point): Point {
    const docks = this.ferries.flatMap(({ dock }) => (dock ? [dock] : []));
    return resolveCantigaCollision(point, this.people, docks);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    heroVitals.restore();
    if (progressStore.getState().song === 'unseen') {
      progressStore.setState({ song: 'searching' });
      this.time.delayedCall(2200, () => this.bark(guideInCantiga));
    }
    const isNight = this.singing || isSongSung();
    this.fireflies = undefined;
    this.garden = undefined;
    this.night = undefined;
    this.sitting = undefined;
    this.add.image(0, 0, key('ground')).setOrigin(0);
    for (const { kind, x, y } of CANTIGA_PROPS) this.addProp(kind, x, y, isNight);
    const { x, y } = CANTIGA.lotus;
    this.lotus = this.add
      .image(x, y + 6, key(isSongSung() ? 'lotus-open' : 'lotus'))
      .setOrigin(0.5, 1)
      .setDepth(y);
    this.ferries = CANTIGA_FERRIES.map((ferry) => new LilyFerry(this, ferry, key('ferry')));
    this.garden = new BellGarden(this, key, () => void this.teach('nere', nereTalks.verse));
    this.createAir(isNight);
    this.people = cantigaNpcs.map((npc) =>
      isNight ? { ...npc, ...npc.night, talks: npc.nightTalks ?? npc.talks } : npc,
    );
    this.interactions = [
      ...this.people.map((npc) => this.addVillager(npc, this.speechOf(npc))),
      this.stageInteraction(),
      {
        x: CANTIGA.post.x,
        y: CANTIGA.post.y + 10,
        label: 'Subir pelo cipó para Raizalta',
        run: async () => this.leaveTo('Raizalta', 'slid'),
      },
    ];
    if (isNight) {
      this.night = new Night(this, this.front, key('sky-lantern'));
      if (!this.singing) this.night.keepReleasing();
    }
  }

  private addProp(kind: string, x: number, y: number, isNight: boolean): void {
    const image = this.add.image(x, y, key(kind)).setOrigin(0.5, 1).setDepth(y);
    const floats = kind === 'water-lily' || kind === 'boat';
    if (floats) {
      image.setDepth(1);
      this.tweens.add({
        targets: image,
        y: y + 2,
        duration: 1500 + (x % 7) * 120,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
    if (kind === 'paper-lantern' && !isNight)
      addGlow(this, x + 5, y - 35, { radius: 30, alpha: 0.5, depth: y + 1, color: 0xffb060 });
  }

  private stageInteraction(): Interaction {
    const { x, y } = CANTIGA.singer;
    return {
      x,
      y,
      label: 'Começar a canção',
      isActive: () => hasAllVerses() && !isSongSung(),
      run: async () => {
        if (sessionStore.getState().phase !== 'playing') return;
        sessionStore.setState({ phase: 'cutscene' });
        this.cameras.main.fadeOut(1200, 20, 14, 52);
        await this.wait(1500);
        this.singing = true;
        this.scene.restart({ arrival: 'walked' });
      },
    };
  }

  protected tick(deltaMs: number): void {
    if (this.singing) {
      this.singing = false;
      void this.singTogether();
      return;
    }
    for (const ferry of this.ferries)
      if (ferry.update(deltaMs, this.hero) === 'board') {
        void this.ride(ferry);
        return;
      }
    this.garden?.update(this.hero);
    this.fireflies?.update(deltaMs, this.hero);
    this.sit(deltaMs);
  }

  /** Os vaga-lumes pegos continuam em volta do jogador nas conversas e nas travessias. */
  protected override settle(deltaMs: number): void {
    this.fireflies?.update(deltaMs, this.hero);
  }

  private async ride(ferry: LilyFerry): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    this.hero.face('down');
    await ferry.glide(({ x, y }) => this.hero.setPosition(x, y + 3));
    sessionStore.setState({ phase: 'playing' });
  }

  private speechOf({ id, name }: LakeNpc): (() => Promise<void>) | undefined {
    if (id === 'lume') return () => this.talkToLume(name);
    if (id === 'joca') return () => this.talkToJoca(name);
    if (id === 'nere') return () => this.talkToNere(name);
    return undefined;
  }

  private async talkToLume(name: string): Promise<void> {
    if (hasVerse('lume')) await this.talk(name, lumeTalks.after);
    else if (this.fireflies?.isComplete) {
      await this.teach('lume', lumeTalks.verse);
      this.fireflies.destroy();
      this.fireflies = undefined;
    } else {
      await this.talk(name, this.fireflies ? lumeTalks.waiting : lumeTalks.ask);
      this.fireflies ??= new Fireflies(this, key('firefly'));
    }
  }

  private async talkToJoca(name: string): Promise<void> {
    if (hasVerse('joca')) {
      await this.talk(name, jocaTalks.after);
      return;
    }
    await this.talk(name, this.sitting === undefined ? jocaTalks.ask : jocaTalks.waiting);
    this.sitting = 0;
  }

  private async talkToNere(name: string): Promise<void> {
    const { song } = progressStore.getState();
    if (song === 'told') await this.talk(name, nereTalks.told);
    else if (song === 'sung') await this.talk(name, nereTalks.sung);
    else if (hasVerse('nere')) await this.talk(name, nereTalks.after);
    else {
      const met = this.garden?.hasSung ?? false;
      await this.talk(name, met ? nereTalks.retry : nereTalks.welcome);
      void this.garden?.sing();
    }
  }

  /** Quem fica parado ao lado do Joca vê o peixe pular. Andar recomeça a espera. */
  private sit(deltaMs: number): void {
    if (this.sitting === undefined) return;
    const { x, y } = this.hero;
    const moved = Math.hypot(x - this.lastSpot.x, y - this.lastSpot.y) > 0.2;
    this.lastSpot = { x, y };
    const joca = this.people.find(({ id }) => id === 'joca');
    if (!joca || moved || Math.hypot(x - joca.x, y - joca.y) > SIT_REACH) {
      this.sitting = 0;
      return;
    }
    const before = Math.floor(this.sitting / 1400);
    this.sitting += deltaMs;
    if (Math.floor(this.sitting / 1400) > before)
      floatText(this, { x: joca.x, y: joca.y - 36 }, '...', '#ffe3b0');
    if (this.sitting < SIT_MS) return;
    this.sitting = undefined;
    void this.leapFish(joca);
  }

  private async leapFish({ x, y }: Point): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    const from = { x: x + 28, y: y + 62 };
    const fish = this.add.image(from.x, from.y, key('fish')).setDepth(this.front).setScale(1.4);
    playSparks(this, from, WATER, 18, this.front);
    await new Promise<void>((resolve) => {
      this.tweens.addCounter({
        from: 0,
        to: 1,
        duration: 1100,
        onUpdate: (tween) => {
          const k = tween.getValue() ?? 1;
          fish
            .setPosition(from.x + k * 74, from.y - Math.sin(k * Math.PI) * 58)
            .setAngle(-60 + k * 120);
        },
        onComplete: () => resolve(),
      });
    });
    playSparks(this, fish, WATER, 22, this.front);
    fish.destroy();
    await this.wait(700);
    await this.teach('joca', jocaTalks.verse);
  }

  private async teach(id: VerseId, lines: readonly string[]): Promise<void> {
    const name = this.people.find((npc) => npc.id === id)?.name ?? '';
    await this.talk(name, lines);
    learnVerse(id);
    addPulse(this, this.hero.x, this.hero.y - 14, { radius: 80, depth: this.front, color: GOLD });
    const count = VERSES.filter(hasVerse).length;
    showNotice(`Verso ${count} de ${VERSES.length}`, LULLABY[id]);
  }

  /** A noite da canção. Três versos são da vila; o quarto sai da boca do jogador. */
  private async singTogether(): Promise<void> {
    const { night } = this;
    if (!night) return;
    const { lotus } = CANTIGA;
    const story = async (speaker: string, lines: readonly string[]) => {
      await this.talk(speaker, lines);
      sessionStore.setState({ phase: 'cutscene' });
    };
    sessionStore.setState({ phase: 'cutscene' });
    this.hero.face('down');
    this.focus = { x: lotus.x, y: lotus.y + 6 };
    await this.wait(900);
    await story('Mestra Nerê', nightOfSong.gather);
    for (const [i, id] of VERSES.entries()) {
      const singer = this.people.find((npc) => npc.id === id);
      if (!singer) continue;
      this.ringFrom(singer, BELL_COLORS[i] ?? GOLD);
      night.release(9 + i * 5, { x: lotus.x, y: lotus.y + 20, spread: 150 + i * 40 });
      await this.wait(900);
      await story(singer.name, [LULLABY[id]]);
    }
    await this.wait(1200);
    await story('Mestra Nerê', nightOfSong.gap);
    await this.wait(1400);
    for (const radius of [60, 120, 200]) {
      addPulse(this, this.hero.x, this.hero.y - 14, { radius, depth: this.front, color: AETHER });
      await this.wait(260);
    }
    await story(playerStore.getState().name ?? 'Você', [LULLABY.lost]);
    this.bloom();
    night.release(60, { x: CANTIGA.width / 2, y: 460, spread: 420 });
    await this.wait(2600);
    await this.showMirror(story);
    this.focus = { x: lotus.x, y: lotus.y + 6 };
    await this.wait(1700);
    await story('Mestra Nerê', nightOfSong.wonder);
    await story('Silêncio', nightOfSong.answer);
    this.focus = undefined;
    progressStore.setState({ song: 'sung' });
    night.keepReleasing();
    this.reward(SONG_XP);
    sessionStore.setState({ phase: 'playing' });
    await this.wait(2600);
    showNotice(SONG_GIFT.name, SONG_GIFT.description);
  }

  private ringFrom({ x, y }: Point, color: number): void {
    addPulse(this, x, y - 14, { radius: 90, depth: this.front, color });
    floatText(this, { x, y: y - 34 }, '♪', '#ffe3b0', true);
  }

  private bloom(): void {
    const { x, y } = CANTIGA.lotus;
    this.lotus.setTexture(key('lotus-open')).setScale(0.6, 0.8);
    this.tweens.add({
      targets: this.lotus,
      scaleX: 1,
      scaleY: 1,
      duration: 1500,
      ease: 'Elastic.easeOut',
    });
    playSparks(this, { x, y: y - 40 }, [0xffffff, 0xffd0d4, 0xff9fb0], 50, this.front);
    addPulse(this, x, y - 30, { radius: 260, depth: this.front, color: 0xff9fc8 });
  }

  /** O lago reflete a árvore-mãe de cabeça para baixo, e ela abre os olhos. */
  private async showMirror(
    story: (speaker: string, lines: readonly string[]) => Promise<void>,
  ): Promise<void> {
    const { x, y } = CANTIGA.mirror;
    this.focus = { x, y: y + 90 };
    // Acima do véu da noite, como se a água acendesse por dentro.
    const mother = this.add
      .image(x, y, MOTHER)
      .setOrigin(0.5, 0)
      .setFlipY(true)
      .setScale(0.86)
      .setTint(0x9fb8ff)
      .setAlpha(0)
      .setDepth(this.front - 1);
    const ripple = this.tweens.add({
      targets: mother,
      x: x + 2,
      scaleX: 0.88,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.tweens.add({ targets: mother, alpha: 0.62, duration: 2400 });
    await this.wait(3000);
    mother.setTexture(MOTHER_AWAKE);
    const eyes = [-33, 33].map((side) =>
      addGlow(this, x + side, y + 89, { radius: 40, alpha: 0.8, depth: this.front, color: GOLD }),
    );
    this.cameras.main.shake(500, 0.004);
    await this.wait(900);
    await story('O lago', nightOfSong.mirror);
    await this.wait(700);
    mother.setTexture(MOTHER);
    for (const eye of eyes) eye.destroy();
    await story('O lago', nightOfSong.asleep);
    this.tweens.add({ targets: mother, alpha: 0, duration: 1500 });
    this.time.delayedCall(1600, () => {
      ripple.stop();
      mother.destroy();
    });
  }

  private createAir(isNight: boolean): void {
    const { width, height } = CANTIGA;
    // Brilhos deitados na água.
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: 0, max: width },
        y: { min: 0, max: height },
        lifespan: { min: 700, max: 1600 },
        alpha: { values: [0, 1, 0] },
        scaleX: { min: 2, max: 7 },
        scaleY: 1,
        tint: isNight ? [0xc7d2ff, 0xffe3b0] : [0xffffff, 0xffe3b0, 0xffc290],
        frequency: 14,
        advance: 1600,
      })
      .setDepth(0.5);
    // Pétalas levadas pelo vento.
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: -60, max: width },
        y: { min: -20, max: height },
        speedX: { min: 10, max: 26 },
        speedY: { min: 5, max: 14 },
        lifespan: { min: 4000, max: 7000 },
        alpha: { values: [0, 1, 1, 0] },
        scale: { min: 1, max: 2 },
        tint: [0xffd0d4, 0xff9fb0, 0xfff4f4],
        frequency: 110,
        advance: 7000,
      })
      .setDepth(this.front);
  }
}
