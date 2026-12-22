import type * as Phaser from 'phaser';
import { LULLABY, VERSES } from '@/content/dialogues/cantiga';
import { MOTHER } from '@/content/heartwood';
import { CHOIR, HEARTWOOD } from '@/content/maps/heartwood';
import type { Point } from '@/core/movement/ellipse';
import { bossStore } from '@/shared/stores/bossStore';
import { floatText, SQUASH } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { Branch } from './Branch';
import { dropLeaves } from './leaves';
import { type Grove, type GroveAct, spotOn } from './stage';
import type { TreeMood } from './Tree';

const LIGHT = 0xffe9a0;
const REACH = 33;
const WORDS_HALF = 112;
const NOTE_EVERY = 520;
const NOTE_COLORS = ['#ff96a6', '#ffd95e', '#7eeccd', '#c79af6'];
/** Como ela fica depois de cada verso. */
const MOODS: readonly TreeMood[] = ['sad', 'awake', 'drowsy'];
/** Por qual tronco a luz passa em cada verso. */
const ROUTE = [1, 0, 2];
const SHARE = 100 / (VERSES.length + 1);

/** O povo canta e uma roda de luz passeia pelos troncos: é preciso ficar dentro dela para o verso andar. */
export class Lullaby implements GroveAct {
  private readonly ring: Phaser.GameObjects.Graphics;
  private readonly glow: Phaser.GameObjects.Image;
  private readonly words: Phaser.GameObjects.Text;
  private branches: Branch[] = [];
  private verse = 0;
  private sung = 0;
  private time = 0;
  private noteIn = 0;
  private attackIn = 2600;
  private attacks = 0;
  private over = false;

  constructor(
    private readonly grove: Grove,
    private readonly onLastVerse: () => void,
  ) {
    const { scene } = grove;
    this.ring = scene.add.graphics().setDepth(2);
    const { x, y } = this.light;
    this.glow = addGlow(scene, x, y, { radius: 62, alpha: 0.7, depth: 3, color: LIGHT });
    this.words = scene.add
      .text(0, 0, '', {
        fontFamily: '"Jersey 10"',
        fontSize: '19px',
        color: '#fff3cf',
        stroke: '#1a1033',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 1)
      .setDepth(6000);
    this.showWords();
  }

  /** Bater não adianta mais. */
  targets(): readonly Target[] {
    return [];
  }

  private get light(): Point {
    const trunk = ROUTE[this.verse] ?? 1;
    const t = this.time / (1500 - this.verse * 180);
    return spotOn(trunk, Math.sin(t) * 0.52, Math.sin(t * 1.7 + 0.6) * 0.42);
  }

  update(deltaMs: number): void {
    if (this.over) return;
    this.time += deltaMs;
    this.grove.tree.update(deltaMs);
    this.grove.trunks.update(deltaMs);
    for (const branch of this.branches) branch.update(deltaMs);
    this.branches = this.branches.filter(({ isGone }) => !isGone);
    this.sing(deltaMs);
    if (!this.over) this.attack(deltaMs);
  }

  settle(deltaMs: number): void {
    this.grove.tree.update(deltaMs);
  }

  private sing(deltaMs: number): void {
    const { hero, scene } = this.grove;
    const { x, y } = this.light;
    const inside =
      !this.grove.isVaulting() && Math.hypot(hero.x - x, (hero.y - y) / SQUASH) < REACH;
    if (inside) this.sung += deltaMs;
    const share = Math.min(1, this.sung / MOTHER.verseMs);
    bossStore.setState({ health: (this.verse + share) * SHARE });
    this.glow.setPosition(x, y - 6).setAlpha(inside ? 0.95 : 0.55);
    this.ring
      .clear()
      .fillStyle(LIGHT, inside ? 0.3 : 0.14)
      .fillEllipse(x, y, REACH * 2, REACH * 2 * SQUASH)
      .lineStyle(2, inside ? 0xffffff : LIGHT, 1)
      .strokeEllipse(x, y, REACH * 2, REACH * 2 * SQUASH);
    // Nos troncos da ponta, o verso não pode passar da beirada do mapa.
    const left = Math.max(WORDS_HALF, Math.min(HEARTWOOD.width - WORDS_HALF, x));
    this.words.setPosition(Math.round(left), Math.round(y - 58)).setAlpha(inside ? 1 : 0.6);

    this.noteIn -= deltaMs;
    if (this.noteIn <= 0) {
      this.noteIn = NOTE_EVERY;
      const singer = CHOIR[Math.floor(this.time / NOTE_EVERY) % CHOIR.length];
      const color = NOTE_COLORS[Math.floor(this.time / NOTE_EVERY) % NOTE_COLORS.length] ?? '#fff';
      if (singer) floatText(scene, { x: singer.x, y: singer.y - 32 }, '♪', color);
      if (inside) floatText(scene, { x: hero.x + 10, y: hero.y - 32 }, '♪', color);
    }
    if (share >= 1) this.finishVerse();
  }

  private finishVerse(): void {
    const { tree, scene } = this.grove;
    const { x, y } = this.light;
    for (const radius of [80, 150])
      addPulse(scene, x, y - 10, { radius, depth: 5000, color: LIGHT });
    tree.feel(MOODS[this.verse] ?? 'drowsy');
    this.verse += 1;
    this.sung = 0;
    if (this.verse < VERSES.length) {
      this.showWords();
      return;
    }
    this.over = true;
    this.clear();
    this.onLastVerse();
  }

  private showWords(): void {
    const id = VERSES[this.verse];
    this.words.setText(id ? LULLABY[id] : '');
  }

  /** Ela ainda se debate, cada vez com mais sono. */
  private attack(deltaMs: number): void {
    this.attackIn -= deltaMs;
    if (this.attackIn > 0 || this.grove.isVaulting()) return;
    this.attacks += 1;
    if (this.verse > 0 && this.attacks % 3 === 0) {
      dropLeaves(this.grove);
      this.attackIn = 1900;
      return;
    }
    const trunk = this.grove.heroTrunk();
    const calm = { aimMs: 1050, stuckMs: 500 };
    this.branches.push(new Branch(this.grove, { trunk, ...calm }, undefined));
    this.attackIn = 2100;
  }

  private clear(): void {
    for (const branch of this.branches) if (!branch.isGone) branch.destroy();
    this.branches = [];
    this.ring.clear();
    this.glow.setVisible(false);
    this.words.setVisible(false);
  }

  destroy(): void {
    this.clear();
    this.ring.destroy();
    this.glow.destroy();
    this.words.destroy();
  }
}
