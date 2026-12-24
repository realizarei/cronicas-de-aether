import * as Phaser from 'phaser';
import { DEVOURER } from '@/content/devourer';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { floatText } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow, GOLD } from '../effects/light';
import { headingTo } from '../effects/warnings';
import { Giant } from '../entities/Giant';
import { CHEST, STALKER } from '../forest/Stalker';
import { DARK_COLORS } from './art';
import type { Dangers } from './Dangers';
import { comboAt, type MemoryMove } from './memoryMoves';

/** Quadros de devourer.png. */
const WALK = 20;
const FACE = 23;
const BREATHE = 28;
const GRAB = 32;
const BOW = 36;
type State = 'walk' | 'cast' | 'open' | 'still';

export const ghostKey = (id: string) => `ghost-${id}`;

/** O Devorador na última noite: usa um golpe de cada chefe, emendados. */
export class LastDevourer extends Giant {
  readonly radius = 28;
  protected readonly guarded = DEVOURER.guarded;
  private state: State = 'still';
  private round = 0;
  private queue: MemoryMove[] = [];
  private readonly lights: Phaser.GameObjects.Image[];

  constructor(
    scene: Phaser.Scene,
    hero: Target,
    private readonly dangers: Dangers,
    private readonly keep: (point: Point) => Point,
    private readonly onWound: (damage: number) => void,
    at: Point,
  ) {
    super(
      scene,
      hero,
      {
        texture: STALKER.key,
        foot: 1,
        shadow: [80, 24],
        body: [36, 150],
        heart: 42,
        colors: DARK_COLORS,
      },
      at,
    );
    this.lights = [...CHEST, [1, -94], [-9, -96], [9, -100], [-1, -114], [4, -122], [-8, -127]].map(
      () => addGlow(scene, at.x, at.y, { radius: 9, alpha: 0.9, depth: at.y + 1, color: GOLD }),
    );
    this.pose(FACE);
    this.placeLights();
  }

  get alive(): boolean {
    return !this.isGone && this.state !== 'still';
  }

  get isExposed(): boolean {
    return this.state === 'open';
  }

  protected wound(taken: number): void {
    this.onWound(taken);
  }

  resume(): void {
    this.enter('walk', 900);
  }

  still(frame = FACE): void {
    this.state = 'still';
    this.queue = [];
    this.pose(frame);
    this.placeLights();
  }

  bow(): void {
    this.still(BOW + 3);
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.wait(ms);
  }

  update(deltaMs: number): void {
    if (this.isGone || this.state === 'still') return;
    this.time += deltaMs;
    this.timer -= deltaMs;
    if (this.state === 'walk') this.walk(deltaMs);
    else if (this.state === 'cast') {
      this.pose(GRAB + Math.min(3, Math.floor(this.share * 6)));
      if (this.timer <= 0) this.next();
    } else {
      this.pose(BOW + (Math.floor(this.time / 220) % 2));
      if (this.timer <= 0) this.enter('walk', 800);
    }
    this.draw();
    this.placeLights();
  }

  private walk(deltaMs: number): void {
    const { foot, at } = this;
    const { x, y } = headingTo(at, foot);
    if (Math.hypot(foot.x - at.x, foot.y - at.y) > 62) {
      const step = (DEVOURER.walk * deltaMs) / 1000;
      Object.assign(at, this.keep({ x: at.x + x * step, y: at.y + y * step }));
      this.pose(Math.floor(this.time / 85) % WALK);
    } else this.pose(BREATHE + (Math.floor(this.time / 200) % 4));
    this.sprite.setFlipX(x > 0);
    if (this.timer > 0) return;
    this.queue = comboAt(this.round);
    this.round += 1;
    this.next();
  }

  /** Um golpe atrás do outro, com a sombra do dono de cada um atrás dele. */
  private next(): void {
    const move = this.queue.shift();
    if (!move) {
      this.enter('open', DEVOURER.openMs);
      return;
    }
    const { at, foot } = this;
    this.dangers.add(move.make({ ...at }, { ...foot }));
    this.showGhost(move);
    playSound('warn');
    this.enter('cast', move.ms);
  }

  private showGhost({ ghost, ms }: MemoryMove): void {
    const { x, y } = this.at;
    const image = this.scene.add
      .image(x, y + 4, ghostKey(ghost.id), ghost.pose)
      .setOrigin(0.5, 0.96)
      .setDepth(y - 1)
      .setTint(0x8c7cd0)
      .setTintMode(Phaser.TintModes.FILL)
      .setAlpha(0);
    this.scene.tweens.add({ targets: image, alpha: 0.8, scale: 1.25, duration: 240 });
    this.scene.tweens.add({
      targets: image,
      alpha: 0,
      delay: Math.max(300, ms - 420),
      duration: 380,
      onComplete: () => image.destroy(),
    });
    floatText(this.scene, { x, y: y - 176 }, ghost.name, '#b8a8e8');
  }

  private placeLights(): void {
    const side = this.sprite.flipX ? -1 : 1;
    const spots = [
      ...CHEST,
      [1, -94],
      [-9, -96],
      [9, -100],
      [-1, -114],
      [4, -122],
      [-8, -127],
    ] as const;
    for (const [i, light] of this.lights.entries()) {
      const [dx, dy] = spots[i] ?? [0, -100];
      light.setPosition(this.at.x + dx * side, this.at.y + dy).setDepth(this.at.y + 1);
    }
  }

  override vanish(ms: number): void {
    this.scene.tweens.add({
      targets: this.lights,
      alpha: 0,
      duration: ms,
      onComplete: () => {
        for (const light of this.lights) light.destroy();
      },
    });
    super.vanish(ms);
  }

  hide(isHidden: boolean): void {
    this.sprite.setVisible(!isHidden);
    for (const light of this.lights) light.setVisible(!isHidden);
  }
}
