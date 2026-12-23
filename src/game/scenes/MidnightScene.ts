import type * as Phaser from 'phaser';
import { midnightLines } from '@/content/dialogues/chapterEight';
import { COGS, DIAL } from '@/content/maps/horava';
import { MIDNIGHT } from '@/content/mimic';
import { keepInside, keepOutside, type Point } from '@/core/movement/ellipse';
import { prepareSong, setHeat, setMuffled } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { floatText, playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { AETHER, addGlow, addPulse } from '../effects/light';
import { BRASS_COLORS, clockArt, GIANT_FRAME } from '../horava/art';
import { Echoes } from '../horava/Echoes';
import { Midnight } from '../horava/Midnight';
import { AdventureScene } from './AdventureScene';

const BODY = { x: DIAL.giant.x, y: DIAL.giant.y - 6, rx: 66, ry: 22 };

interface Cog {
  at: Point;
  image: Phaser.GameObjects.Image;
  wound: number;
  isOn: boolean;
  shootIn: number;
}

/** A luta contra a Meia-Noite: ela volta o tempo, e o que o jogador fez continua feito. */
export class MidnightScene extends AdventureScene {
  protected readonly area = DIAL;
  protected override readonly respawn = 'Horava';
  private boss!: Midnight;
  private echoes!: Echoes;
  private marks!: Phaser.GameObjects.Graphics;
  private cogs: Cog[] = [];
  private isFighting = false;
  private isTurning = false;
  private hasBegun = false;
  private turns = 0;

  constructor() {
    super('Midnight');
  }

  override preload(): void {
    super.preload();
    for (const name of ['dial', 'cog', 'cog-on'])
      this.load.image(clockArt(name), `assets/clock/${name}.png`);
    this.load.spritesheet(clockArt('giant'), 'assets/clock/giant.png', GIANT_FRAME);
  }

  protected spawnPoint(): Point {
    return DIAL.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return keepInside(keepOutside(keepInside(point, DIAL.floor), BODY), DIAL.floor);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return this.isFighting && !this.isTurning ? [this.boss] : [];
  }

  protected buildWorld(): void {
    this.isFighting = false;
    this.isTurning = false;
    this.hasBegun = false;
    this.turns = 0;
    const clear = () => bossStore.setState({ name: null, intro: null });
    clear();
    this.events.once('shutdown', () => {
      clear();
      setMuffled(false);
    });
    this.add.image(0, 0, clockArt('dial')).setOrigin(0);
    this.marks = this.add.graphics().setDepth(2);
    this.echoes = new Echoes(this, this.hero, (damage) => this.boss.takeFrom(damage));
    this.boss = new Midnight({
      scene: this,
      hero: this.controller,
      marks: this.marks,
      wound: (damage) => this.wound(damage),
      onStruck: (damage) => this.echoes.note(damage),
    });
    this.cogs = COGS.map((at) => ({
      at,
      image: this.add.image(at.x, at.y, clockArt('cog')).setOrigin(0.5, 0.75).setDepth(3),
      wound: 0,
      isOn: false,
      shootIn: 0,
    }));
    this.interactions = [];
    prepareSong('midnight');
  }

  protected tick(deltaMs: number): void {
    this.marks.clear();
    if (!this.hasBegun) {
      void this.begin();
      return;
    }
    if (!this.isFighting || this.isTurning) return;
    this.boss.update(deltaMs, 1 + this.turns * 0.05);
    this.echoes.update(deltaMs);
    this.runCogs(deltaMs);
    const { x, y } = this.hero;
    this.focus = {
      x: x + (DIAL.giant.x - x) * 0.4,
      // O rosto dela aparece sempre que o herói também couber na tela.
      y: y > DIAL.giant.y ? Math.max(y - 112, DIAL.giant.y - 40) : (y + DIAL.giant.y) / 2 - 50,
    };
    const { health, maxHealth } = bossStore.getState();
    const next = MIDNIGHT.rewindAt[this.turns];
    if (next !== undefined && health <= maxHealth * next) void this.turnBack();
    else if (health <= 0) void this.finish();
  }

  protected override settle(deltaMs: number): void {
    if (!this.boss) return;
    this.marks.clear();
    this.boss.breathe(deltaMs);
  }

  private wound(damage: number): void {
    const { health, maxHealth } = bossStore.getState();
    const floor = maxHealth * (MIDNIGHT.rewindAt[this.turns] ?? 0);
    bossStore.setState({ health: Math.max(floor, health - damage) });
  }

  /** As engrenagens do chão. O que o jogador arma continua armado, em todas as voltas. */
  private runCogs(deltaMs: number): void {
    const { hero } = this;
    for (const cog of this.cogs) {
      const { at, image } = cog;
      if (!cog.isOn) {
        const isNear = Math.hypot(hero.x - at.x, (hero.y - at.y) * 1.5) < 26;
        cog.wound = isNear ? cog.wound + deltaMs : 0;
        if (isNear)
          this.marks
            .lineStyle(4, 0xffe27a, 0.9)
            .strokeEllipse(at.x, at.y, 58 * (cog.wound / MIDNIGHT.cog.windMs), 34);
        if (cog.wound < MIDNIGHT.cog.windMs) continue;
        cog.isOn = true;
        cog.shootIn = 600;
        image.setTexture(clockArt('cog-on'));
        addGlow(this, at.x, at.y - 8, { radius: 40, alpha: 0.6, depth: 4, color: 0xffd66a });
        playSound('rail');
        floatText(this, { x: at.x, y: at.y - 26 }, 'Armada!', '#ffe27a', true);
        continue;
      }
      cog.shootIn -= deltaMs;
      if (cog.shootIn > 0) continue;
      cog.shootIn = MIDNIGHT.cog.everyMs;
      this.shootCog(at);
    }
  }

  private shootCog(at: Point): void {
    const { center } = this.boss;
    const spark = addGlow(this, at.x, at.y - 10, {
      radius: 16,
      alpha: 1,
      depth: this.front,
      color: 0xffe27a,
    });
    this.tweens.add({
      targets: spark,
      x: center.x,
      y: center.y - 20,
      duration: 340,
      ease: 'Quad.easeIn',
      onComplete: () => {
        spark.destroy();
        if (this.isFighting && !this.isTurning) this.boss.takeFrom(MIDNIGHT.cog.damage);
      },
    });
  }

  private async begin(): Promise<void> {
    this.hasBegun = true;
    this.isTurning = true;
    sessionStore.setState({ phase: 'cutscene' });
    this.hero.face('up');
    this.focus = { x: DIAL.giant.x, y: DIAL.giant.y - 50 };
    for (let i = 0; i < 3; i++) {
      playSound('stomp');
      playSound('shimmer');
      this.cameras.main.shake(240, 0.006);
      await this.wait(560);
    }
    const { name, title, health } = MIDNIGHT;
    bossStore.setState({ intro: { name, title } });
    await this.wait(2400);
    bossStore.setState({ intro: null, name, health, maxHealth: health });
    this.isTurning = false;
    this.isFighting = true;
    sessionStore.setState({ phase: 'playing' });
    showNotice('Arme as engrenagens', 'Fique em cima delas. O que você faz aqui não se desfaz.');
  }

  /** Dez segundos para trás. O corpo volta, a vida volta, e um eco fica. */
  private async turnBack(): Promise<void> {
    this.isTurning = true;
    this.shots.clear();
    sessionStore.setState({ phase: 'cutscene' });
    const { hero } = this;
    playSound('flicker');
    setMuffled(true);
    this.cameras.main.shake(900, 0.005);
    this.cameras.main.flash(200, 184, 172, 240);
    const line = midnightLines.rewinds[this.turns] ?? '';
    floatText(this, { x: DIAL.giant.x, y: DIAL.giant.y - 160 }, line, '#d4c8f0', true);
    const path = this.echoes.path();
    const steps = 34;
    for (let i = 0; i < steps; i++) {
      const spot = path[Math.floor((i / steps) * path.length)];
      if (spot) hero.setPosition(spot.x, spot.y);
      this.boss.rewind(1);
      if (i % 5 === 0) this.leaveTrace();
      await this.wait(28);
    }
    this.echoes.keep();
    heroVitals.heal(heroVitals.stats.maxHealth * 0.35);
    this.turns += 1;
    if (this.turns === 2) setHeat(1);
    if (this.turns === 4) setHeat(2);
    setMuffled(false);
    this.boss.resume();
    addPulse(this, hero.x, hero.y - 14, { radius: 100, depth: this.front, color: AETHER });
    playSound('shimmer');
    if (this.turns === 1)
      showNotice('Um eco de você', 'Ele repete o que você fez, golpe por golpe.');
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private leaveTrace(): void {
    const { hero } = this;
    const ghost = this.add
      .image(hero.x, hero.y, hero.texture.key, hero.frame.name)
      .setOrigin(0.5, 1)
      .setTint(AETHER)
      .setAlpha(0.6)
      .setDepth(hero.y - 1);
    this.tweens.add({ targets: ghost, alpha: 0, duration: 500, onComplete: () => ghost.destroy() });
  }

  /** Cinco versões do mesmo herói, todas no tempo exato. */
  private async finish(): Promise<void> {
    this.isFighting = false;
    this.isTurning = true;
    this.shots.clear();
    sessionStore.setState({ phase: 'cutscene' });
    bossStore.setState({ name: null });
    const { boss, hero } = this;
    boss.halt();
    const { center } = boss;
    const echoes = this.echoes.surround(center);
    this.tweens.add({ targets: hero, x: center.x, y: center.y + 150, duration: 700 });
    this.focus = { x: center.x, y: center.y + 30 };
    hero.face('up');
    floatText(this, { x: center.x, y: center.y + 60 }, midnightLines.last, '#6ef3e0', true);
    await this.wait(1300);
    for (const image of echoes) {
      playSound('slash');
      playSparks(this, { x: image.x, y: image.y - 14 }, [AETHER, 0xffffff], 20, this.front);
      await this.wait(130);
    }
    boss.strikeTwelve();
    playSound('critical');
    this.cameras.main.flash(500, 255, 244, 210);
    this.cameras.main.shake(900, 0.016);
    playSparks(this, { x: center.x, y: center.y - 40 }, BRASS_COLORS, 120, this.front);
    boss.fade(this);
    for (const image of echoes)
      this.tweens.add({
        targets: image,
        x: hero.x,
        y: hero.y,
        alpha: 0,
        delay: 900,
        duration: 900,
      });
    await this.wait(2600);
    this.reward(MIDNIGHT.xp);
    progressStore.setState({ horava: 'calm' });
    this.cameras.main.fadeOut(1100, 6, 4, 14);
    await this.wait(1300);
    this.scene.start('Attic', { arrival: 'walked' });
  }
}
