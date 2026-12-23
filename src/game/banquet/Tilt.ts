import type * as Phaser from 'phaser';
import { GULA } from '@/content/gula';
import { BANQUET } from '@/content/maps/banquet';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { banquetArt, CRUMB_COLORS } from './art';

const FOOD = ['plate', 'donut', 'pudding', 'fruit', 'plate', 'donut'] as const;
const EVERY_MS = 520;
/** Uma em cada tantas coisas é pimenta. */
const PEPPER_EVERY = 4;
const REACH = 17;
const MOUTH = { x: 74, y: 12 };
const FLAMES = [0xfff3b0, 0xff9a3c, 0xe2382e];

/** Uma coisa escorregando para a boca. A pimenta pode ser rebatida para dentro. */
class Slider implements Target {
  readonly radius = 16;
  isLaunched = false;
  hasHit = false;
  speed = 62;
  private readonly glow: Phaser.GameObjects.Image | undefined;

  constructor(
    scene: Phaser.Scene,
    readonly image: Phaser.GameObjects.Image,
    readonly isPepper: boolean,
  ) {
    if (isPepper)
      this.glow = addGlow(scene, image.x, image.y, {
        radius: 34,
        alpha: 0.7,
        depth: image.depth + 1,
        color: 0xff5a3c,
      });
  }

  get center(): Point {
    return { x: this.image.x, y: this.image.y - 12 };
  }

  get alive(): boolean {
    return this.isPepper && !this.isLaunched;
  }

  hurt(_hit: Hit): void {
    if (!this.alive) return;
    this.isLaunched = true;
    playSound('critical');
  }

  place(): void {
    const { x, y } = this.image;
    this.image.setDepth(y);
    this.glow?.setPosition(x, y - 14).setDepth(y + 1);
  }

  destroy(): void {
    this.image.destroy();
    this.glow?.destroy();
  }
}

export interface Slope {
  scene: Phaser.Scene;
  hero: Target;
  mouth: () => Point;
  /** Arrasta o herói para cima e para o lado. */
  slide: (dx: number, dy: number) => void;
  /** Uma pimenta entrou. */
  onPepper: () => void;
  /** O herói caiu na boca. */
  onFall: () => void;
}

/** A mesa inclinada: tudo escorrega para a boca de Gula, e o herói corre contra a queda. */
export class Tilt {
  private list: Slider[] = [];
  private time = 0;
  private next = 300;
  private count = 0;
  /** Enquanto ele queima a língua, a mesa para. */
  private relief = 0;

  constructor(private readonly slope: Slope) {}

  targets(): readonly Target[] {
    return this.list;
  }

  rest(ms: number): void {
    this.relief = ms;
  }

  update(deltaMs: number): void {
    this.time += deltaMs;
    this.relief = Math.max(0, this.relief - deltaMs);
    this.next -= deltaMs;
    if (this.next <= 0) {
      this.next = EVERY_MS;
      this.drop();
    }
    if (!this.relief) this.pull(deltaMs);
    this.list = this.list.filter((slider) => this.move(slider, deltaMs));
  }

  clear(): void {
    for (const slider of this.list) slider.destroy();
    this.list = [];
  }

  private pull(deltaMs: number): void {
    const { hero, mouth, slide, onFall } = this.slope;
    const { pull } = GULA.tilt;
    // A mesa balança: aperta e solta.
    const wave = 0.5 + Math.sin(this.time / 900) * 0.5;
    const step = ((pull[0] + (pull[1] - pull[0]) * wave) * deltaMs) / 1000;
    const to = mouth();
    const { x, y } = hero.center;
    slide(Math.sign(to.x - x) * Math.min(Math.abs(to.x - x), step * 0.35), -step);
    if (hero.alive && y + 13 < BANQUET.floor.top + MOUTH.y && Math.abs(x - to.x) < MOUTH.x)
      onFall();
  }

  private drop(): void {
    const { scene, hero } = this.slope;
    this.count += 1;
    const isPepper = this.count % PEPPER_EVERY === 2;
    const kind = isPepper ? 'pepper' : (FOOD[this.count % FOOD.length] ?? 'plate');
    const { left, right } = BANQUET.floor;
    // A pimenta sempre passa perto; metade do resto mira em quem corre.
    const near = isPepper ? 70 : this.count % 2 ? 24 : 0;
    const x = near
      ? hero.center.x + (Math.random() - 0.5) * 2 * near
      : left + Math.random() * (right - left);
    const image = scene.add
      .image(Math.max(left, Math.min(right, x)), BANQUET.table.bottom + 26, banquetArt(kind))
      .setOrigin(0.5, 1);
    if (kind === 'pudding' || kind === 'fruit') image.setScale(0.62);
    this.list.push(new Slider(scene, image, isPepper));
  }

  private move(slider: Slider, deltaMs: number): boolean {
    const { scene, hero, mouth, onPepper } = this.slope;
    const { image } = slider;
    const to = mouth();
    const seconds = deltaMs / 1000;
    slider.speed = slider.isLaunched ? 520 : Math.min(180, slider.speed + 62 * seconds);
    if (this.relief && !slider.isLaunched) slider.speed = 40;
    const [dx, dy] = [to.x - image.x, to.y - 8 - image.y];
    const far = Math.max(1, Math.hypot(dx, dy));
    const step = slider.speed * seconds;
    image.x += (dx / far) * step * (slider.isLaunched ? 1 : 0.55);
    image.y += (dy / far) * step;
    if (slider.isLaunched) image.setAngle(image.angle + deltaMs);
    slider.place();
    const { x, y } = hero.center;
    if (!slider.isPepper && !slider.hasHit && Math.hypot(x - image.x, y + 13 - image.y) < REACH) {
      slider.hasHit = true;
      const from = { x: image.x, y: image.y + 20 };
      hero.hurt({ damage: GULA.damage.slide, critical: false, from, knockback: 120 });
    }
    if (far > 24) return true;
    playSparks(scene, image, slider.isLaunched ? FLAMES : CRUMB_COLORS, 12, BANQUET.host.y + 4);
    if (slider.isLaunched) onPepper();
    else playSound('pop');
    slider.destroy();
    return false;
  }
}
