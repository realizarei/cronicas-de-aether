import type * as Phaser from 'phaser';
import { mimicLines } from '@/content/dialogues/chapterEight';
import { MIMIC } from '@/content/mimic';
import { IVO } from '@/content/npcs/aurora';
import { mimica } from '@/content/npcs/horava';
import { vesper } from '@/content/npcs/mine';
import type { Npc } from '@/content/npcs/types';
import type { Hit } from '@/core/combat/types';
import { directionFromVector } from '@/core/movement/direction';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSlash, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { Villager } from '../entities/Villager';
import { drawMark } from '../mine/art';
import { SMOKE } from './art';

const NAYA: Npc = { id: 'naya', name: 'Naya', x: 0, y: 0, talks: [] };
/** Cada rosto luta de um jeito. */
const FACES = [vesper, IVO, NAYA] as const;
const WALK = 64;

type State = 'walk' | 'line' | 'lunge' | 'teach' | 'strike' | 'throw' | 'open' | 'gone';

export interface MimicWorld {
  scene: Phaser.Scene;
  hero: Target;
  marks: Phaser.GameObjects.Graphics;
  keep: (point: Point) => Point;
  wound: (damage: number) => void;
}

/** Mímica, trocando de rosto e de estilo no meio da luta. */
export class Mimic implements Target {
  readonly radius = 13;
  readonly at: { x: number; y: number };
  body: Villager;
  private state: State = 'walk';
  private timer = 1500;
  private whole = 1500;
  private face = 0;
  private faceIn: number = MIMIC.faceMs;
  private left = 0;
  private heading: Point = { x: 0, y: 1 };
  private aim: Point = { x: 0, y: 0 };
  private hasHit = false;
  private scrolls: { image: Phaser.GameObjects.Rectangle; vx: number; vy: number; ms: number }[] =
    [];

  constructor(
    private readonly world: MimicWorld,
    at: Point,
  ) {
    this.at = { ...at };
    this.body = new Villager(world.scene, { ...mimica, ...at });
  }

  static preload(scene: Phaser.Scene): void {
    for (const npc of [mimica, ...FACES]) Villager.preload(scene, npc);
  }

  get center(): Point {
    return { x: this.at.x, y: this.at.y - 13 };
  }

  get alive(): boolean {
    return this.state !== 'gone';
  }

  hurt({ damage, critical }: Hit): void {
    if (!this.alive || !damage) return;
    const { scene, wound } = this.world;
    const isOpen = this.state === 'open';
    const dealt = Math.max(1, Math.round(damage * (isOpen ? MIMIC.exposed : MIMIC.guard)));
    const { x, y } = this.center;
    floatText(
      scene,
      { x: x + (Math.random() - 0.5) * 18, y: y - 24 },
      `${dealt}`,
      isOpen ? '#ffd34d' : '#e8b8c8',
      critical,
    );
    playSparks(scene, { x, y }, SMOKE, 8, y + 30);
    flash(this.body, 0xffffff, 60);
    wound(dealt);
  }

  /** Outro rosto, no mesmo corpo. */
  wear(npc: Npc): void {
    const { scene } = this.world;
    playSound('flicker');
    playSparks(scene, this.center, SMOKE, 26, this.at.y + 20);
    this.body.leave();
    this.body = new Villager(scene, { ...npc, x: this.at.x, y: this.at.y });
    this.body.lookAt(this.world.hero.center);
  }

  /** Some na fumaça, para se misturar. */
  vanish(): void {
    this.state = 'gone';
    playSparks(this.world.scene, this.center, SMOKE, 60, this.at.y + 20);
    this.body.setVisible(false);
    this.body.settleAt({ x: -200, y: -200 });
    this.clearScrolls();
  }

  /** Reaparece aberta, no lugar de quem foi descoberta. */
  expose(at: Point): void {
    this.at.x = at.x;
    this.at.y = at.y;
    this.wear(mimica);
    this.enter('open', MIMIC.crowd.openMs);
  }

  get isOpen(): boolean {
    return this.state === 'open';
  }

  clearScrolls(): void {
    for (const { image } of this.scrolls) image.destroy();
    this.scrolls = [];
  }

  update(deltaMs: number): void {
    if (this.state === 'gone') return;
    this.timer -= deltaMs;
    this.faceIn -= deltaMs;
    this.act(deltaMs);
    this.flyScrolls(deltaMs);
    const safe = this.world.keep(this.at);
    this.at.x = safe.x;
    this.at.y = safe.y;
    this.body.settleAt(this.at);
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.timer = ms;
    this.whole = Math.max(1, ms);
    this.hasHit = false;
  }

  private get k(): number {
    return Math.max(0, Math.min(1, 1 - this.timer / this.whole));
  }

  private get feet(): Point {
    const { x, y } = this.world.hero.center;
    return { x, y: y + 13 };
  }

  private toHero(): { dx: number; dy: number; far: number } {
    const { x, y } = this.feet;
    const [dx, dy] = [x - this.at.x, y - this.at.y];
    return { dx, dy, far: Math.max(1, Math.hypot(dx, dy)) };
  }

  private act(deltaMs: number): void {
    const { marks, scene, hero } = this.world;
    const seconds = deltaMs / 1000;
    switch (this.state) {
      case 'walk': {
        if (this.faceIn <= 0) {
          this.faceIn = MIMIC.faceMs;
          this.face = (this.face + 1) % FACES.length;
          this.wear(FACES[this.face] ?? vesper);
        }
        const { dx, dy, far } = this.toHero();
        const wanted = this.face === 2 ? 130 : 84;
        const sign = far > wanted + 8 ? 1 : far < wanted - 8 ? -0.8 : 0;
        // Roda em volta enquanto espera, sem tirar os olhos.
        this.at.x += ((dx / far) * sign - (dy / far) * 0.5) * WALK * seconds;
        this.at.y += ((dy / far) * sign + (dx / far) * 0.5) * WALK * seconds;
        this.body.run(directionFromVector(dx, dy) ?? 'down');
        if (this.timer <= 0) this.begin();
        return;
      }
      case 'line': {
        const isLocked = this.k > 0.7;
        if (!isLocked) {
          const { dx, dy, far } = this.toHero();
          this.heading = { x: dx / far, y: dy / far };
        }
        const { x, y } = this.at;
        marks
          .lineStyle(24, isLocked ? 0xffffff : 0xd8304a, isLocked ? 0.45 : 0.22)
          .lineBetween(x, y, x + this.heading.x * 190, y + this.heading.y * 190);
        if (this.timer > 0) return;
        this.enter('lunge', 230);
        playSound('slash');
        const angle = Math.atan2(this.heading.y, this.heading.x);
        playSlash(scene, 'assassino', this.center, angle, this.at.y + 1, true, 1.5);
        return;
      }
      case 'lunge': {
        this.at.x += this.heading.x * 760 * seconds;
        this.at.y += this.heading.y * 760 * seconds;
        if (!this.hasHit && this.toHero().far < 25) {
          this.hasHit = true;
          hero.hurt({
            damage: MIMIC.damage.lunge,
            critical: false,
            from: this.at,
            knockback: 210,
          });
        }
        if (this.timer <= 0) this.next();
        return;
      }
      case 'teach':
        // A mão ergue, a voz manda, e o golpe vem fora da hora. O círculo não mente.
        if (this.timer > 260) this.aim = this.feet;
        drawMark(marks, this.aim.x, this.aim.y, 46, this.k);
        if (this.timer > 0) return;
        this.enter('strike', 260);
        playSound('stomp');
        scene.cameras.main.shake(160, 0.007);
        playSparks(scene, this.aim, [0xffffff, 0xf2bd4c], 20, this.aim.y + 4);
        if (Math.hypot(this.feet.x - this.aim.x, (this.feet.y - this.aim.y) * 1.5) < 48)
          hero.hurt({
            damage: MIMIC.damage.lesson,
            critical: false,
            from: this.at,
            knockback: 180,
          });
        return;
      case 'throw':
        if (this.k > 0.55 && !this.hasHit) {
          this.hasHit = true;
          this.throwMaps();
        }
        if (this.timer <= 0) this.next();
        return;
      case 'strike':
        if (this.timer <= 0) this.next();
        return;
      case 'open':
        this.body.setAngle(Math.sin(this.timer / 60) * 4);
        if (this.timer > 0) return;
        this.body.setAngle(0);
        this.enter('walk', 800);
        return;
      default:
    }
  }

  private begin(): void {
    this.left = 2 + Math.floor(Math.random() * 2);
    this.next();
  }

  private next(): void {
    if (this.left <= 0) {
      this.enter('open', MIMIC.openMs);
      return;
    }
    this.left -= 1;
    this.body.lookAt(this.feet);
    playSound('warn');
    if (this.face === 0) this.enter('line', this.left ? 560 : 860);
    else if (this.face === 1) {
      const lesson = mimicLines.lessons[Math.floor(Math.random() * mimicLines.lessons.length)];
      floatText(
        this.world.scene,
        { x: this.at.x, y: this.at.y - 44 },
        lesson ?? '',
        '#ffe27a',
        true,
      );
      this.enter('teach', [680, 1050, 1420][Math.floor(Math.random() * 3)] ?? 1050);
    } else this.enter('throw', 720);
  }

  /** Os mapas da Naya, em leque. Doem mais do que deviam. */
  private throwMaps(): void {
    const { dx, dy } = this.toHero();
    const angle = Math.atan2(dy, dx);
    playSound('roll');
    for (const turn of [-0.5, -0.25, 0, 0.25, 0.5]) {
      const image = this.world.scene.add
        .rectangle(this.at.x, this.at.y - 14, 12, 5, 0xfffaf0)
        .setStrokeStyle(1, 0xd8304a)
        .setDepth(this.at.y + 40);
      this.scrolls.push({
        image,
        vx: Math.cos(angle + turn) * 210,
        vy: Math.sin(angle + turn) * 210,
        ms: 1700,
      });
    }
  }

  private flyScrolls(deltaMs: number): void {
    const { hero } = this.world;
    this.scrolls = this.scrolls.filter((scroll) => {
      const { image, vx, vy } = scroll;
      scroll.ms -= deltaMs;
      image.x += (vx * deltaMs) / 1000;
      image.y += (vy * deltaMs) / 1000;
      image.angle += deltaMs * 0.7;
      const isHit = Math.hypot(hero.center.x - image.x, hero.center.y - image.y) < 13;
      if (isHit)
        hero.hurt({ damage: MIMIC.damage.scroll, critical: false, from: image, knockback: 90 });
      if (!isHit && scroll.ms > 0) return true;
      image.destroy();
      return false;
    });
  }
}
