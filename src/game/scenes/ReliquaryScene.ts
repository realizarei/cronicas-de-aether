import {
  relicaryLines,
  tagLines,
  vitraliaLabels,
  vitraliaNotices,
} from '@/content/dialogues/chapterTwelve';
import { RELIQUARY } from '@/content/maps/vitralia';
import { trueNaya } from '@/content/npcs/cristalys';
import { scarredVesper } from '@/content/npcs/mine';
import { carteira, menino, noiva, padeiro, relicario } from '@/content/npcs/vitralia';
import { RELICARIO } from '@/content/vitralia';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect } from '@/core/movement/rect';
import { setHeat } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks, SQUASH } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { dreamMark } from '../dream/Nightmare';
import { addGlow } from '../effects/light';
import { addMotes } from '../effects/motes';
import { Villager } from '../entities/Villager';
import { frameBoss } from '../systems/frameBoss';
import type { HeroMove } from '../systems/HeroController';
import { openPanel } from '../systems/openPanel';
import { GLASS_COLORS, loadVitraliaArt, vitraliaArt } from '../vitralia/art';
import { GlassFloor } from '../vitralia/GlassFloor';
import { Relicario } from '../vitralia/Relicario';
import { SandCase } from '../vitralia/SandCase';
import { AdventureScene, type Arrival } from './AdventureScene';

const { arena, corridor, deep, own, empty, stops } = RELIQUARY;
const HALLS = [arena, corridor, deep];
const FREED = [noiva, padeiro, menino, carteira];
/** Golpe pesado perto dele cai nele. */
const AIM_AT_BOSS = 76;

/** A fala completa só da primeira vez. */
let hasHeardEntry = false;

type Stage = 'floor' | 'sand' | 'chase' | 'after';

interface Shard extends Point {
  time: number;
}

/** A sala mais funda: chão de vidro fino, as vitrines de areia e o museu vindo abaixo. */
export class ReliquaryScene extends AdventureScene {
  protected readonly area = RELIQUARY;
  protected override readonly respawn = 'Reliquary';
  private boss: Relicario | undefined;
  private cases: SandCase[] = [];
  private readonly glass = new GlassFloor();
  private marks!: Phaser.GameObjects.Graphics;
  private holes!: Phaser.GameObjects.Graphics;
  private ruin!: Phaser.GameObjects.Graphics;
  private ownCase!: Phaser.GameObjects.Sprite;
  private stage: Stage = 'floor';
  private hasBegun = false;
  private isTurning = false;
  /** A parada da fuga em que ele está. */
  private stop = 0;
  /** Até onde os escombros subiram. */
  private front_ = 0;
  private rubbleIn = 0;
  private shardIn = 0;
  private shards: Shard[] = [];

  constructor() {
    super('Reliquary');
  }

  override preload(): void {
    super.preload();
    loadVitraliaArt(this, ['floor-relic', 'boss', 'case', 'rubble']);
    for (const npc of [...FREED, trueNaya, scarredVesper, relicario]) Villager.preload(this, npc);
  }

  private get isDone(): boolean {
    const { vitralia } = progressStore.getState();
    return vitralia === 'won' || vitralia === 'told';
  }

  protected spawnPoint(): Point {
    return this.isDone ? { x: 240, y: 200 } : RELIQUARY.spawn;
  }

  protected resolveCollision(point: Point): Point {
    if (this.stage === 'floor' || this.stage === 'sand') {
      const inside = keepInsideRect(point, arena);
      return this.cases.reduce((spot, item) => {
        if (item.isOpen) return spot;
        const dx = spot.x - item.at.x;
        const dy = spot.y - (item.at.y - 4);
        const far = Math.hypot(dx, dy);
        if (far >= 19) return spot;
        const share = 19 / (far || 1);
        return { x: item.at.x + dx * share, y: item.at.y - 4 + (far ? dy * share : 19) };
      }, inside);
    }
    const options = HALLS.map((hall) => keepInsideRect(point, hall));
    const far = (spot: Point) => Math.hypot(spot.x - point.x, spot.y - point.y);
    const next = options.reduce((best, spot) => (far(spot) < far(best) ? spot : best));
    return this.stage === 'chase' ? { x: next.x, y: Math.min(next.y, this.front_) } : next;
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    if (this.isTurning || !this.boss) return [];
    if (this.stage === 'sand') return this.cases.filter((item) => item.alive);
    return this.boss.alive ? [this.boss] : [];
  }

  protected buildWorld(): void {
    // A cena é reaproveitada: morrer antes da areia deixava o ouvinte antigo para trás.
    this.events.off('friends:caged');
    this.boss = undefined;
    this.cases = [];
    this.glass.clear();
    this.shards = [];
    this.stop = 0;
    this.hasBegun = false;
    this.isTurning = false;
    this.stage = this.isDone ? 'after' : 'floor';
    this.front_ = arena.bottom;
    if (!this.isDone) progressStore.setState({ vitralia: 'relicary' });
    const clear = () => {
      bossStore.setState({ name: null, intro: null });
      cutsceneStore.setState({ active: false, subtitle: null });
    };
    clear();
    this.events.once('shutdown', clear);
    this.add.image(0, 0, vitraliaArt('floor-relic')).setOrigin(0).setDepth(-1);
    this.holes = this.add.graphics().setDepth(0);
    this.marks = this.add.graphics().setDepth(2);
    addMotes(this, RELIQUARY, {
      colors: GLASS_COLORS,
      count: 70,
      depth: this.front - 3,
      look: 'glint',
    });
    for (const [i, x] of [108, 164, 240, 316, 372].entries())
      addGlow(this, x, 46, {
        radius: 48,
        alpha: 0.5,
        depth: 1,
        color: [0xa98fd8, 0xd8839f, 0x79a8e0][i % 3],
      });
    this.ruin = this.add.graphics().setDepth(this.front - 1);
    this.add.image(empty.x, empty.y, vitraliaArt('case'), 1).setOrigin(0.5, 1).setDepth(empty.y);
    this.ownCase = this.add
      .sprite(own.x, own.y, vitraliaArt('case'), this.isDone ? 0 : 1)
      .setOrigin(0.5, 1)
      .setScale(1.6)
      .setDepth(own.y);
    if (this.isDone) {
      this.lockUp();
    }
    this.interactions = [
      {
        x: empty.x,
        y: empty.y + 12,
        label: vitraliaLabels.tag,
        isActive: () => progressStore.getState().vitralia === 'won' && !this.isTurning,
        run: () => this.readTag(),
      },
    ];
  }

  protected tick(deltaMs: number): void {
    if (!this.hasBegun) {
      this.hasBegun = true;
      if (this.stage === 'floor') void this.begin();
      return;
    }
    if (this.stage === 'after') {
      if (progressStore.getState().vitralia === 'told' && this.hero.y > arena.bottom - 4)
        this.leaveTo('Vitralia', 'returned');
      return;
    }
    if (this.isTurning) return;
    this.marks.clear();
    const { boss, hero } = this;
    if (boss) {
      boss.update(deltaMs);
      this.focus = frameBoss(hero, boss.at, 130);
    }
    for (const hole of this.glass.update(deltaMs)) {
      playSound('shatter');
      playSparks(this, hole, GLASS_COLORS, 16, hole.y + 1);
    }
    this.glass.draw(this.holes);
    this.fallThrough();
    if (this.stage === 'floor') {
      const { health, maxHealth } = bossStore.getState();
      if (health <= maxHealth * RELICARIO.sandAt) void this.turnSand();
    } else if (this.stage === 'sand') this.watchSand(deltaMs);
    else this.chase(deltaMs);
  }

  /** Golpe pesado abre o chão: nele, se estiver perto, ou na frente do herói. */
  protected override onHeroMove(move: HeroMove): void {
    if ((move !== 'heavy' && move !== 'slam') || this.stage !== 'floor') return;
    const { boss, hero } = this;
    const isNear = boss && Math.hypot(boss.at.x - hero.x, boss.at.y - hero.y) < AIM_AT_BOSS;
    const { x, y } = this.controller.facing;
    const spot = isNear ? { ...boss.at } : { x: hero.x + x * 38, y: hero.y + y * 38 };
    this.glass.crack(keepInsideRect(spot, arena));
  }

  private async begin(): Promise<void> {
    this.isTurning = true;
    sessionStore.setState({ phase: 'cutscene' });
    this.boss = new Relicario(
      {
        scene: this,
        hero: this.controller,
        shots: this.shots,
        marks: this.marks,
        keep: (point) => keepInsideRect(point, this.stage === 'chase' ? this.hallOfBoss : arena),
        crack: (point) => {
          if (this.stage === 'floor') this.glass.crack(point);
        },
        wound: (damage) => this.wound(damage),
      },
      RELIQUARY.boss,
    );
    // Na apresentação, a tela é dele.
    this.focus = { x: this.boss.at.x, y: this.boss.at.y - 56 };
    const friends = [
      new Villager(this, { ...trueNaya, x: arena.left + 30, y: arena.bottom - 90 }),
      new Villager(this, { ...scarredVesper, x: arena.right - 30, y: arena.bottom - 90 }),
    ];
    this.events.once('friends:caged', () => {
      for (const friend of friends) friend.leave();
    });
    const { name, title, health } = RELICARIO;
    if (!hasHeardEntry) {
      await this.tell(relicaryLines.enters);
      hasHeardEntry = true;
      sessionStore.setState({ phase: 'cutscene' });
      bossStore.setState({ intro: { name, title } });
      await this.wait(2400);
    }
    bossStore.setState({ intro: null, name, health, maxHealth: health });
    setHeat(0);
    showNotice(vitraliaNotices.floor.title, vitraliaNotices.floor.text);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private get hallOfBoss() {
    return this.stop < 2 ? corridor : { ...corridor, top: deep.bottom };
  }

  /** A vida não passa do ponto em que a história ainda tem o que fazer. */
  private wound(damage: number): void {
    const { health, maxHealth } = bossStore.getState();
    const least = this.stage === 'floor' ? RELICARIO.sandAt : (RELICARIO.flights[this.stop] ?? 0);
    bossStore.setState({ health: Math.max(maxHealth * least, health - damage) });
  }

  /** Cair num buraco custa vida. Para ele, custa a pose. */
  private fallThrough(): void {
    const { boss } = this;
    if (boss?.isStanding) {
      const under = this.glass.openAt(boss.at);
      if (under) {
        boss.fallIn();
        this.glass.seal(boss.at);
      }
    }
    if (!this.controller.canBeCaught || !this.glass.openAt(this.hero)) return;
    const from = { x: this.hero.x, y: this.hero.y };
    let back = RELIQUARY.spawn;
    for (let i = 0; i < 16; i++) {
      const angle = (i / 8) * Math.PI;
      const far = i < 8 ? 34 : 56;
      const spot = keepInsideRect(
        { x: from.x + Math.cos(angle) * far, y: from.y + Math.sin(angle) * far },
        arena,
      );
      if (!this.glass.openAt(spot)) {
        back = spot;
        break;
      }
    }
    playSound('fall');
    playSparks(this, from, GLASS_COLORS, 14, from.y + 1);
    this.hero.setPosition(back.x, back.y);
    this.hurtHero(RELICARIO.damage.hole, from);
  }

  private hurtHero(share: number, from: Point): void {
    this.controller.hurt({
      damage: Math.round(heroVitals.stats.maxHealth * share),
      critical: false,
      from,
      knockback: 0,
    });
  }

  /** A virada: Naya e Vésper nas vitrines, e a areia caindo. */
  private async turnSand(): Promise<void> {
    const { boss } = this;
    if (!boss) return;
    this.stage = 'sand';
    this.isTurning = true;
    // O herói pode mudar de lugar aqui: a câmera volta a seguir só ele.
    this.focus = undefined;
    this.marks.clear();
    this.shots.clear();
    this.controller.dropZones();
    this.glass.clear();
    this.glass.draw(this.holes);
    boss.calm();
    boss.mode = 'guard';
    sessionStore.setState({ phase: 'cutscene' });
    await boss.flee({ x: 240, y: arena.top + 40 }, 700);
    this.events.emit('friends:caged');
    const { naya, vesper } = RELIQUARY.sand;
    // Ninguém fica preso dentro da vitrine que sobe.
    if ([naya, vesper].some((at) => Math.hypot(this.hero.x - at.x, this.hero.y - at.y) < 50))
      this.hero.setPosition(RELIQUARY.spawn.x, RELIQUARY.spawn.y - 40);
    this.cases = [
      new SandCase(this, this.controller, naya, trueNaya),
      new SandCase(this, this.controller, vesper, scarredVesper),
    ];
    const [first, second] = this.cases;
    if (first && second) {
      first.pair(second);
      second.pair(first);
      second.state.side = 'left';
      first.state.side = 'right';
    }
    playSound('sand');
    this.cameras.main.shake(400, 0.008);
    await this.tell(relicaryLines.turn);
    setHeat(1);
    showNotice(vitraliaNotices.sand.title, vitraliaNotices.sand.text);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private watchSand(deltaMs: number): void {
    for (const item of this.cases)
      if (item.update(deltaMs)) {
        this.hurtHero(RELICARIO.damage.sand, item.at);
        this.cameras.main.shake(400, 0.01);
        showNotice(vitraliaNotices.overflow.title, vitraliaNotices.overflow.text);
      }
    if (this.cases.length && this.cases.every((item) => item.isOpen)) void this.shout();
  }

  /** As pessoas soltas gritam juntas, e o museu inteiro vem abaixo. */
  private async shout(): Promise<void> {
    const { boss } = this;
    if (!boss) return;
    this.stage = 'chase';
    this.isTurning = true;
    this.focus = undefined;
    this.marks.clear();
    this.shots.clear();
    this.controller.dropZones();
    boss.calm();
    boss.mode = 'guard';
    sessionStore.setState({ phase: 'cutscene' });
    const crowd = FREED.map(
      (npc, i) => new Villager(this, { ...npc, x: 150 + i * 60, y: arena.bottom }),
    );
    await this.tell(relicaryLines.shout);
    cutsceneStore.setState({
      active: true,
      canSkip: false,
      subtitle: { text: relicaryLines.cry, isCaption: true },
    });
    playSound('shatter');
    this.cameras.main.shake(1600, 0.016);
    this.cameras.main.flash(500, 227, 246, 240);
    for (let i = 0; i < 5; i++)
      playSparks(this, { x: 60 + i * 90, y: arena.top + 40 }, GLASS_COLORS, 30, this.front);
    await this.wait(2200);
    cutsceneStore.setState({ active: false, subtitle: null });
    await this.tell(relicaryLines.falls);
    for (const person of crowd) person.leave();
    for (const item of this.cases) item.destroy();
    this.cases = [];
    await boss.flee(stops[0] ?? RELIQUARY.boss, 900);
    boss.mode = 'cornered';
    boss.haste = 1.12;
    this.front_ = arena.bottom;
    this.shardIn = 900;
    setHeat(2);
    showNotice(vitraliaNotices.chase.title, vitraliaNotices.chase.text);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private chase(deltaMs: number): void {
    const { boss } = this;
    if (!boss) return;
    this.collapse(deltaMs);
    this.rain(deltaMs);
    const { health, maxHealth } = bossStore.getState();
    if (health > maxHealth * (RELICARIO.flights[this.stop] ?? 0)) return;
    const next = stops[this.stop + 1];
    if (!next) {
      void this.win();
      return;
    }
    this.stop += 1;
    this.shots.clear();
    this.controller.dropZones();
    void boss.flee(next, 800);
  }

  /** Os escombros sobem atrás do herói, mas param perto de onde o outro parou. */
  private collapse(deltaMs: number): void {
    const limit = (stops[this.stop]?.y ?? 0) + 130;
    this.front_ = Math.max(limit, this.front_ - (deltaMs * 22) / 1000);
    this.rubbleIn -= deltaMs;
    this.ruin.clear();
    this.ruin
      .fillStyle(0x0d1d1d, 0.92)
      .fillRect(0, this.front_ + 6, RELIQUARY.width, RELIQUARY.height - this.front_);
    for (let x = 0; x < RELIQUARY.width; x += 14) {
      const tall = 8 + ((x * 7) % 13);
      this.ruin
        .fillStyle(x % 28 ? 0x7cc6b8 : 0xb4e3d8, 1)
        .fillTriangle(x, this.front_ + 8, x + 7, this.front_ + 8 - tall, x + 14, this.front_ + 8);
    }
    if (this.hero.y < this.front_ - 3 || this.rubbleIn > 0) return;
    this.rubbleIn = 900;
    this.hurtHero(RELICARIO.damage.rubble, { x: this.hero.x, y: this.hero.y + 20 });
  }

  /** Cacos do teto, marcados no chão antes de cair. */
  private rain(deltaMs: number): void {
    this.shardIn -= deltaMs;
    if (this.shardIn <= 0) {
      this.shardIn = 750;
      const spot = this.resolveCollision({
        x: this.hero.x + (Math.random() - 0.5) * 120,
        y: this.hero.y - Math.random() * 90,
      });
      this.shards.push({ ...spot, time: 0 });
    }
    for (const shard of this.shards) {
      shard.time += deltaMs;
      const share = Math.min(1, shard.time / 1000);
      dreamMark(this.marks, shard, 17, share);
      if (share < 1) continue;
      const piece = this.add
        .image(shard.x, shard.y - 6, vitraliaArt('rubble'), Math.floor(Math.random() * 3))
        .setDepth(shard.y);
      this.tweens.add({
        targets: piece,
        alpha: 0,
        delay: 500,
        duration: 400,
        onComplete: () => piece.destroy(),
      });
      playSound('clink');
      playSparks(this, shard, GLASS_COLORS, 8, shard.y + 2);
      if (Math.hypot(this.hero.x - shard.x, (this.hero.y - shard.y) / SQUASH) < 17)
        this.hurtHero(RELICARIO.damage.debris, shard);
    }
    this.shards = this.shards.filter(({ time }) => time < 1000);
  }

  /** Ele não pede desculpas. Entra na própria vitrine e fecha a porta. */
  private async win(): Promise<void> {
    const { boss } = this;
    if (!boss) return;
    this.isTurning = true;
    this.marks.clear();
    this.ruin.clear();
    this.shots.clear();
    this.shards = [];
    this.controller.dropZones();
    sessionStore.setState({ phase: 'cutscene' });
    bossStore.setState({ name: null });
    const [alisa, entra] = relicaryLines.closes;
    const caption = (text: string) =>
      cutsceneStore.setState({ active: true, canSkip: false, subtitle: { text, isCaption: true } });
    caption(alisa ?? '');
    this.focus = { x: 240, y: own.y + 40 };
    await boss.flee({ x: own.x, y: own.y + 30 }, 1100);
    await this.wait(1600);
    caption(entra ?? '');
    boss.fold(900);
    await boss.flee({ x: own.x, y: own.y - 6 }, 900);
    await this.wait(400);
    boss.destroy();
    this.boss = undefined;
    this.lockUp();
    this.ownCase.setFrame(0);
    playSound('latch');
    await this.wait(2400);
    cutsceneStore.setState({ active: false, subtitle: null });
    this.stage = 'after';
    this.focus = undefined;
    this.isTurning = false;
    heroVitals.restore();
    progressStore.setState({ vitralia: 'won' });
    setHeat(0);
    sessionStore.setState({ phase: 'playing' });
  }

  /** Ele, do tamanho de gente, atrás do próprio vidro. */
  private lockUp(): void {
    const him = new Villager(this, { ...relicario, x: own.x, y: own.y - 9 });
    him.setDepth(own.y - 1);
  }

  /** A vitrine vazia, com o nome do Viajante. */
  private async readTag(): Promise<void> {
    this.isTurning = true;
    this.hero.face('up');
    await this.tell(tagLines);
    sessionStore.setState({ phase: 'cutscene' });
    progressStore.setState({ vitralia: 'told' });
    playSound('shimmer');
    this.reward(RELICARIO.xp);
    showNotice(vitraliaNotices.prize.title, vitraliaNotices.prize.text);
    await this.wait(2600);
    await openPanel('ending');
    sessionStore.setState({ phase: 'cutscene' });
    this.cameras.main.fadeOut(900, 13, 10, 34);
    await this.wait(1000);
    this.scene.start('Vitralia', { arrival: 'returned' satisfies Arrival });
  }
}
