import type * as Phaser from 'phaser';
import { reflexLines } from '@/content/dialogues/chapterNine';
import { REFLEX } from '@/content/frost';
import { MIRROR } from '@/content/maps/cristalys';
import { keepInside, type Point } from '@/core/movement/ellipse';
import { cutMusic, prepareSong, setHeat, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { ICE_COLORS, iceArt } from '../ice/art';
import { Reflection } from '../ice/Reflection';
import type { HeroMove } from '../systems/HeroController';
import { AdventureScene } from './AdventureScene';

const { floor } = MIRROR;

/** O lago congelado: o jogador contra o jeito dele de jogar. */
export class MirrorScene extends AdventureScene {
  protected readonly area = MIRROR;
  protected override readonly respawn = 'Cristalys';
  private reflection!: Reflection;
  private marks!: Phaser.GameObjects.Graphics;
  private ground!: Phaser.GameObjects.Image;
  private below!: Phaser.GameObjects.Image;
  private isFighting = false;
  private isTurning = false;
  private hasBegun = false;
  private isFlipped = false;
  private hasTaunted = false;

  constructor() {
    super('Mirror');
  }

  override preload(): void {
    super.preload();
    for (const name of ['mirror', 'statue'])
      this.load.image(iceArt(name), `assets/ice/${name}.png`);
  }

  protected spawnPoint(): Point {
    return MIRROR.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return keepInside(point, floor);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return this.isFighting && !this.isTurning ? [this.reflection] : [];
  }

  protected override onHeroMove(move: HeroMove): void {
    if (move === 'roll' && this.isFighting) this.reflection.learn(this.controller.facing);
  }

  protected buildWorld(): void {
    this.isFighting = false;
    this.isTurning = false;
    this.hasBegun = false;
    this.isFlipped = false;
    this.hasTaunted = false;
    const clear = () => bossStore.setState({ name: null, intro: null });
    clear();
    this.cameras.main.setRotation(0);
    this.events.once('shutdown', () => {
      clear();
      this.controller.release();
      cutsceneStore.setState({ active: false, subtitle: null });
    });
    this.ground = this.add.image(0, 0, iceArt('mirror')).setOrigin(0);
    this.marks = this.add.graphics().setDepth(2);
    // O gelo devolve a imagem de quem pisa nele.
    this.below = this.add
      .image(0, 0, this.hero.texture.key, 0)
      .setFlipY(true)
      .setAlpha(0.32)
      .setTint(0x74c4ea)
      .setDepth(1);
    this.reflection = new Reflection(
      {
        scene: this,
        hero: this.controller,
        marks: this.marks,
        shots: this.shots,
        keep: (point) => this.resolveCollision(point),
        wound: (damage) => this.wound(damage),
        onGuess: () => this.taunt(),
      },
      { x: 390, y: 290 },
    );
    this.reflection.body.setAlpha(0);
    this.interactions = [];
    prepareSong('reflex');
  }

  protected tick(deltaMs: number): void {
    this.mirrorHero();
    if (!this.hasBegun) {
      void this.begin();
      return;
    }
    if (!this.isFighting || this.isTurning) return;
    this.marks.clear();
    const { hero, reflection } = this;
    reflection.update(deltaMs, reflection.isOwn ? 1.08 : this.isFlipped ? 1.05 : 1);
    this.growlTarget = reflection.at;
    this.focus = {
      x: (hero.x + reflection.at.x) / 2,
      y: (hero.y + reflection.at.y) / 2 - 16,
    };
    const { health, maxHealth } = bossStore.getState();
    if (!this.isFlipped && !reflection.isOwn && health <= maxHealth * REFLEX.flipAt)
      void this.flip();
    else if (this.isFlipped && health <= maxHealth * REFLEX.ownAt) void this.stopCopying();
    else if (health <= 0) void this.finish();
  }

  protected override settle(): void {
    if (this.below) this.mirrorHero();
  }

  private mirrorHero(): void {
    const { hero } = this;
    this.below
      .setTexture(hero.texture.key, hero.frame.name)
      .setPosition(Math.round(hero.x), Math.round(hero.y))
      .setOrigin(0.5, 0);
  }

  private wound(damage: number): void {
    const { health, maxHealth } = bossStore.getState();
    const floorShare = this.reflection.isOwn ? 0 : this.isFlipped ? REFLEX.ownAt : REFLEX.flipAt;
    bossStore.setState({ health: Math.max(maxHealth * floorShare, health - damage) });
  }

  private taunt(): void {
    floatText(this, { x: this.hero.x, y: this.hero.y - 56 }, 'Previsível!', '#b4ecfa', true);
    if (this.hasTaunted) return;
    this.hasTaunted = true;
    this.bark([{ speaker: '', text: reflexLines.habit }]);
    showNotice('Mude o seu jeito', 'Ele bate no lado para onde você sempre rola.');
  }

  private async begin(): Promise<void> {
    this.hasBegun = true;
    this.isTurning = true;
    const { hero, reflection } = this;
    sessionStore.setState({ phase: 'cutscene' });
    cutMusic();
    hero.face('up');
    this.focus = { x: 390, y: 360 };
    await hero.walkTo(390, 400);
    hero.face('up');
    await this.wait(700);
    await this.tell(reflexLines.enters);
    sessionStore.setState({ phase: 'cutscene' });
    // O reflexo sai debaixo dos pés do herói, e fica de pé.
    this.tweens.add({ targets: this.below, alpha: 0, duration: 900 });
    this.tweens.add({ targets: reflection.body, alpha: 1, duration: 1400 });
    addPulse(this, reflection.at.x, reflection.at.y, { radius: 90, depth: 3, color: 0x74c4ea });
    playSound('shimmer');
    await this.wait(1700);
    const { name, title, health } = REFLEX;
    bossStore.setState({ intro: { name, title } });
    await this.wait(2400);
    bossStore.setState({ intro: null, name, health, maxHealth: health });
    setSceneSong(this.song);
    this.isTurning = false;
    this.isFighting = true;
    sessionStore.setState({ phase: 'playing' });
    showNotice('Você contra você', 'Ele aprende os seus hábitos. Não repita.');
  }

  private async turn(change: () => Promise<void>): Promise<void> {
    if (this.isTurning) return;
    this.isTurning = true;
    this.shots.clear();
    this.marks.clear();
    sessionStore.setState({ phase: 'cutscene' });
    await change();
    this.reflection.resume();
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** O mundo vira, e agora quem está dentro do espelho é o jogador. */
  private flip(): Promise<void> {
    return this.turn(async () => {
      const camera = this.cameras.main;
      this.focus = { x: floor.x, y: floor.y };
      playSound('gate');
      camera.shake(900, 0.008);
      await new Promise<void>((resolve) => {
        this.tweens.addCounter({
          from: 0,
          to: Math.PI,
          duration: 900,
          ease: 'Sine.easeIn',
          onUpdate: (tween) => camera.setRotation(tween.getValue() ?? 0),
          onComplete: () => resolve(),
        });
      });
      camera.setRotation(0);
      camera.flash(400, 180, 236, 250);
      this.ground.setFlipX(true).setTint(0xc8a0ff);
      this.below.setAlpha(0);
      this.isFlipped = true;
      this.controller.bind(['sides']);
      setHeat(1);
      playSound('shimmer');
      await this.wait(700);
      this.bark(reflexLines.flips);
      showNotice('Dentro do espelho', 'Direita é esquerda, e esquerda é direita.');
    });
  }

  private stopCopying(): Promise<void> {
    return this.turn(async () => {
      const { reflection } = this;
      this.focus = { ...reflection.at };
      cutMusic();
      this.controller.release();
      this.ground.setFlipX(false).clearTint();
      this.isFlipped = false;
      reflection.isOwn = true;
      this.cameras.main.flash(500, 255, 240, 200);
      playSound('critical');
      await this.wait(900);
      await this.tell(reflexLines.stops);
      sessionStore.setState({ phase: 'cutscene' });
      addPulse(this, reflection.at.x, reflection.at.y - 14, {
        radius: 130,
        depth: this.front,
        color: 0xffe2a8,
      });
      setSceneSong(this.song);
      setHeat(2);
      await this.wait(600);
    });
  }

  /** O espelho quebra. É o rosto do herói, mais velho e cansado. */
  private async finish(): Promise<void> {
    if (this.isTurning) return;
    this.isTurning = true;
    this.isFighting = false;
    this.shots.clear();
    this.marks.clear();
    this.barks.hush();
    bossStore.setState({ name: null });
    sessionStore.setState({ phase: 'cutscene' });
    const { hero, reflection } = this;
    reflection.halt();
    hero.setAlpha(1);
    cutMusic();
    playSound('critical');
    this.cameras.main.flash(500, 255, 255, 255);
    this.cameras.main.shake(700, 0.014);
    playSparks(this, { x: reflection.at.x, y: reflection.at.y - 14 }, ICE_COLORS, 120, this.front);
    this.breakIce(reflection.at);
    this.focus = { x: reflection.at.x - 24, y: reflection.at.y + 20 };
    await this.wait(1200);
    const beside = this.resolveCollision({ x: reflection.at.x - 50, y: reflection.at.y + 2 });
    await hero.walkTo(beside.x, beside.y);
    hero.face('right');
    reflection.body.face('left');
    reflection.body.setTint(0xb8b0c8);
    await this.wait(1100);
    await this.tell(reflexLines.truth.slice(0, 1));
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(1700);
    await this.tell(reflexLines.truth.slice(1));
    sessionStore.setState({ phase: 'cutscene' });
    setSceneSong('truth');
    await this.rememberAll();
    await this.tell(reflexLines.after.slice(0, 1));
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(1200);
    await this.tell(reflexLines.after.slice(1));
    sessionStore.setState({ phase: 'cutscene' });
    this.reward(REFLEX.xp);
    progressStore.setState({ cristalys: 'known' });
    this.cameras.main.fadeOut(1400, 6, 8, 24);
    await this.wait(1700);
    this.scene.start('Cristalys', { arrival: 'walked' });
  }

  /** Rachaduras correndo pelo lago inteiro. */
  private breakIce({ x, y }: Point): void {
    const cracks = this.add.graphics().setDepth(1);
    for (let arm = 0; arm < 9; arm++) {
      let [px, py, angle] = [x, y, (arm / 9) * Math.PI * 2];
      for (let i = 0; i < 9; i++) {
        angle += (Math.random() - 0.5) * 0.9;
        const next = keepInside(
          { x: px + Math.cos(angle) * 34, y: py + Math.sin(angle) * 24 },
          floor,
        );
        cracks.lineStyle(i < 4 ? 3 : 2, 0xf0fdff, 0.95).lineBetween(px, py, next.x, next.y);
        [px, py] = [next.x, next.y];
      }
    }
  }

  /** A padaria, a chuva, a menina do bolo. E a primeira Jarl. */
  private async rememberAll(): Promise<void> {
    const camera = this.cameras.main;
    const { x, y } = this.hero;
    const depth = this.front + 20;
    const veil = this.add.rectangle(x, y, 1200, 1000, 0x06081c, 0).setDepth(depth);
    this.tweens.add({ targets: veil, fillAlpha: 0.92, duration: 700 });
    await this.wait(800);
    cutsceneStore.setState({ active: true, canSkip: false, subtitle: null });
    const lights = [0xffb070, 0x74a4e0, 0xffe27a, 0x9fe8ff];
    for (const [i, text] of reflexLines.memories.entries()) {
      camera.flash(500, 201, 255, 248);
      playSound('flicker');
      const glow = addGlow(this, x, y - 20, {
        radius: 130,
        alpha: 0.8,
        depth: depth + 1,
        color: lights[i] ?? 0xffffff,
      });
      const isLast = i === reflexLines.memories.length - 1;
      const friend = isLast
        ? this.add
            .image(x, y - 6, iceArt('statue'))
            .setTint(0xffe2c8)
            .setDepth(depth + 2)
        : undefined;
      cutsceneStore.setState({ active: true, canSkip: false, subtitle: { text, isCaption: true } });
      await this.wait(isLast ? 2300 : 2500);
      if (friend) {
        // A luz sai da mão dele, e ela vira gelo.
        playSound('critical');
        camera.flash(700, 255, 255, 255);
        friend.clearTint();
        await this.wait(2600);
        friend.destroy();
      }
      glow.destroy();
    }
    cutsceneStore.setState({ active: false, subtitle: null });
    this.tweens.add({ targets: veil, fillAlpha: 0, duration: 900 });
    await this.wait(1000);
    veil.destroy();
  }
}
