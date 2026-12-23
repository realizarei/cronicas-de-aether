import type * as Phaser from 'phaser';
import { PUPPETEER } from '@/content/puppeteer';
import type { Hit } from '@/core/combat/types';
import { keepInside, type Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks, SQUASH } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { rootArt } from '../roots/art';
import type { Master } from './Master';
import { type Show, type ShowAct, STAGE, showHit, throwNeedles } from './show';

const COLORS = [0xffffff, 0x7a5a86, 0xe2557c];
const PULLS = 3;
const HIGH = 92;
const FLIGHT_MS = 950;
const LAND_REACH = 17;
/** Onde os fios das costas dele chegam ao palco. */
const HANDLES: readonly Point[] = [
  { x: STAGE.x - 92, y: STAGE.y + 40 },
  { x: STAGE.x + 96, y: STAGE.y + 32 },
  { x: STAGE.x - 40, y: STAGE.y - 46 },
  { x: STAGE.x + 60, y: STAGE.y - 40 },
];
const ROPE = 0xa3d168;

interface Thrown {
  image: Phaser.GameObjects.Image;
  from: Point;
  to: Point;
  left: number;
  isFruit: boolean;
}

type State = 'high' | 'fallen' | 'rise' | 'over';

/** Último ato: ele no alto, a plateia jogando coisas, e os fios dele ao alcance da mão. */
export class LastAct implements ShowAct, Target {
  readonly radius = 18;
  private readonly marks: Phaser.GameObjects.Graphics;
  private readonly rope: Phaser.GameObjects.Graphics;
  private readonly handle: Phaser.GameObjects.Image;
  private readonly glow: Phaser.GameObjects.Image;
  private thrown: Thrown[] = [];
  private state: State = 'rise';
  private timer = 900;
  private throwIn = 1200;
  private needleIn = 2600;
  private pulls = 0;
  private place = 0;
  private rounds = 0;

  constructor(
    private readonly show: Show,
    private readonly master: Master,
    /** De onde a plateia joga. */
    private readonly seats: readonly Point[],
    private readonly events: {
      onPull: (left: number) => void;
      onFall: () => void;
      onWin: () => void;
    },
  ) {
    const { scene } = show;
    this.marks = scene.add.graphics().setDepth(2);
    this.rope = scene.add.graphics().setDepth(4990);
    this.handle = scene.add.image(0, 0, rootArt('handle')).setVisible(false);
    this.glow = addGlow(scene, 0, 0, { radius: 36, alpha: 0, depth: 4989, color: ROPE });
    master.ropeAlpha = 0.95;
    master.feel('laugh');
  }

  get center(): Point {
    return this.master.center;
  }

  get alive(): boolean {
    return this.state === 'fallen';
  }

  targets(): readonly Target[] {
    return [this];
  }

  /** O fio que dá para puxar agora, se houver. */
  get grip(): Point | undefined {
    return this.state === 'high' ? HANDLES[this.place % HANDLES.length] : undefined;
  }

  pull(): void {
    const { grip } = this;
    if (!grip) return;
    const { scene } = this.show;
    this.pulls += 1;
    this.place += 1 + (this.pulls % 2);
    playSound('gate');
    scene.cameras.main.shake(240, 0.007);
    playSparks(scene, { x: grip.x, y: grip.y - 40 }, [ROPE, 0xffffff], 22, 5000);
    scene.tweens.add({
      targets: this.master,
      lift: HIGH * (1 - this.pulls / PULLS) + 14,
      duration: 260,
      ease: 'Back.easeOut',
    });
    this.master.feel('stunned');
    scene.time.delayedCall(420, () => {
      if (this.state === 'high') this.master.feel('cast');
    });
    if (this.pulls < PULLS) {
      this.events.onPull(PULLS - this.pulls);
      return;
    }
    this.pulls = 0;
    this.rounds += 1;
    this.state = 'fallen';
    this.timer = PUPPETEER.stunMs + 1000;
    scene.tweens.killTweensOf(this.master);
    this.master.lift = 0;
    this.master.feel('stunned');
    scene.cameras.main.shake(420, 0.011);
    playSound('stomp');
    this.events.onFall();
  }

  update(deltaMs: number): void {
    this.timer -= deltaMs;
    this.marks.clear();
    if (this.state === 'rise') {
      this.master.lift = Math.min(HIGH, this.master.lift + (HIGH * deltaMs) / 700);
      if (this.timer <= 0) {
        this.state = 'high';
        this.master.feel('cast');
      }
    } else if (this.state === 'high') this.menace(deltaMs);
    else if (this.state === 'fallen' && this.timer <= 0) {
      this.state = 'rise';
      this.timer = 900;
      this.master.feel('laugh');
    }
    this.jeer(deltaMs);
    this.drawRope();
    this.master.place(deltaMs);
  }

  settle(deltaMs: number): void {
    this.drawRope();
    this.master.place(deltaMs);
  }

  hurt(hit: Hit): void {
    if (!this.alive) return;
    const { master, show } = this;
    const damage = Math.round(hit.damage * 1.35);
    showHit(show, { ...hit, damage }, this.center, COLORS, master.ground.y + 2);
    flash(master.sprite, 0xffffff, 60);
    if (!show.wound(damage, 0)) return;
    this.state = 'over';
    master.feel('stunned');
    this.events.onWin();
  }

  /** Lá de cima, agulhas. A cada tombo, com mais raiva. */
  private menace(deltaMs: number): void {
    const { ground } = this.master;
    ground.x = STAGE.x + Math.sin(this.show.scene.time.now / 1500) * 84;
    ground.y = STAGE.y - 52;
    this.needleIn -= deltaMs;
    if (this.needleIn > 0) return;
    this.needleIn = Math.max(1700, 2700 - this.rounds * 350);
    throwNeedles(
      this.show,
      { x: ground.x, y: ground.y - this.master.lift - 40 },
      { count: 3 + Math.min(4, this.rounds * 2), gap: 0.26, damage: PUPPETEER.damage.needle },
    );
  }

  /** A plateia joga o que tem na mão: pinha machuca, fruta cura. */
  private jeer(deltaMs: number): void {
    const { hero, scene, target } = this.show;
    this.throwIn -= deltaMs;
    if (this.throwIn <= 0 && this.state !== 'over') {
      this.throwIn = 620 + Math.random() * 420;
      const from = this.seats[Math.floor(Math.random() * this.seats.length)];
      if (from) {
        const isFruit = Math.random() < 0.3;
        const wild = isFruit ? 120 : 46;
        const to = keepInside(
          {
            x: hero.x + (Math.random() - 0.5) * wild * 2,
            y: hero.y + (Math.random() - 0.5) * wild,
          },
          STAGE,
        );
        const image = scene.add
          .image(from.x, from.y, rootArt(isFruit ? 'fruit' : 'pinecone'))
          .setDepth(5000);
        this.thrown.push({ image, from, to, left: FLIGHT_MS, isFruit });
      }
    }
    this.thrown = this.thrown.filter((item) => {
      item.left -= deltaMs;
      const t = Math.min(1, 1 - item.left / FLIGHT_MS);
      const { from, to, image, isFruit } = item;
      this.marks
        .lineStyle(2, isFruit ? 0x58cfa0 : 0xff6a5a, 0.4 + t * 0.6)
        .strokeEllipse(to.x, to.y, LAND_REACH * 2, LAND_REACH * 2 * SQUASH)
        .fillStyle(isFruit ? 0x58cfa0 : 0xff6a5a, 0.1 + t * 0.2)
        .fillEllipse(to.x, to.y, LAND_REACH * 2 * t, LAND_REACH * 2 * SQUASH * t);
      image
        .setPosition(
          from.x + (to.x - from.x) * t,
          from.y - 24 + (to.y - from.y + 24) * t - Math.sin(t * Math.PI) * 96,
        )
        .setAngle(t * 420);
      if (item.left > 0) return true;
      const isNear = Math.hypot(hero.x - to.x, (hero.y - to.y) / SQUASH) < LAND_REACH + 5;
      playSparks(scene, to, isFruit ? [0x58cfa0, 0xffffff] : [0xa06a50, 0xe2b083], 12, to.y + 2);
      if (isNear && isFruit) this.eat();
      else if (isNear)
        target.hurt({
          damage: PUPPETEER.damage.pinecone,
          critical: false,
          from: { x: to.x, y: to.y - 12 },
          knockback: 110,
        });
      image.destroy();
      return false;
    });
  }

  private eat(): void {
    const { hero, scene } = this.show;
    const healed = heroVitals.heal(heroVitals.stats.maxHealth * PUPPETEER.fruit);
    playSound('heal');
    if (healed > 0) floatText(scene, { x: hero.x, y: hero.y - 38 }, `+${healed}`, '#9dff8a');
  }

  private drawRope(): void {
    const { grip } = this;
    this.rope.clear();
    this.handle.setVisible(grip !== undefined);
    this.glow.setAlpha(grip ? 0.55 + Math.sin(this.show.scene.time.now / 180) * 0.25 : 0);
    if (!grip) return;
    const sway = Math.sin(this.show.scene.time.now / 420) * 4;
    const hand = { x: grip.x + sway, y: grip.y - 34 };
    this.rope.lineStyle(2, ROPE, 0.95).lineBetween(hand.x, hand.y, grip.x - sway * 2, -40);
    this.handle
      .setPosition(hand.x, hand.y)
      .setDepth(4991)
      .setAngle(sway * 2);
    this.glow.setPosition(hand.x, hand.y);
  }

  destroy(): void {
    for (const { image } of this.thrown) image.destroy();
    this.thrown = [];
    for (const part of [this.marks, this.rope, this.handle, this.glow]) part.destroy();
  }
}
