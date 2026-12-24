import type * as Phaser from 'phaser';
import { GUIDE } from '@/content/dialogues/chapterOne';
import {
  dreamGames,
  dreamLabels,
  dreamTalks,
  dreamVillagers,
} from '@/content/dialogues/chapterTen';
import { guideFrame, guideName, guides } from '@/content/guides';
import { AURORA, BUILDINGS, CRITTERS, FOREST, PARTY, PROPS } from '@/content/maps/aurora';
import { DREAM } from '@/content/maps/dream';
import { auroraNpcs, duda, IVO } from '@/content/npcs/aurora';
import { maelisGirl } from '@/content/npcs/dream';
import type { Npc } from '@/content/npcs/types';
import type { DialogueLine } from '@/core/dialogue/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { type ProgressState, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { GUIDE_SHEET } from '../entities/Guide';
import { Villager } from '../entities/Villager';
import { Butterfly } from '../village/Butterfly';
import { Chicken } from '../village/Chicken';
import { addFalls } from '../village/Falls';
import { AdventureScene } from './AdventureScene';
import { isVillageBlocked, resolveVillageCollision } from './villageLayout';

const key = (kind: string) => `village-${kind}`;
const SCENERY = [...BUILDINGS, ...PROPS, ...FOREST, ...PARTY];
const DREAM_AREA = { name: 'Soníria', width: AURORA.width, height: AURORA.height };
const LITTLE = maelisGirl.id;

const npcOf = (id: string): Npc => {
  const found = [...auroraNpcs, duda, IVO, maelisGirl].find((npc) => npc.id === id) as Npc;
  return { ...found, talks: dreamVillagers[id] ?? [] };
};
const PEOPLE = ['bram', 'ivo', LITTLE, 'mercador', 'duda'];

/** Acerta a conta do sonho, que é honesta. */
function tally(who: keyof NonNullable<ProgressState['dream']>): void {
  const { dream, guidePoints, heroPoints } = progressStore.getState();
  const now = dream ?? { guide: guidePoints, hero: heroPoints };
  progressStore.setState({ dream: { ...now, [who]: now[who] + 1 } });
  playSound('select');
}

/** Soníria: a Aurora que nunca queimou. Não há saída marcada. */
export class DreamScene extends AdventureScene {
  protected readonly area = DREAM_AREA;
  protected override readonly respawn = 'Dream';
  private chickens: Chicken[] = [];
  private butterflies: Butterfly[] = [];
  private perch!: Phaser.GameObjects.Image;
  private runIn = 0;
  private chat = 0;
  private pulls = 0;
  private hasGreeted = false;

  constructor() {
    super('Dream');
  }

  override preload(): void {
    super.preload();
    const kinds = new Set(SCENERY.map((prop) => prop.kind));
    for (const kind of ['ground', ...kinds])
      this.load.image(key(kind), `assets/village/${kind}.png`);
    this.load.spritesheet(key('chicken'), 'assets/village/chicken.png', Chicken.FRAME);
    this.load.spritesheet(key('cat'), 'assets/village/cat.png', {
      frameWidth: 34,
      frameHeight: 24,
    });
    for (const id of PEOPLE) Villager.preload(this, npcOf(id));
  }

  protected spawnPoint(): Point {
    return AURORA.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return resolveVillageCollision(point, false);
  }

  protected blocksShot(point: Point): boolean {
    return isVillageBlocked(point);
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    heroVitals.restore();
    this.runIn = 1500;
    this.chat = 0;
    this.pulls = 0;
    this.hasGreeted = false;
    this.add.image(0, 0, key('ground')).setOrigin(0);
    for (const { kind, x, y } of SCENERY)
      this.add.image(x, y, key(kind)).setOrigin(0.5, 1).setDepth(y);
    addFalls(this, AURORA.waterfall, AURORA.creek.width);
    this.createCritters();
    this.seatGuide();
    this.interactions = [
      this.addVillager(npcOf('bram'), (usual) => this.hammer(usual)),
      this.addVillager(npcOf('ivo')),
      this.addVillager(npcOf(LITTLE)),
      this.addVillager(npcOf('mercador'), (usual) => this.cups(usual)),
      this.addVillager(npcOf('duda')),
      {
        ...DREAM.door,
        label: `Falar com ${this.guideTitle}`,
        run: () => this.talkToGuide(),
      },
      {
        x: 494,
        y: 584,
        label: dreamLabels.table,
        run: () => this.say(dreamTalks.table),
      },
      {
        x: AURORA.gate.x,
        y: AURORA.gate.y - 66,
        label: dreamLabels.gate,
        run: () => this.say(dreamTalks.gate),
      },
    ];
  }

  private get guideTitle(): string {
    const { guide } = progressStore.getState();
    const kind = guides.find(({ id }) => id === guide);
    return kind ? guideName(kind) : 'o guia';
  }

  /** No telhado, no lugar que escolheu. */
  private seatGuide(): void {
    const { guide } = progressStore.getState();
    const row = Math.max(
      0,
      guides.findIndex(({ id }) => id === guide),
    );
    const { x, y } = DREAM.roof;
    this.perch = this.add
      .image(x, y, GUIDE_SHEET, row * guideFrame.columns)
      .setOrigin(0.5, 1)
      .setDepth(320);
    this.tweens.add({ targets: this.perch, y: y - 3, duration: 900, yoyo: true, repeat: -1 });
  }

  private createCritters(): void {
    const { chickens, cat, butterflies } = CRITTERS;
    this.chickens = Array.from(
      { length: chickens.count },
      () => new Chicken(this, key('chicken'), chickens, chickens.reach),
    );
    this.butterflies = butterflies.map((spot, i) => new Butterfly(this, spot, i));
    this.add
      .sprite(cat.x, cat.y, key('cat'))
      .setOrigin(0.5, 1)
      .setDepth(cat.y + 2);
  }

  override update(time: number, delta: number): void {
    super.update(time, delta);
    for (const chicken of this.chickens) chicken.update(Math.min(delta, 50), this.hero);
    for (const butterfly of this.butterflies) butterfly.update(time);
  }

  protected tick(deltaMs: number): void {
    if (!this.hasGreeted) {
      this.hasGreeted = true;
      void this.greet();
      return;
    }
    this.chase(deltaMs);
  }

  /** A menina corre atrás das galinhas. */
  private chase(deltaMs: number): void {
    this.runIn -= deltaMs;
    const girl = this.villagerOf(LITTLE);
    if (this.runIn > 0 || !girl) return;
    this.runIn = 2600;
    if (Math.hypot(girl.x - this.hero.x, girl.y - this.hero.y) < 60) return;
    const { x, y, reach } = CRITTERS.chickens;
    const to = {
      x: x + (Math.random() - 0.5) * reach * 2.4,
      y: y + (Math.random() - 0.5) * reach * 1.2,
    };
    this.moveVillager(LITTLE, to, true);
  }

  /** O placar, parado desde Raizalta, volta a subir. */
  private async greet(): Promise<void> {
    const { dream, guidePoints } = progressStore.getState();
    if (dream && dream.guide > guidePoints) return;
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = { x: DREAM.roof.x, y: DREAM.roof.y + 40 };
    await this.wait(1500);
    await this.tell(dreamTalks.welcome);
    sessionStore.setState({ phase: 'cutscene' });
    for (let i = 0; i < 3; i++) {
      await this.wait(700);
      tally('guide');
    }
    await this.wait(900);
    this.focus = undefined;
    sessionStore.setState({ phase: 'playing' });
  }

  private async say(lines: readonly DialogueLine[]): Promise<void> {
    await this.tell(lines);
    sessionStore.setState({ phase: 'playing' });
  }

  private async talkToGuide(): Promise<void> {
    this.hero.face('up');
    const answer = await this.choose(
      { speaker: GUIDE, text: 'Fala, {nome}. Daqui eu escuto tudo.' },
      dreamTalks.asks,
    );
    if (answer === 0) {
      await this.say(dreamTalks.chats[this.chat % dreamTalks.chats.length] ?? []);
      this.chat += 1;
    } else if (answer === 1) await this.askScore();
    else sessionStore.setState({ phase: 'playing' });
  }

  /** O guia verdadeiro roubava na conta. Este conta certo. */
  private async askScore(): Promise<void> {
    const [ask, answer, leave, stay] = dreamTalks.truth;
    if (!ask || !answer || !leave || !stay) return;
    await this.tell([ask, answer]);
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(900);
    await this.tell([leave]);
    const choice = await this.choose(stay, dreamTalks.supper);
    sessionStore.setState({ phase: 'cutscene' });
    if (choice === 0) await this.supper();
    else await this.tell(dreamTalks.dinner.slice(-1));
    sessionStore.setState({ phase: 'cutscene' });
    this.cameras.main.fadeOut(1200, 13, 10, 34);
    playSound('knock');
    await this.wait(1400);
    progressStore.setState({ soniria: 'rooms' });
    this.scene.start('Nightmare', { arrival: 'walked' });
  }

  private async supper(): Promise<void> {
    const camera = this.cameras.main;
    camera.fadeOut(500, 13, 10, 34);
    await this.wait(600);
    for (const [id, seat] of Object.entries(DREAM.seats)) {
      this.moveVillager(id, seat);
      this.villagerOf(id)?.lookAt(DREAM.supper);
    }
    this.runIn = Number.POSITIVE_INFINITY;
    this.tweens.killTweensOf(this.perch);
    this.perch.setPosition(DREAM.supper.x + 30, DREAM.supper.y + 20).setDepth(DREAM.supper.y + 20);
    this.hero.setPosition(DREAM.supper.x, DREAM.supper.y + 34);
    this.hero.face('up');
    this.focus = { ...DREAM.supper };
    camera.fadeIn(700, 13, 10, 34);
    await this.wait(900);
    await this.tell(dreamTalks.dinner.slice(0, -1));
    sessionStore.setState({ phase: 'cutscene' });
    playSound('knock');
    camera.shake(260, 0.004);
    await this.wait(900);
    await this.tell(dreamTalks.dinner.slice(-1));
  }

  /** Bram e o martelo do filho. */
  private async hammer(usual: () => Promise<void>): Promise<void> {
    await usual();
    const answer = await this.choose(dreamGames.hammerAsks, dreamGames.hammer);
    if (answer !== 0) {
      sessionStore.setState({ phase: 'playing' });
      return;
    }
    this.pulls += 1;
    if (this.pulls === 2) tally('hero');
    const lines =
      this.pulls === 1 ? dreamGames.heavy : this.pulls === 2 ? dreamGames.lifted : dreamGames.after;
    playSound(this.pulls === 1 ? 'stomp' : 'skill');
    await this.say(lines);
  }

  /** Os três copos do Mercador, sem truque. */
  private async cups(usual: () => Promise<void>): Promise<void> {
    await usual();
    const answer = await this.choose(dreamGames.cupsAsks, dreamGames.cups);
    const isRight = answer === Math.floor(Math.random() * dreamGames.cups.length);
    tally(isRight ? 'hero' : 'guide');
    await this.say(isRight ? dreamGames.won : dreamGames.lost);
  }
}
