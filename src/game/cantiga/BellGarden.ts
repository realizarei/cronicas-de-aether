import type * as Phaser from 'phaser';
import { BELLS, MELODIES } from '@/content/maps/cantiga';
import type { Point } from '@/core/movement/ellipse';
import { playBell } from '@/shared/audio/playSound';
import { floatText, playSparks } from '../combat/combatEffects';
import { addPulse } from '../effects/light';

export const BELL_COLORS = [0xff96a6, 0xffd95e, 0x7eeccd, 0xc79af6];
/** Uma altura para cada flor, as da canção de ninar. */
const NOTES = [587.33, 739.99, 880, 987.77];
const REACH = 17;
const NOTE_MS = 520;

type State = 'quiet' | 'singing' | 'listening' | 'done';

/** O jardim da Mestra Nerê: as flores cantam uma melodia e o jogador a repete pisando nelas. */
export class BellGarden {
  private readonly bells: Phaser.GameObjects.Image[];
  private state: State = 'quiet';
  private round = 0;
  private step = 0;
  private standing = -1;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly art: (name: string) => string,
    private readonly onLearn: () => void,
  ) {
    this.bells = BELLS.map(({ x, y }, i) =>
      scene.add
        .image(x, y, art(`bell-${i}`))
        .setOrigin(0.5, 1)
        .setDepth(y - 1),
    );
  }

  /** Se as flores já cantaram ao menos uma vez nesta visita. */
  hasSung = false;

  /** Canta a melodia da vez. */
  async sing(): Promise<void> {
    if (this.state === 'singing' || this.state === 'done') return;
    this.state = 'singing';
    this.hasSung = true;
    this.step = 0;
    await this.pause(700);
    for (const note of MELODIES[this.round] ?? []) {
      this.ring(note);
      await this.pause(NOTE_MS + 130);
    }
    this.state = 'listening';
  }

  update(hero: Point): void {
    const on = BELLS.findIndex(
      ({ x, y }) => Math.hypot(hero.x - x, (hero.y - y + 2) * 1.3) < REACH,
    );
    if (on === this.standing) return;
    this.standing = on;
    if (on < 0 || this.state !== 'listening') return;
    this.ring(on);
    const melody = MELODIES[this.round] ?? [];
    if (on !== melody[this.step]) {
      this.fail();
      return;
    }
    this.step += 1;
    if (this.step < melody.length) return;
    this.round += 1;
    this.celebrate();
    if (this.round < MELODIES.length) {
      this.state = 'quiet';
      this.scene.time.delayedCall(700, () => void this.sing());
      return;
    }
    this.state = 'done';
    this.scene.time.delayedCall(900, () => this.onLearn());
  }

  private ring(note: number): void {
    const bell = this.bells[note];
    const color = BELL_COLORS[note] ?? 0xffffff;
    if (!bell) return;
    playBell(NOTES[note] ?? 440);
    bell.setTexture(this.art(`bell-${note}-lit`)).setScale(1.25, 0.85);
    this.scene.tweens.add({
      targets: bell,
      scaleX: 1,
      scaleY: 1,
      duration: NOTE_MS,
      ease: 'Elastic.easeOut',
      onComplete: () => bell.setTexture(this.art(`bell-${note}`)),
    });
    const up = { x: bell.x, y: bell.y - 28 };
    addPulse(this.scene, up.x, up.y, { radius: 44, depth: bell.y + 2, color });
    floatText(this.scene, up, '♪', `#${color.toString(16).padStart(6, '0')}`);
  }

  private fail(): void {
    this.state = 'quiet';
    for (const bell of this.bells)
      this.scene.tweens.add({
        targets: bell,
        angle: { from: -9, to: 9 },
        duration: 60,
        yoyo: true,
        repeat: 3,
        onComplete: () => bell.setAngle(0),
      });
    this.scene.time.delayedCall(700, () => void this.sing());
  }

  private celebrate(): void {
    for (const bell of this.bells)
      playSparks(this.scene, { x: bell.x, y: bell.y - 26 }, BELL_COLORS, 7, bell.y + 3);
  }

  private pause(ms: number): Promise<void> {
    return new Promise((resolve) => this.scene.time.delayedCall(ms, resolve));
  }
}
