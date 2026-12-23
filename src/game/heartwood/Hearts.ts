import type * as Phaser from 'phaser';
import { LULLABY, VERSES } from '@/content/dialogues/cantiga';
import { MOTHER } from '@/content/heartwood';
import { HEART_SPOTS } from '@/content/maps/heartwood';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { floatText, SQUASH } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { AETHER, addGlow, addPulse } from '../effects/light';
import { Branch } from './Branch';
import { dropLeaves } from './leaves';
import { Sweep } from './Sweep';
import { type Grove, type GroveAct, heartArt } from './stage';

const REACH = 40;
/** Quanto tempo parado até a voz sair. */
const BREATH_MS = 160;
const NOTE_EVERY = 420;
const EMBER = 0xff7a3c;

interface Heart {
  spot: Point;
  trunk: number;
  image: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  sung: number;
  isAsleep: boolean;
}

/** Primeira parte: três corações acesos. Cantar parado perto de cada um, com tudo tentando acertar. */
export class Hearts implements GroveAct {
  private readonly hearts: Heart[];
  private readonly ring: Phaser.GameObjects.Graphics;
  private branches: Branch[] = [];
  private sweeps: Sweep[] = [];
  private time = 0;
  private attackIn = 2200;
  private attacks = 0;
  private still = 0;
  private last: Point;
  private noteIn = 0;
  private isOver = false;

  constructor(
    private readonly grove: Grove,
    private readonly events: { onHeart: (asleep: number) => void; onDone: () => void },
  ) {
    const { scene, hero } = grove;
    this.last = { x: hero.x, y: hero.y };
    this.ring = scene.add.graphics().setDepth(2);
    this.hearts = HEART_SPOTS.map((spot, trunk) => {
      const image = scene.add
        .image(spot.x, spot.y, heartArt('heart'))
        .setOrigin(0.5, 1)
        .setDepth(spot.y);
      scene.tweens.add({
        targets: image,
        scale: { from: 0, to: 1 },
        duration: 700,
        delay: trunk * 160,
        ease: 'Back.easeOut',
      });
      const glow = addGlow(scene, spot.x, spot.y - 24, {
        radius: 48,
        alpha: 0.7,
        depth: spot.y + 1,
        color: EMBER,
      });
      return { spot, trunk, image, glow, sung: 0, isAsleep: false };
    });
  }

  /** Dá para bater nas mãos cravadas. Só que isso acorda ela mais um pouco. */
  targets(): readonly Target[] {
    return this.branches;
  }

  update(deltaMs: number): void {
    if (this.isOver) return;
    this.time += deltaMs;
    const { tree, trunks, hero } = this.grove;
    tree.update(deltaMs);
    trunks.update(deltaMs);
    for (const branch of this.branches) branch.update(deltaMs);
    this.branches = this.branches.filter(({ isGone }) => !isGone);
    for (const sweep of this.sweeps) sweep.update(deltaMs);
    this.sweeps = this.sweeps.filter(({ isGone }) => !isGone);
    const hasMoved = Math.hypot(hero.x - this.last.x, hero.y - this.last.y) > 0.3;
    this.last = { x: hero.x, y: hero.y };
    this.still = hasMoved ? 0 : this.still + deltaMs;
    this.sing(deltaMs);
    if (!this.isOver) this.attack(deltaMs);
  }

  settle(deltaMs: number): void {
    this.grove.tree.update(deltaMs);
  }

  private get asleep(): number {
    return this.hearts.filter(({ isAsleep }) => isAsleep).length;
  }

  private sing(deltaMs: number): void {
    const { hero, scene } = this.grove;
    this.ring.clear();
    this.noteIn -= deltaMs;
    for (const [i, heart] of this.hearts.entries()) {
      const { spot, image, glow } = heart;
      const beat = Math.sin(this.time / (heart.isAsleep ? 900 : 190) + i);
      if (this.time > 1300) image.setScale(1 + beat * 0.05);
      if (heart.isAsleep) continue;
      glow.setAlpha(0.6 + beat * 0.2);
      const at = { x: spot.x, y: spot.y + 12 };
      const isNear =
        !this.grove.isVaulting() &&
        this.grove.heroTrunk() === heart.trunk &&
        Math.hypot(hero.x - at.x, (hero.y - at.y) / SQUASH) < REACH;
      const isSinging = isNear && this.still > BREATH_MS;
      if (isSinging) heart.sung += deltaMs;
      const share = Math.min(1, heart.sung / MOTHER.heartMs);
      this.drawRing(at, share, isNear, isSinging);
      if (isSinging && this.noteIn <= 0) {
        this.noteIn = NOTE_EVERY;
        floatText(scene, { x: hero.x + 10, y: hero.y - 34 }, '♪', '#a6fff0');
        const verse = VERSES[i];
        const words = verse ? LULLABY[verse].split(' ') : [];
        const word = words[Math.floor(share * words.length)];
        if (word) floatText(scene, { x: hero.x, y: hero.y - 48 }, word, '#fff3cf');
      }
      if (share >= 1) this.lull(heart);
    }
  }

  private drawRing({ x, y }: Point, share: number, isNear: boolean, isSinging: boolean): void {
    const color = isSinging ? 0xffffff : AETHER;
    this.ring
      .fillStyle(AETHER, isNear ? 0.2 : 0.08)
      .fillEllipse(x, y, REACH * 2, REACH * 2 * SQUASH)
      .lineStyle(2, color, isNear ? 0.95 : 0.4)
      .strokeEllipse(x, y, REACH * 2, REACH * 2 * SQUASH);
    if (share > 0)
      this.ring
        .fillStyle(AETHER, 0.42)
        .fillEllipse(x, y, REACH * 2 * share, REACH * 2 * SQUASH * share);
  }

  private lull(heart: Heart): void {
    const { scene, tree } = this.grove;
    heart.isAsleep = true;
    heart.image.setTexture(heartArt('heart-asleep'));
    heart.glow.setTint(AETHER).setAlpha(0.35);
    playSound('shimmer');
    for (const radius of [70, 130])
      addPulse(scene, heart.spot.x, heart.spot.y - 20, { radius, depth: 5000 });
    tree.flinch();
    this.sleep(MOTHER.heartSleep);
    if (this.asleep < this.hearts.length) {
      this.events.onHeart(this.asleep);
      return;
    }
    this.isOver = true;
    this.clear();
    this.events.onDone();
  }

  private sleep(amount: number): void {
    const { health } = bossStore.getState();
    bossStore.setState({ health: Math.max(0, Math.min(100, health + amount)) });
  }

  /** Bater nela só espanta o sono. */
  private wake(): void {
    const { scene, tree, hero } = this.grove;
    tree.flinch();
    this.sleep(-MOTHER.hitWakes);
    floatText(scene, { x: hero.x, y: hero.y - 50 }, 'Isso acorda ela!', '#ff9a7a', true);
  }

  private attack(deltaMs: number): void {
    this.attackIn -= deltaMs;
    if (this.attackIn > 0 || this.grove.isVaulting()) return;
    const trunk = this.grove.heroTrunk();
    const pace = this.asleep;
    this.attacks += 1;
    this.attackIn = 2350 - pace * 350;
    if (this.attacks % 3 === 0) {
      this.sweeps.push(new Sweep(this.grove, trunk, Math.random() < 0.5 ? 1 : -1));
      this.attackIn += 500;
      return;
    }
    if (pace > 0 && this.attacks % 5 === 0) {
      dropLeaves(this.grove);
      return;
    }
    this.branches.push(new Branch(this.grove, { trunk, stuckMs: 1100 }, () => this.wake()));
  }

  private clear(): void {
    for (const branch of this.branches) if (!branch.isGone) branch.destroy();
    for (const sweep of this.sweeps) if (!sweep.isGone) sweep.destroy();
    this.branches = [];
    this.sweeps = [];
    this.ring.clear();
  }

  destroy(): void {
    this.clear();
    this.ring.destroy();
    for (const { image, glow } of this.hearts) {
      image.destroy();
      glow.destroy();
    }
  }
}
