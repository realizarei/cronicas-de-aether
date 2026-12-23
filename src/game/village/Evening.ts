import type * as Phaser from 'phaser';
import { blendMoods, MOONLIGHT, MORNING, type Mood } from '../effects/Ambience';
import type { Daylight } from '../effects/Darkness';
import { mixColors } from '../effects/mixColors';

/** A cor do céu ao longo do dia, de 0 (manhã) a 1 (noite fechada). */
const SKY: readonly (readonly [number, number])[] = [
  [0, 0xffffff],
  [0.3, 0xffe9c4],
  [0.55, 0xf5b088],
  [0.78, 0x9c74a8],
  [1, 0x4a5296],
];
/** Quanto do intervalo cada luz leva para acender. */
const WAKE = 0.03;

function skyAt(night: number): number {
  const next = Math.max(
    1,
    SKY.findIndex(([at]) => at >= night),
  );
  const [from, cool] = SKY[next - 1] ?? [0, 0xffffff];
  const [to, warm] = SKY[next] ?? [1, 0x4a5296];
  return mixColors(cool, warm, (night - from) / (to - from));
}

/** O entardecer da vila: leva o céu do dia à noite e acende cada luz na sua hora. */
export class Evening {
  private lamps: { image: Phaser.GameObjects.Image; full: number; at: number; isLit: boolean }[] =
    [];

  constructor(
    private now: number,
    private readonly onLight: () => void,
  ) {}

  /** Esta luz só acende quando a noite chega a `at`. */
  add(image: Phaser.GameObjects.Image, at: number): void {
    const lamp = { image, full: image.alpha, at, isLit: this.now >= at };
    this.lamps.push(lamp);
    this.shine(lamp);
  }

  /** Anda até `target` sem pular nada. `perSecond` é a pressa do sol. */
  update(deltaMs: number, target: number, perSecond: number): void {
    if (this.now >= target) return;
    this.now = Math.min(target, this.now + (deltaMs / 1000) * perSecond);
    for (const lamp of this.lamps) {
      this.shine(lamp);
      if (lamp.isLit || this.now < lamp.at) continue;
      lamp.isLit = true;
      this.onLight();
    }
  }

  get isNight(): boolean {
    return this.now >= 1;
  }

  get daylight(): Daylight {
    return { dark: skyAt(this.now), night: this.now };
  }

  get mood(): Mood {
    return blendMoods(MORNING, MOONLIGHT, this.now);
  }

  private shine({
    image,
    full,
    at,
  }: {
    image: Phaser.GameObjects.Image;
    full: number;
    at: number;
  }) {
    image.setAlpha(full * Math.max(0, Math.min(1, (this.now - at) / WAKE)));
  }
}
