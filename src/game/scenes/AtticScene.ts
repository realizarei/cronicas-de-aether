import type * as Phaser from 'phaser';
import { goodbye } from '@/content/dialogues/chapterEight';
import { ATTIC } from '@/content/maps/horava';
import { hora, otto } from '@/content/npcs/horava';
import type { Point } from '@/core/movement/ellipse';
import { cutMusic, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore, promise } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { Villager } from '../entities/Villager';
import { clockArt } from '../horava/art';
import { AdventureScene } from './AdventureScene';

const DIAL_AT = { x: 240, y: 112 };
const HORA_AT = { x: 252, y: 254 };
const OTTO_AT = { x: 292, y: 254 };

/** O alto da torre, onde Hora segura a corda há cem anos. */
export class AtticScene extends AdventureScene {
  protected readonly area = ATTIC;
  protected override readonly respawn = 'Attic';
  private rope!: Phaser.GameObjects.Graphics;
  private hands!: Phaser.GameObjects.Graphics;
  private hour = 23.8;
  private isHeld = true;

  constructor() {
    super('Attic');
  }

  override preload(): void {
    super.preload();
    for (const name of ['attic', 'old-map'])
      this.load.image(clockArt(name), `assets/clock/${name}.png`);
    for (const npc of [hora, otto]) Villager.preload(this, npc);
  }

  protected spawnPoint(): Point {
    return { x: 170, y: 268 };
  }

  protected resolveCollision(): Point {
    return { x: this.hero.x, y: this.hero.y };
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    this.hour = 23.8;
    this.isHeld = true;
    this.add.image(0, 0, clockArt('attic')).setOrigin(0);
    addGlow(this, DIAL_AT.x, DIAL_AT.y, { radius: 150, alpha: 0.4, depth: 1, color: 0xffe0a0 });
    this.hands = this.add.graphics().setDepth(2);
    this.rope = this.add.graphics().setDepth(HORA_AT.y - 1);
    this.focus = { x: 240, y: 234 };
    this.interactions = [];
    this.draw();
    this.time.delayedCall(500, () => void this.letGo());
  }

  protected tick(): void {}

  protected override settle(): void {
    if (this.hands) this.draw();
  }

  /** Por dentro, o mostrador anda ao contrário. */
  private draw(): void {
    const hand = (turn: number, long: number, wide: number) => {
      const angle = -turn * Math.PI * 2 - Math.PI / 2;
      this.hands
        .lineStyle(wide, 0x3a2628)
        .lineBetween(
          DIAL_AT.x,
          DIAL_AT.y,
          DIAL_AT.x + Math.cos(angle) * long,
          DIAL_AT.y + Math.sin(angle) * long,
        );
    };
    this.hands.clear();
    hand((this.hour % 12) / 12, 46, 8);
    hand(this.hour % 1, 74, 5);
    this.rope.clear();
    if (!this.isHeld) return;
    this.rope
      .lineStyle(4, 0x583638)
      .lineBetween(HORA_AT.x + 8, 0, HORA_AT.x + 8, HORA_AT.y - 14)
      .lineStyle(2, 0xe8b888)
      .lineBetween(HORA_AT.x + 8, 0, HORA_AT.x + 8, HORA_AT.y - 14);
  }

  private async letGo(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    const { hero } = this;
    hero.face('right');
    this.hound?.settleAt({ x: 116, y: 276 });
    this.hound?.act('lie', HORA_AT);
    const girl = new Villager(this, { ...hora, ...HORA_AT });
    const father = new Villager(this, { ...otto, ...OTTO_AT });
    girl.face('right');
    father.face('left');
    await this.wait(1600);
    await this.tell(goodbye.rope.slice(0, 2));
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(500);
    await this.tell(goodbye.rope.slice(2));
    sessionStore.setState({ phase: 'cutscene' });
    this.tweens.add({
      targets: this.cameras.main,
      zoom: 1.6,
      duration: 2000,
      ease: 'Sine.easeInOut',
    });
    this.focus = { x: 272, y: 262 };
    await father.walkTo({ x: 272, y: 255 });
    father.face('left');
    await this.wait(1700);
    // Ela solta. A corda sobe sozinha.
    this.isHeld = false;
    playSound('rail');
    cutMusic();
    await this.wait(900);
    this.tweens.add({ targets: this, hour: 24, duration: 900 });
    this.tweens.add({ targets: this.cameras.main, zoom: 1, duration: 1600 });
    this.focus = { x: 240, y: 180 };
    await this.wait(1000);
    for (let i = 0; i < 12; i++) {
      playSound('stomp');
      // A cada batida, Otto fica um pouco mais claro.
      father.setAlpha(1 - (i + 1) / 13);
      addPulse(this, DIAL_AT.x, DIAL_AT.y, { radius: 90, depth: 3, color: 0xffe0a0 });
      await this.wait(560);
    }
    father.leave();
    await this.wait(1900);
    // A décima terceira. É amanhã.
    playSound('stomp');
    playSound('shimmer');
    this.cameras.main.flash(1400, 255, 236, 200);
    this.tweens.add({ targets: this, hour: 25, duration: 1600, ease: 'Sine.easeOut' });
    await this.wait(2200);
    setSceneSong('farewell');
    girl.face('down');
    this.focus = { x: 240, y: 234 };
    await this.wait(1200);
    await this.tell(goodbye.morning.slice(0, 1));
    sessionStore.setState({ phase: 'cutscene' });
    girl.lookAt(hero);
    const [, invites] = goodbye.morning;
    if (invites && (await this.choose(invites, goodbye.answers)) === 0) promise('hora');
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(700);
    await this.findMap();
  }

  /** O mapa cheio de erros, no bolso de quem fingia ser ela. */
  private async findMap(): Promise<void> {
    const { hero } = this;
    hero.face('down');
    const map = this.add
      .image(hero.x, hero.y - 20, clockArt('old-map'))
      .setScale(0.3)
      .setDepth(this.front);
    playSound('select');
    this.tweens.add({
      targets: map,
      y: hero.y - 66,
      scale: 1.4,
      duration: 700,
      ease: 'Back.easeOut',
    });
    await this.wait(900);
    await this.tell(goodbye.map);
    sessionStore.setState({ phase: 'cutscene' });
    this.tweens.add({ targets: map, alpha: 0, duration: 500 });
    progressStore.setState({ horava: 'told' });
    playSound('skill');
    for (const radius of [50, 100])
      addPulse(this, hero.x, hero.y - 14, { radius, depth: this.front, color: 0xffe27a });
    showNotice(goodbye.prize.title, goodbye.prize.text);
    await this.wait(4200);
    this.cameras.main.fadeOut(900, 255, 244, 220);
    await this.wait(1100);
    this.scene.start('Horava', { arrival: 'walked' });
  }
}
