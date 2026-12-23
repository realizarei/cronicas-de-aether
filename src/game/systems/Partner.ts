import type * as Phaser from 'phaser';
import { nayaReturns } from '@/content/dialogues/chapterFour';
import type { Npc } from '@/content/npcs/types';
import { directionFromVector } from '@/core/movement/direction';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { progressStore } from '@/shared/stores/progressStore';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { Villager } from '../entities/Villager';
import type { Barks } from './Barks';

const NAYA: Npc = { id: 'naya', name: 'Naya', x: 0, y: 0, talks: [] };
const NEAR = 30;
const FAR = 220;
const PACE = 96;
const SIGHT = 150;
const THROW = { everyMs: 1500, flyMs: 260, power: 0.45 };
const PAPER = [0xfffaf0, 0xe2c79a];
const TALK = { first: 5000, every: 17000 };

/** Naya ao lado do herói: anda junto, joga mapas enrolados nos inimigos e conta piada. */
export class Partner {
  readonly villager: Villager;
  private throwIn = 900;
  private talkIn = TALK.first;
  private jokes = 0;
  private cheers = 0;
  private isStill = false;

  static preload(scene: Phaser.Scene): void {
    Villager.preload(scene, NAYA);
  }

  /** Nada, se ela ainda não voltou. */
  static join(scene: Phaser.Scene, hero: Point, barks: Barks): Partner | undefined {
    const { naya } = progressStore.getState();
    return naya === 'found' || naya === 'saved' ? new Partner(scene, hero, barks) : undefined;
  }

  private constructor(
    private readonly scene: Phaser.Scene,
    hero: Point,
    private readonly barks: Barks,
  ) {
    this.villager = new Villager(scene, { ...NAYA, x: hero.x - 26, y: hero.y - 6 });
  }

  /** Em quem o Carvão nunca confiou. Da verdadeira, ele gosta. */
  get suspect(): Villager | undefined {
    return progressStore.getState().naya === 'found' ? this.villager : undefined;
  }

  /** Uma cena vai mexer nela. */
  hold(isStill: boolean): void {
    this.isStill = isStill;
  }

  update(deltaMs: number, hero: Point, foes: readonly Target[]): void {
    if (this.isStill) return;
    this.follow(deltaMs, hero);
    this.throwIn -= deltaMs;
    this.talkIn -= deltaMs;
    const foe = foes
      .filter(({ alive, center }) => alive && this.farFrom(center) < SIGHT)
      .sort((a, b) => this.farFrom(a.center) - this.farFrom(b.center))[0];
    if (foe && this.throwIn <= 0) this.throwAt(foe);
    // Depois do gelo, nenhuma piada. Por enquanto.
    if (this.talkIn > 0 || this.barks.isBusy || !this.suspect) return;
    this.talkIn = TALK.every;
    const lines = foe ? nayaReturns.cheers : nayaReturns.jokes;
    const text = lines[(foe ? this.cheers++ : this.jokes++) % lines.length] ?? '';
    this.barks.play([{ speaker: NAYA.name, text }]);
  }

  private farFrom({ x, y }: Point): number {
    return Math.hypot(x - this.villager.x, y - this.villager.y);
  }

  private follow(deltaMs: number, hero: Point): void {
    const { villager } = this;
    const [dx, dy] = [hero.x - villager.x, hero.y - villager.y];
    const far = Math.hypot(dx, dy);
    if (far > FAR) {
      villager.settleAt({ x: hero.x - 24, y: hero.y - 8 });
      return;
    }
    const direction = directionFromVector(dx, dy) ?? 'down';
    if (far < NEAR) {
      villager.face(direction);
      return;
    }
    // Corre mais quando fica para trás.
    const step = Math.min(far - NEAR + 1, (PACE * (far > 80 ? 1.5 : 1) * deltaMs) / 1000);
    villager.settleAt({ x: villager.x + (dx / far) * step, y: villager.y + (dy / far) * step });
    villager.setDepth(villager.y);
    villager.run(direction);
  }

  private throwAt(foe: Target): void {
    this.throwIn = THROW.everyMs;
    const { x, y } = this.villager;
    this.villager.lookAt(foe.center);
    const scroll = this.scene.add
      .rectangle(x, y - 20, 11, 4, PAPER[0])
      .setStrokeStyle(1, PAPER[1])
      .setDepth(y + 60);
    playSound('roll');
    this.scene.tweens.add({
      targets: scroll,
      x: foe.center.x,
      y: foe.center.y,
      angle: 540,
      duration: THROW.flyMs,
      onComplete: () => {
        scroll.destroy();
        if (!foe.alive) return;
        playSparks(this.scene, foe.center, PAPER, 8, foe.center.y + 30);
        foe.hurt({
          damage: Math.round(heroVitals.stats.power * THROW.power),
          critical: false,
          from: { x, y },
          knockback: 60,
        });
      },
    });
  }
}
