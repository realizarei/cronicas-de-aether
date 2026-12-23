import type * as Phaser from 'phaser';
import { voyage } from '@/content/dialogues/chapterFour';
import { VOYAGE } from '@/content/maps/voyage';
import type { Npc } from '@/content/npcs/types';
import type { Point } from '@/core/movement/ellipse';
import { cutMusic, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import type { Target } from '../combat/target';
import { pixelTexture } from '../effects/textures';
import { Villager } from '../entities/Villager';
import { seaArt } from '../sea/art';
import { AdventureScene } from './AdventureScene';

const NAYA: Npc = { id: 'naya', name: 'Naya', x: 0, y: 0, talks: [] };
const PALE = { frameWidth: 124, frameHeight: 222 };
/** Distância até a mão dela no começo e no fim do mergulho. */
const GAP = { from: 128, to: 34 };
const SINK = 26;
const BUBBLES = [0xffffff, 0xc9fff2, 0x7be8dc];

/** A viagem com Naya, o barco virando e a mão que o herói quase alcança. */
export class VoyageScene extends AdventureScene {
  protected readonly area = VOYAGE;
  protected override readonly respawn = 'Voyage';
  private boat!: Phaser.GameObjects.Container;
  /** Só a frente do casco, por cima dos pés. */
  private hullFront!: Phaser.GameObjects.Container;
  private naya!: Villager;
  private hand!: Phaser.GameObjects.Image;
  private dark!: Phaser.GameObjects.Rectangle;
  private waves: Phaser.GameObjects.TileSprite[] = [];
  private isDeep = false;
  private isOver = false;
  private time0 = 0;
  /** O quanto o mar joga o barco. */
  private swell = 1;

  constructor() {
    super('Voyage');
  }

  override preload(): void {
    super.preload();
    for (const name of ['dusk', 'deep', 'boat', 'hull', 'wave-near', 'wave-far', 'reach'])
      this.load.image(seaArt(name), `assets/sea/${name}.png`);
    this.load.spritesheet(seaArt('pale'), 'assets/sea/pale.png', PALE);
    Villager.preload(this, NAYA);
  }

  protected spawnPoint(): Point {
    return { x: VOYAGE.boat.x - 34, y: VOYAGE.boat.y - VOYAGE.deck };
  }

  protected resolveCollision(point: Point): Point {
    if (!this.isDeep) return { x: this.hero.x, y: this.hero.y };
    const { left, right } = VOYAGE.sides;
    return {
      x: Math.max(left, Math.min(right, point.x)),
      y: Math.max(VOYAGE.splash.y - 20, Math.min(VOYAGE.reachY + 30, point.y)),
    };
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    this.isDeep = false;
    this.isOver = false;
    this.time0 = 0;
    this.swell = 1;
    const { boat, surface, width, height } = VOYAGE;
    this.add.image(0, 0, seaArt('dusk')).setOrigin(0);
    this.add.image(0, surface, seaArt('deep')).setOrigin(0);
    const sail = this.add.image(0, 0, seaArt('boat')).setOrigin(0.5, 1);
    this.boat = this.add.container(boat.x, boat.y - 14, [sail]).setDepth(10);
    this.naya = new Villager(this, { ...NAYA, x: boat.x + 30, y: boat.y - VOYAGE.deck });
    this.naya.face('left');
    this.hero.face('right');
    const hull = this.add.image(0, 34, seaArt('hull')).setOrigin(0.5, 1);
    this.waves = [
      this.add.tileSprite(0, boat.y + 4, width, 90, seaArt('wave-far')),
      this.add.tileSprite(0, boat.y + 26, width, 90, seaArt('wave-near')),
    ].map((wave, i) => wave.setOrigin(0).setDepth(402 + i));
    // O casco passa na frente dos pés, e a primeira onda, na frente do casco.
    this.hullFront = this.add.container(boat.x, boat.y - 14, [hull]).setDepth(401);
    this.hand = this.add
      .image(0, 0, seaArt('reach'))
      .setOrigin(0.5, 1)
      .setVisible(false)
      .setDepth(height + 2);
    this.dark = this.add
      .rectangle(0, 0, this.scale.width, this.scale.height, 0x02040e)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(this.front + 4)
      .setAlpha(0);
    this.focus = { x: width / 2, y: surface / 2 };
    this.time.delayedCall(700, () => void this.sail());
  }

  protected tick(deltaMs: number): void {
    this.rock(deltaMs);
    if (this.isDeep && !this.isOver) this.dive(deltaMs);
  }

  protected override settle(deltaMs: number): void {
    this.rock(deltaMs);
  }

  /** O balanço do barco, com quem está dentro. */
  private rock(deltaMs: number): void {
    if (!this.waves.length || this.isDeep) return;
    this.time0 += deltaMs;
    const { boat, deck } = VOYAGE;
    const t = this.time0 / (900 / Math.sqrt(this.swell));
    const lift = Math.sin(t) * 3 * this.swell;
    const lean = Math.sin(t * 0.8 + 1) * 2.4 * this.swell;
    for (const part of [this.boat, this.hullFront])
      part.setPosition(boat.x, boat.y - 14 + lift).setAngle(lean);
    this.waves.forEach((wave, i) => {
      wave.tilePositionX += deltaMs * (0.02 + i * 0.018) * this.swell;
      wave.y = boat.y + 4 + i * 22 - Math.sin(t + i) * 2 * this.swell;
    });
    if (this.isOver) return;
    this.hero.setPosition(boat.x - 34, boat.y - deck + lift - lean * 0.6).setDepth(100);
    this.naya.setPosition(boat.x + 30, boat.y - deck + lift + lean * 0.6).setDepth(100);
  }

  private async sail(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(900);
    await this.tell(voyage.sail);
    sessionStore.setState({ phase: 'cutscene' });
    // O sol some, o mar engrossa.
    const { width, surface } = VOYAGE;
    const night = this.add
      .rectangle(width / 2, surface / 2, width, surface, 0x0d1036, 0)
      .setDepth(500);
    this.tweens.add({ targets: night, fillAlpha: 0.66, duration: 2200 });
    this.tweens.add({ targets: this, swell: 3.2, duration: 2600 });
    playSound('wind');
    await this.wait(1500);
    await this.tell(voyage.storm);
    sessionStore.setState({ phase: 'cutscene' });
    cutMusic();
    playSound('stomp');
    this.cameras.main.shake(700, 0.02);
    this.cameras.main.flash(180, 255, 255, 255);
    this.isOver = true;
    for (const part of [this.boat, this.hullFront])
      this.tweens.add({ targets: part, angle: 150, duration: 1000, ease: 'Quad.easeIn' });
    this.tweens.add({ targets: [this.hero, this.naya], y: '+=90', angle: 120, duration: 900 });
    await this.wait(620);
    playSound('splash');
    this.cameras.main.fadeOut(300, 4, 10, 34);
    await this.wait(900);
    await this.sink();
  }

  /** Debaixo d'água. A mão dela está logo ali. */
  private async sink(): Promise<void> {
    const { splash, height } = VOYAGE;
    this.isDeep = true;
    this.hero.setPosition(splash.x, splash.y).setAngle(0).setTint(0x9fc8e8).face('down');
    this.naya
      .setPosition(splash.x + 30, splash.y + GAP.from)
      .setAngle(0)
      .setTint(0x7fb0dc)
      .setDepth(height)
      .face('up');
    this.hand.setVisible(true).setTint(0xa8d0f0);
    this.focus = undefined;
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: 0, max: VOYAGE.width },
        y: { min: 0, max: 280 },
        speedY: { min: -46, max: -16 },
        speedX: { min: -5, max: 5 },
        lifespan: { min: 2000, max: 4000 },
        scale: { min: 1, max: 2 },
        alpha: { values: [0, 0.7, 0] },
        tint: BUBBLES,
        frequency: 60,
        advance: 3000,
      })
      .setScrollFactor(0)
      .setDepth(this.front);
    setSceneSong('abyss');
    this.cameras.main.fadeIn(700, 4, 10, 34);
    this.isOver = false;
    await this.wait(500);
    sessionStore.setState({ phase: 'playing' });
    showNotice(voyage.follow.title, voyage.follow.text);
  }

  private dive(deltaMs: number): void {
    const { splash, reachY } = VOYAGE;
    const { hero, naya } = this;
    this.time0 += deltaMs;
    this.controller.wading = 0.92;
    const share = Math.max(0, Math.min(1, (hero.y - splash.y) / (reachY - splash.y)));
    // Ela afunda sempre um pouco à frente, e cada braçada chega mais perto.
    const goal = hero.y + GAP.from + (GAP.to - GAP.from) * share;
    const y = Math.max(naya.y + (SINK * deltaMs) / 1000, Math.min(goal, naya.y + deltaMs * 0.16));
    const x = 240 + Math.sin(this.time0 / 1300) * 46 * (1 - share);
    naya.setPosition(x, Math.min(y, reachY + 46)).setAngle(Math.sin(this.time0 / 700) * 9);
    naya.settleShadow();
    this.hand
      .setPosition(x + 5, naya.y - 28 + Math.sin(this.time0 / 420) * 2)
      .setAngle(Math.sin(this.time0 / 500) * 10);
    hero.setAngle(Math.sin(this.time0 / 380) * 7);
    this.dark.setAlpha(share * 0.42);
    if (Math.random() < deltaMs / 260) this.bubble(hero.x, hero.y - 26);
    const near = Math.hypot(hero.x - naya.x, hero.y - naya.y);
    if (share >= 0.97 && near < GAP.to + 34) void this.almost();
  }

  private bubble(x: number, y: number): void {
    const drop = this.add
      .circle(x + (Math.random() - 0.5) * 8, y, 1 + Math.random() * 2, 0xc9fff2, 0.8)
      .setDepth(this.front);
    this.tweens.add({
      targets: drop,
      y: y - 60 - Math.random() * 40,
      alpha: 0,
      duration: 1500,
      onComplete: () => drop.destroy(),
    });
  }

  /** Quase. Outra mão chega primeiro. */
  private async almost(): Promise<void> {
    if (this.isOver) return;
    this.isOver = true;
    const { hero, naya, hand } = this;
    const camera = this.cameras.main;
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = { x: naya.x, y: naya.y - 6 };
    this.tweens.add({ targets: camera, zoom: 2, duration: 1700, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: hero, x: naya.x - 6, y: naya.y - 42, angle: 0, duration: 2300 });
    this.bark([voyage.almost]);
    await this.wait(2100);
    cutMusic();
    const pale = this.add
      .sprite(naya.x + 4, naya.y + 250, seaArt('pale'), 0)
      .setOrigin(0.5, 0.24)
      .setDepth(VOYAGE.height + 4)
      .setTint(0xdfe8ff);
    this.tweens.add({ targets: pale, y: naya.y - 6, duration: 1500, ease: 'Sine.easeOut' });
    await this.wait(1650);
    pale.setFrame(1);
    playSound('heart');
    camera.shake(160, 0.006);
    await this.wait(620);
    playSound('fall');
    this.barks.hush();
    this.tweens.add({
      targets: [pale, naya, hand],
      y: '+=330',
      duration: 620,
      ease: 'Quad.easeIn',
    });
    for (let i = 0; i < 16; i++) this.bubble(naya.x + (Math.random() - 0.5) * 30, naya.y);
    await this.wait(900);
    this.tweens.add({ targets: this.dark, alpha: 1, duration: 1300 });
    await this.wait(1900);
    this.scene.start('Reef', { arrival: 'sailed' });
  }
}
