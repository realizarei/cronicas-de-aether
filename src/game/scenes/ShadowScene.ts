import type * as Phaser from 'phaser';
import { DEVOURER } from '@/content/devourer';
import { lastNotices, shadowLines } from '@/content/dialogues/chapterEighteen';
import { guides } from '@/content/guides';
import { LAST_PLAIN } from '@/content/maps/last';
import { auroraNpcs } from '@/content/npcs/aurora';
import { scarredVesper } from '@/content/npcs/mine';
import type { Npc } from '@/content/npcs/types';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect } from '@/core/movement/rect';
import { cutMusic, setHeat, setMuffled, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import type { Daylight } from '../effects/Darkness';
import { addGlow, addPulse, GOLD } from '../effects/light';
import { addMotes } from '../effects/motes';
import { Guide } from '../entities/Guide';
import { Villager } from '../entities/Villager';
import { STALKER } from '../forest/Stalker';
import { DARK_COLORS, lastArt, loadLastArt, STAR_COLORS } from '../last/art';
import { Cage } from '../last/Cage';
import { Dangers } from '../last/Dangers';
import { ghostKey, LastDevourer } from '../last/LastDevourer';
import { MEMORY_MOVES } from '../last/memoryMoves';
import { frameBoss } from '../systems/frameBoss';
import { AdventureScene } from './AdventureScene';

const { floor } = LAST_PLAIN;
type Stage = 'shadow' | 'belly' | 'over';
const CAGES: readonly Point[] = [
  { x: 310, y: 210 },
  { x: 140, y: 270 },
  { x: 480, y: 270 },
  { x: 220, y: 384 },
  { x: 420, y: 380 },
];
let hasHeardEntry = false;

/** Quem a noite de Aurora levou, para sair de dentro dele. */
const lost = (): Npc[] =>
  progressStore.getState().gone.flatMap((id) => auroraNpcs.find((npc) => npc.id === id) ?? []);

/** A sombra com os golpes de todos os chefes, e depois a barriga dela. */
export class ShadowScene extends AdventureScene {
  protected readonly area = LAST_PLAIN;
  protected override readonly respawn = 'Shadow';
  private marks!: Phaser.GameObjects.Graphics;
  private dangers!: Dangers;
  private boss!: LastDevourer;
  private stage: Stage = 'shadow';
  private hasBegun = false;
  private isTurning = false;
  private cages: Cage[] = [];
  private left = 0;
  private handIn = 0;
  private walls!: Phaser.GameObjects.Graphics;
  private friend: Guide | undefined;

  constructor() {
    super('Shadow');
  }

  override preload(): void {
    super.preload();
    loadLastArt(this, ['floor-plain', 'cage']);
    this.load.spritesheet(STALKER.key, 'assets/devourer.png', STALKER);
    for (const { ghost } of MEMORY_MOVES) {
      const [frameWidth, frameHeight] = ghost.frame;
      if (!this.textures.exists(ghostKey(ghost.id)))
        this.load.spritesheet(ghostKey(ghost.id), `assets/${ghost.file}.png`, {
          frameWidth,
          frameHeight,
        });
    }
    for (const npc of [...auroraNpcs, scarredVesper]) Villager.preload(this, npc);
  }

  private get isOver(): boolean {
    return !['door', 'shadow'].includes(progressStore.getState().finale);
  }

  protected spawnPoint(): Point {
    return LAST_PLAIN.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return keepInsideRect(point, this.room);
  }

  /** Lá dentro, as paredes se fecham devagar. */
  private get room() {
    if (this.stage !== 'belly') return floor;
    const share = 1 - Math.max(0, this.left) / DEVOURER.belly.ms;
    const { left, right, top, bottom } = floor;
    return {
      left: left + share * 70,
      right: right - share * 70,
      top: top + 30 + share * 20,
      bottom: bottom - share * 26,
    };
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    if (this.isTurning || this.stage === 'over') return [];
    if (this.stage === 'belly') return this.cages.filter(({ alive }) => alive);
    return this.boss?.alive ? [this.boss] : [];
  }

  protected override get daylight(): Daylight | undefined {
    return this.stage === 'belly' ? { dark: 0x241f3c, night: 1 } : undefined;
  }

  protected buildWorld(): void {
    this.stage = 'shadow';
    this.hasBegun = false;
    this.isTurning = false;
    this.cages = [];
    this.friend = undefined;
    if (!this.isOver) progressStore.setState({ finale: 'shadow', stripped: 0 });
    const clear = () => {
      bossStore.setState({ name: null, intro: null });
      cutsceneStore.setState({ active: false, subtitle: null });
      setMuffled(false);
    };
    clear();
    this.events.once('shutdown', clear);
    this.add.image(0, 0, lastArt('floor-plain')).setOrigin(0).setDepth(-1);
    this.walls = this.add.graphics().setDepth(0);
    this.marks = this.add.graphics().setDepth(2);
    for (const x of [90, 250, 400, 540])
      addGlow(this, x, 66, { radius: 60, alpha: 0.4, depth: 1, color: 0x9c8cd8 });
    addMotes(this, LAST_PLAIN, {
      colors: STAR_COLORS,
      count: 40,
      depth: this.front - 3,
      look: 'glint',
    });
    addMotes(this, LAST_PLAIN, { colors: [0x6b5f9a, 0x35304c], count: 50, depth: this.front - 3 });
    this.dangers = new Dangers(
      this.marks,
      (damage, from) => this.hurtHero(damage, from),
      (danger) => {
        playSound(danger.kind === 'lane' ? 'slash' : 'stomp');
        this.cameras.main.shake(140, 0.007);
        if (danger.kind === 'disc')
          playSparks(this, danger.at, [danger.color, 0xffffff], 18, danger.at.y + 30);
      },
    );
    this.boss = new LastDevourer(
      this,
      this.controller,
      this.dangers,
      (point) => keepInsideRect(point, { left: 90, right: 530, top: 212, bottom: 404 }),
      (damage) => this.wound(damage),
      LAST_PLAIN.boss,
    );
  }

  private hurtHero(share: number, from: Point): void {
    this.controller.hurt({
      damage: Math.round(heroVitals.stats.maxHealth * share),
      critical: false,
      from,
      knockback: 130,
    });
  }

  private wound(damage: number): void {
    const { health, maxHealth } = bossStore.getState();
    bossStore.setState({ health: Math.max(maxHealth * DEVOURER.swallowAt, health - damage) });
  }

  protected tick(deltaMs: number): void {
    if (this.isOver) {
      this.leaveTo(progressStore.getState().finale === 'day' ? 'ThatDay' : 'Traveler');
      return;
    }
    if (!this.hasBegun) {
      this.hasBegun = true;
      void this.begin();
      return;
    }
    if (this.isTurning || this.stage === 'over') return;
    this.marks.clear();
    const { x, y } = this.hero;
    if (this.stage === 'shadow') {
      this.boss.update(deltaMs);
      this.focus = frameBoss(this.hero, this.boss.at, 140, 112);
      const { health, maxHealth } = bossStore.getState();
      if (health <= maxHealth * DEVOURER.swallowAt) void this.swallow();
    } else this.inside(deltaMs);
    this.dangers.update(deltaMs, { x, y });
  }

  private async begin(): Promise<void> {
    this.isTurning = true;
    const { boss } = this;
    const { name, title, health } = DEVOURER;
    this.focus = { x: boss.at.x, y: boss.at.y - 60 };
    if (!hasHeardEntry) {
      sessionStore.setState({ phase: 'cutscene' });
      boss.still(8);
      await this.wait(1200);
      await this.tell(shadowLines.enters);
      hasHeardEntry = true;
      sessionStore.setState({ phase: 'cutscene' });
      for (const frame of [20, 21, 22, 23]) {
        boss.still(frame);
        await this.wait(170);
      }
      playSound('heart');
      bossStore.setState({ intro: { name, title } });
      await this.wait(2400);
    }
    bossStore.setState({ intro: null, name, health, maxHealth: health });
    setHeat(0);
    showNotice(lastNotices.shadow.title, lastNotices.shadow.text);
    boss.resume();
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** Como o Rei Gosma, no começo de tudo. */
  private async swallow(): Promise<void> {
    this.isTurning = true;
    this.quiet();
    const { boss, hero } = this;
    boss.still(28);
    await this.tell(shadowLines.swallows.slice(0, 1));
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = { x: hero.x, y: hero.y - 20 };
    await boss.glideTo({ x: hero.x, y: hero.y + 6 }, 420);
    playSound('sink');
    this.cameras.main.fadeOut(260, 8, 6, 13);
    await this.wait(900);
    boss.hide(true);
    this.stage = 'belly';
    this.left = DEVOURER.belly.ms;
    this.handIn = 2400;
    hero.setPosition(310, 320);
    const people = lost();
    const who = ['guide', ...people.map(({ id }) => id)].slice(0, CAGES.length - 1);
    while (who.length < CAGES.length - 1) who.push('nobody');
    this.cages = [...who, 'vesper'].map(
      (id, i) =>
        new Cage(
          this,
          CAGES[i] ?? { x: 310, y: 230 },
          id,
          (cage) => void this.freed(cage),
          () => this.canHit(i),
        ),
    );
    setMuffled(true);
    this.focus = undefined;
    this.cameras.main.fadeIn(700, 8, 6, 13);
    await this.wait(800);
    await this.tell([...shadowLines.swallows.slice(1), ...shadowLines.guideCalls]);
    showNotice(lastNotices.belly.title, lastNotices.belly.text);
    heroVitals.heal(heroVitals.stats.maxHealth * 0.5);
    setHeat(1);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** O guia primeiro, a Vésper por último, e os outros em qualquer ordem. */
  private canHit(i: number): boolean {
    if (i === 0) return true;
    if (!this.cages[0]?.isOpen) return false;
    return i < this.cages.length - 1 || this.cages.slice(0, -1).every(({ isOpen }) => isOpen);
  }

  private quiet(): void {
    this.marks.clear();
    this.dangers.clear();
    this.shots.clear();
    this.controller.dropZones();
  }

  private inside(deltaMs: number): void {
    this.left -= deltaMs;
    this.handIn -= deltaMs;
    this.friend?.update(deltaMs, this.hero, this.cages.find(({ alive }) => alive)?.at);
    this.drawWalls();
    if (this.handIn <= 0) {
      this.handIn = DEVOURER.belly.everyMs;
      const { x, y } = this.hero;
      const isLane = Math.random() < 0.4;
      this.dangers.add([
        isLane
          ? {
              kind: 'lane',
              at: { x: 20, y },
              heading: { x: 1, y: 0 },
              long: 590,
              half: 22,
              waitMs: 0,
              warnMs: 1100,
              color: 0x6b5f9a,
              damage: DEVOURER.damage.belly,
            }
          : {
              kind: 'disc',
              at: { x, y },
              radius: 38,
              waitMs: 0,
              warnMs: 1050,
              color: 0x6b5f9a,
              damage: DEVOURER.damage.belly,
            },
      ]);
    }
    if (this.left > 0) return;
    this.stage = 'over';
    this.quiet();
    this.fall();
  }

  private drawWalls(): void {
    const { left, right, top, bottom } = this.room;
    const { width, height } = LAST_PLAIN;
    const now = this.time.now;
    this.walls
      .clear()
      .fillStyle(0x08060d, 1)
      .fillRect(0, 0, width, top - 34)
      .fillRect(0, bottom + 14, width, height)
      .fillRect(0, 0, left - 14, height)
      .fillRect(right + 14, 0, width, height);
    for (let y = 0; y < height; y += 22) {
      const bulge = 16 + Math.sin(now / 420 + y / 30) * 7;
      this.walls.fillEllipse(left - 14, y, bulge * 2, 34).fillEllipse(right + 14, y, bulge * 2, 34);
    }
    for (let x = 0; x < width; x += 30) {
      const bulge = 14 + Math.sin(now / 380 + x / 26) * 6;
      this.walls.fillEllipse(x, top - 34, 44, bulge * 2).fillEllipse(x, bottom + 16, 44, bulge * 2);
    }
  }

  private async freed(cage: Cage): Promise<void> {
    if (cage.who === 'guide') {
      this.meetGuide(cage.at);
      this.left = Math.max(this.left, DEVOURER.belly.ms * 0.75);
      return;
    }
    if (cage.who === 'vesper') {
      await this.meetVesper(cage.at);
      return;
    }
    const npc = lost().find(({ id }) => id === cage.who);
    if (npc) {
      const person = new Villager(this, { ...npc, ...cage.at });
      person.lookAt(this.hero);
      this.bark(shadowLines.freed(npc.name));
      this.time.delayedCall(2600, () => {
        if (person.active)
          addPulse(this, person.x, person.y - 14, { radius: 50, depth: this.front, color: GOLD });
        if (person.active) person.leave();
      });
    } else this.bark(shadowLines.nobody);
  }

  private meetGuide(at: Point): void {
    const { guide } = progressStore.getState();
    const kind = guides.find(({ id }) => id === guide) ?? guides[0];
    if (kind) {
      this.friend = new Guide(this, kind, at);
      this.friend.comeTo(this.hero);
    }
    heroVitals.heal(heroVitals.stats.maxHealth * 0.4);
    this.bark(shadowLines.guideFree);
  }

  /** O placar, parado desde Raizalta, pisca. */
  private async meetVesper(at: Point): Promise<void> {
    this.isTurning = true;
    this.stage = 'over';
    this.quiet();
    this.walls.clear();
    sessionStore.setState({ phase: 'cutscene' });
    const vesper = new Villager(this, { ...scarredVesper, ...at });
    vesper.lookAt(this.hero);
    this.focus = { x: (at.x + this.hero.x) / 2, y: (at.y + this.hero.y) / 2 - 20 };
    await this.wait(700);
    await this.tell(shadowLines.vesper);
    const { guidePoints, heroPoints } = progressStore.getState();
    await this.tell(shadowLines.score(guidePoints, heroPoints));
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(500);
    await this.tearOut();
  }

  /** O herói rasga o peito do monstro. E tudo para. */
  private async tearOut(): Promise<void> {
    playSound('critical');
    this.cameras.main.flash(700, 255, 251, 224);
    this.cameras.main.shake(900, 0.016);
    setMuffled(false);
    const { boss, hero } = this;
    boss.hide(false);
    Object.assign(boss.at, { x: 310, y: 240 });
    boss.bow();
    boss.draw();
    hero.setPosition(310, 296);
    hero.face('up');
    playSparks(this, { x: 310, y: 170 }, [...STAR_COLORS, ...DARK_COLORS], 90, this.front);
    for (const radius of [90, 170, 260])
      addPulse(this, 310, 170, { radius, depth: this.front, color: GOLD });
    this.focus = { x: 310, y: 210 };
    bossStore.setState({ name: null });
    await this.wait(1500);
    await this.tell(shadowLines.tears.slice(0, 1));
    sessionStore.setState({ phase: 'cutscene' });
    cutMusic();
    setSceneSong(undefined);
    this.tweens.pauseAll();
    await this.wait(1300);
    this.tweens.resumeAll();
    await this.tell(shadowLines.tears.slice(1));
    sessionStore.setState({ phase: 'cutscene' });
    heroVitals.restore();
    this.reward(DEVOURER.xp);
    progressStore.setState({ finale: 'day' });
    this.cameras.main.fadeOut(1500, 255, 251, 224);
    await this.wait(1700);
    this.scene.start('ThatDay', { arrival: 'walked' });
  }
}
