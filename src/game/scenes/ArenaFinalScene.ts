import type * as Phaser from 'phaser';
import { topHabit, ZUZU } from '@/content/arena';
import { finalLines } from '@/content/dialogues/arena';
import { ARENA_FINAL } from '@/content/maps/arena';
import { keepInside, type Point } from '@/core/movement/ellipse';
import { cutMusic, setHeat, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { arenaArt, CONFETTI, loadArenaArt, SAND_COLORS } from '../arena/art';
import { addCrowd, type Crowd } from '../arena/Crowd';
import { type Style, Zuzu } from '../arena/Zuzu';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import type { HeroMove } from '../systems/HeroController';
import { AdventureScene } from './AdventureScene';

const { floor } = ARENA_FINAL;
/** Só na primeira vez ela explica o choro. */
let hasHeardEntry = false;

/** A final: três páginas do caderno da Zuzu, e a última é sobre o jogador. */
export class ArenaFinalScene extends AdventureScene {
  protected readonly area = ARENA_FINAL;
  protected override readonly respawn = 'Arena';
  private zuzu!: Zuzu;
  private crowd!: Crowd;
  private marks!: Phaser.GameObjects.Graphics;
  private trophy!: Phaser.GameObjects.Image;
  private hasBegun = false;
  private isFighting = false;
  private page = 0;
  private isFurious = false;
  /** Há quanto tempo o jogador não tenta nada. */
  private idle = 0;

  constructor() {
    super('ArenaFinal');
  }

  override preload(): void {
    super.preload();
    loadArenaArt(this, ['ring', 'crowd', 'trophy']);
  }

  protected spawnPoint(): Point {
    return ARENA_FINAL.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return keepInside(point, floor);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return this.isFighting ? [this.zuzu] : [];
  }

  protected override onHeroMove(move: HeroMove): void {
    // Rolar é fugir; bater é tentar.
    if (move !== 'roll') this.idle = 0;
  }

  protected buildWorld(): void {
    this.hasBegun = false;
    this.isFighting = false;
    this.isFurious = false;
    this.page = 0;
    this.idle = 0;
    const clear = () => bossStore.setState({ name: null, intro: null });
    clear();
    this.events.once('shutdown', clear);
    this.add.image(0, 0, arenaArt('ring')).setOrigin(0).setDepth(-1);
    this.crowd = addCrowd(this, ARENA_FINAL.width);
    this.marks = this.add.graphics().setDepth(2);
    this.trophy = this.add.image(300, 160, arenaArt('trophy')).setOrigin(0.5, 1).setDepth(160);
    this.zuzu = new Zuzu(
      {
        scene: this,
        hero: this.controller,
        marks: this.marks,
        keep: (point) => this.resolveCollision(point),
        wound: (damage) => this.wound(damage),
      },
      ARENA_FINAL.zuzu,
    );
    this.interactions = [];
    // Aqui ninguém morre: quem cai ouve o que ela tem a dizer.
    this.controller.mercy = () => void this.fell();
  }

  protected tick(deltaMs: number): void {
    if (!this.hasBegun) {
      this.hasBegun = true;
      void this.begin();
      return;
    }
    if (!this.isFighting) return;
    this.idle += deltaMs;
    this.marks.clear();
    this.zuzu.update(deltaMs);
    this.growlTarget = this.zuzu.at;
    this.focus = {
      x: (this.hero.x + this.zuzu.at.x) / 2,
      // Alta, para a arquibancada aparecer atrás da luta.
      y: Math.min((this.hero.y + this.zuzu.at.y) / 2 - 50, this.hero.y - 40),
    };
    const { health, maxHealth } = bossStore.getState();
    const next = ZUZU.turnsAt[this.page];
    if (health <= 0) void this.win();
    else if (!this.isFurious && next !== undefined && health <= maxHealth * next) void this.turn();
  }

  private wound(damage: number): void {
    const { health, maxHealth } = bossStore.getState();
    // Nenhum golpe pula uma página inteira.
    const least = this.isFurious ? 0 : (ZUZU.turnsAt[this.page] ?? 0);
    bossStore.setState({ health: Math.max(Math.floor(maxHealth * least), health - damage) });
  }

  private async begin(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = { x: 300, y: 150 };
    this.hero.face('up');
    this.crowd.cheer(CONFETTI);
    await this.wait(900);
    await this.tell(hasHeardEntry ? finalLines.again : finalLines.enters);
    hasHeardEntry = true;
    sessionStore.setState({ phase: 'cutscene' });
    const { name, title, health } = ZUZU;
    bossStore.setState({ intro: { name, title } });
    playSound('bell');
    await this.wait(2300);
    bossStore.setState({ intro: null, name, health, maxHealth: health });
    setSceneSong(this.song);
    this.fight(['gosma']);
    showNotice(finalLines.gosma.title, finalLines.gosma.text);
  }

  private fight(styles: readonly Style[], isFurious = false): void {
    this.idle = 0;
    this.zuzu.study(styles, this.page, isFurious);
    this.isFighting = true;
    sessionStore.setState({ phase: 'playing' });
  }

  private stop(): void {
    this.isFighting = false;
    this.shots.clear();
    this.marks.clear();
    this.barks.hush();
    this.zuzu.halt();
    sessionStore.setState({ phase: 'cutscene' });
  }

  private async turn(): Promise<void> {
    this.stop();
    this.page += 1;
    this.focus = { ...this.zuzu.at };
    playSound('scratch');
    await this.wait(500);
    const { notes } = progressStore.getState().arena;
    if (this.page === 1) {
      await this.tell(finalLines.turns[0]);
      setHeat(1);
      this.fight(['baile']);
      showNotice(finalLines.baile.title, finalLines.baile.text);
      return;
    }
    const habit = topHabit(notes);
    await this.tell(finalLines.turns[1](habit, notes[habit]));
    setHeat(2);
    this.fight([habit]);
    showNotice(finalLines.styles[habit].title, finalLines.styles[habit].text);
  }

  /** O jogador ficou por um fio. Ela sabe a diferença entre cair e se deixar cair. */
  private async fell(): Promise<void> {
    if (!this.isFighting) return;
    const wasOnPurpose = !this.isFurious && this.idle > ZUZU.idleMs;
    this.stop();
    this.hero.setAlpha(1);
    this.focus = { x: (this.hero.x + this.zuzu.at.x) / 2, y: (this.hero.y + this.zuzu.at.y) / 2 };
    this.tweens.add({ targets: this.hero, angle: 90, duration: 300 });
    await this.wait(900);
    if (!wasOnPurpose) {
      await this.tell(finalLines.lost);
      heroVitals.restore();
      sessionStore.setState({ phase: 'playing' });
      this.leaveTo('Arena', 'returned');
      return;
    }
    cutMusic();
    await this.tell(finalLines.caught);
    sessionStore.setState({ phase: 'cutscene' });
    this.tweens.add({ targets: this.hero, angle: 0, duration: 300 });
    heroVitals.restore();
    this.isFurious = true;
    this.cameras.main.shake(700, 0.012);
    playSound('scream');
    this.crowd.cheer(CONFETTI);
    await this.wait(700);
    setSceneSong(this.song);
    setHeat(2);
    const { notes } = progressStore.getState().arena;
    this.fight(['gosma', 'baile', topHabit(notes)], true);
    showNotice(finalLines.fury.title, finalLines.fury.text);
  }

  private async win(): Promise<void> {
    this.stop();
    bossStore.setState({ name: null });
    const { hero, zuzu } = this;
    hero.setAlpha(1);
    this.cameras.main.flash(400, 255, 244, 224);
    playSparks(this, zuzu.center, SAND_COLORS, 50, this.front);
    playSound('critical');
    this.crowd.cheer(CONFETTI);
    this.focus = { ...zuzu.at };
    this.tweens.add({ targets: zuzu.body, scaleY: 0.82, duration: 260 });
    await this.wait(1300);
    await this.tell(finalLines.won);
    sessionStore.setState({ phase: 'cutscene' });
    zuzu.body.setScale(1);
    const beside = this.resolveCollision({ x: zuzu.at.x - 44, y: zuzu.at.y + 2 });
    await hero.walkTo(beside.x, beside.y);
    hero.face('right');
    const between = { x: (beside.x + zuzu.at.x) / 2, y: beside.y - 6 };
    this.trophy.setDepth(this.front);
    this.tweens.add({ targets: this.trophy, ...between, duration: 900, ease: 'Sine.easeInOut' });
    await this.wait(1100);
    const answer = await this.choose(finalLines.asks, finalLines.answers);
    await this.tell(finalLines.shares[answer] ?? []);
    sessionStore.setState({ phase: 'cutscene' });
    zuzu.body.face('left');
    this.tweens.add({
      targets: this.trophy,
      y: between.y - 44,
      duration: 800,
      ease: 'Back.easeOut',
    });
    playSound('notice');
    this.crowd.cheer(CONFETTI);
    await this.wait(1000);
    await this.tell(finalLines.together);
    const { arena } = progressStore.getState();
    if (arena.step !== 'won') {
      progressStore.setState({ arena: { ...arena, step: 'won' } });
      this.reward(ZUZU.xp);
      showNotice(finalLines.prize.title, finalLines.prize.text);
    }
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(2600);
    this.scene.start('Arena', { arrival: 'returned' });
  }
}
