import type * as Phaser from 'phaser';
import { dayLines, eveLabels } from '@/content/dialogues/chapterEighteen';
import { GODDESS, TRAVELER } from '@/content/dialogues/memories';
import type { Point } from '@/core/movement/ellipse';
import { cutMusic } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { GAME_HEIGHT, GAME_WIDTH } from '@/shared/display';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import type { Target } from '../combat/target';
import { addGlow, GOLD } from '../effects/light';
import { Goddess } from '../entities/Goddess';
import { SOUL_BODY } from '../entities/Hero';
import { STALKER } from '../forest/Stalker';
import { lastArt, loadLastArt } from '../last/art';
import { clearPrompts, pressPrompt } from '../systems/pressPrompt';
import { AdventureScene } from './AdventureScene';

const DAY = { name: 'Aquele dia', width: GAME_WIDTH, height: GAME_HEIGHT };
const E = { code: 'KeyE', label: eveLabels.devolve };
const F = { code: 'KeyF', label: eveLabels.more, tone: 'craving' } as const;
const TEAR = { code: 'KeyE', label: eveLabels.tear };

/** Aquele dia. O jogador é o Viajante, e a mão dele não abre. */
export class ThatDayScene extends AdventureScene {
  protected readonly area = DAY;
  protected override readonly respawn = 'ThatDay';
  private hasBegun = false;
  private hands!: Phaser.GameObjects.Sprite;
  private star!: Phaser.GameObjects.Image;
  private veil!: Phaser.GameObjects.Rectangle;
  private strain = 0;

  constructor() {
    super('ThatDay');
  }

  override preload(): void {
    super.preload();
    loadLastArt(this, ['hands']);
    for (const name of ['sky', 'hills', 'plain'])
      if (!this.textures.exists(`opening-${name}`))
        this.load.image(`opening-${name}`, `assets/opening/${name}.png`);
    this.load.spritesheet(STALKER.key, 'assets/devourer.png', STALKER);
    Goddess.preload(this);
  }

  protected spawnPoint(): Point {
    return { x: 240, y: 230 };
  }

  protected resolveCollision(point: Point): Point {
    return point;
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected override get hasGround(): boolean {
    return false;
  }

  protected buildWorld(): void {
    this.hasBegun = false;
    this.strain = 0;
    const clear = () => {
      clearPrompts();
      cutsceneStore.setState({ active: false, subtitle: null });
    };
    clear();
    this.events.once('shutdown', clear);
    cutMusic();
    for (const name of ['sky', 'hills', 'plain'])
      this.add.image(0, 0, `opening-${name}`).setOrigin(0).setDepth(300);
    if (!this.anims.exists('goddess-awake')) Goddess.createAnimations(this);
    const goddess = new Goddess(this, 372, 176);
    goddess.setDepth(302).setScale(0.8);
    goddess.wake();
    this.veil = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x08060d, 0)
      .setOrigin(0)
      .setDepth(303);
    this.star = addGlow(this, 170, 170, { radius: 110, alpha: 0.75, depth: 304, color: GOLD });
    this.hands = this.add.sprite(170, 272, lastArt('hands'), 0).setOrigin(0.5, 1).setDepth(305);
  }

  protected tick(): void {
    if (this.hasBegun) return;
    this.hasBegun = true;
    if (progressStore.getState().finale !== 'day') {
      this.leaveTo('Traveler');
      return;
    }
    void this.play_();
  }

  /** As mãos tremem mais quanto mais ele segura. */
  protected override settle(): void {
    if (!this.hands?.active || !this.hasBegun) return;
    const now = this.time.now;
    this.hands.setX(170 + Math.round((Math.random() - 0.5) * this.strain));
    this.star.setScale(1 + Math.sin(now / 240) * 0.06);
  }

  private async say(text: string, voice?: string, ms = 0): Promise<void> {
    cutsceneStore.setState({
      active: true,
      canSkip: false,
      subtitle: voice ? { text, voice } : { text },
    });
    await this.wait(ms || 1500 + text.length * 52);
  }

  private async play_(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    cutsceneStore.setState({ active: true, canSkip: false, subtitle: null });
    await this.wait(900);
    await this.say(dayLines.waits);
    await this.say(dayLines.goddess, GODDESS);
    cutsceneStore.setState({ subtitle: null });
    // Aperta. Nada acontece. Aperta de novo.
    for (const text of dayLines.stuck) {
      await pressPrompt([E]);
      playSound('latch');
      this.strain = 4;
      await this.say(text, undefined, 1500);
      this.strain = 1;
    }
    // Embaixo aparece a outra, a de sempre. Essa responde.
    for (let used = 0; used < 4; ) {
      const code = await pressPrompt([E, F]);
      if (code === 'KeyE') {
        playSound('latch');
        await this.say(dayLines.stuck[2] ?? '', undefined, 1000);
        continue;
      }
      used += 1;
      playSound('heart');
      this.cameras.main.shake(300, 0.005);
      this.hands.setFrame(1);
      this.strain = used * 1.4;
      this.takeLight(used);
      this.tweens.add({ targets: this.veil, fillAlpha: used * 0.18, duration: 700 });
      await this.wait(900);
      if (used === 2) await this.say(dayLines.wants, TRAVELER);
      if (used === 4) await this.say(dayLines.hurts, TRAVELER);
    }
    clearPrompts();
    cutsceneStore.setState({ subtitle: null });
    await this.wait(1200);
    await pressPrompt([TEAR]);
    clearPrompts();
    await this.tearOut();
  }

  private takeLight(i: number): void {
    const from = { x: 40 + ((i * 131) % 400), y: 30 + ((i * 47) % 90) };
    const light = addGlow(this, from.x, from.y, {
      radius: 26,
      alpha: 1,
      depth: 306,
      color: 0xc9fff8,
    });
    this.tweens.add({
      targets: light,
      x: 170,
      y: 180,
      duration: 800,
      ease: 'Quad.easeIn',
      onComplete: () => light.destroy(),
    });
  }

  /** Uma luz branca, sem forma, sai do peito dele. */
  private async tearOut(): Promise<void> {
    playSound('scream');
    this.cameras.main.flash(900, 255, 255, 255);
    this.cameras.main.shake(700, 0.012);
    this.strain = 0;
    this.star.setVisible(false);
    this.hands.setFrame(2).setTint(0xc8c8e0);
    const soul = this.add.sprite(170, 184, SOUL_BODY, 0).setScale(2).setDepth(307);
    const shine = addGlow(this, 170, 172, { radius: 90, alpha: 0.9, depth: 306, color: 0xffffff });
    await this.wait(1200);
    await this.say(dayLines.holds, undefined, 3200);
    playSound('scream');
    this.tweens.add({ targets: [soul, shine], x: 60, y: 330, duration: 1300, ease: 'Quad.easeIn' });
    this.tweens.add({ targets: soul, angle: -260, duration: 1300 });
    await this.say(dayLines.screams, undefined, 2800);
    // O que fica de pé.
    this.hands.setVisible(false);
    const body = this.add
      .image(230, 262, STALKER.key, 36 + 3)
      .setOrigin(0.5, 1)
      .setDepth(306)
      .setAlpha(0);
    this.tweens.add({ targets: body, alpha: 1, duration: 900 });
    await this.wait(1000);
    for (const frame of [38, 37, 36, 23]) {
      body.setFrame(frame);
      await this.wait(260);
    }
    playSound('heart');
    await this.say(dayLines.stands, undefined, 3600);
    await this.fallForYears(soul, shine);
  }

  /** A câmera segue a luz branca, por cem anos, até uma sala e uma voz doce. */
  private async fallForYears(
    soul: Phaser.GameObjects.Sprite,
    shine: Phaser.GameObjects.Image,
  ): Promise<void> {
    cutsceneStore.setState({ subtitle: null });
    this.cameras.main.fadeOut(500, 8, 6, 13);
    await this.wait(600);
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x0c0a1a).setOrigin(0).setDepth(310);
    const streaks = Array.from({ length: 46 }, (_, i) =>
      this.add
        .rectangle(
          (i * 97) % GAME_WIDTH,
          (i * 61) % GAME_HEIGHT,
          1,
          10 + (i % 5) * 7,
          i % 4 ? 0x544888 : 0xffe9a0,
        )
        .setDepth(311),
    );
    const rise = this.time.addEvent({
      delay: 16,
      loop: true,
      callback: () => {
        for (const [i, streak] of streaks.entries()) {
          streak.y -= 5 + (i % 4) * 2;
          if (streak.y < -40) streak.y = GAME_HEIGHT + 30;
        }
      },
    });
    soul.setPosition(240, 150).setAngle(0).setDepth(313).setScale(2);
    shine.setPosition(240, 134).setDepth(312);
    this.tweens.add({ targets: soul, angle: 360, duration: 3400, repeat: 1 });
    this.cameras.main.fadeIn(600, 8, 6, 13);
    await this.say(dayLines.falls, undefined, 5200);
    rise.destroy();
    this.cameras.main.fadeOut(1200, 255, 255, 255);
    await this.wait(1300);
    cutsceneStore.setState({ subtitle: { text: dayLines.wakes, voice: GODDESS, onLight: true } });
    await this.wait(4200);
    progressStore.setState({ finale: 'face' });
    this.scene.start('Traveler', { arrival: 'walked' });
  }
}
