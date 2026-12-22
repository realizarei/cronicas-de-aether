import type * as Phaser from 'phaser';
import { KING, KING_FRAME, poseTop, SLIME_POSES } from '@/content/king';
import { THRONE } from '@/content/maps/throne';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import type { Target } from '../combat/target';
import { addGlow, GOLD } from '../effects/light';
import { Slime, type SlimeWorld } from '../entities/Slime';
import { Crown } from './Crown';
import { type Act, type Fight, KING_ART } from './fight';

/** Mais que isso fecha o caminho dos tiros de quem luta de longe. */
const COUNT = 5;
/** Vezes em que a coroa muda de cabeça antes de o Rei acabar. */
const HEADS = 4;

/** Pedaço do Rei. Só quem está de coroa sente os golpes; os outros quicam. */
class Courtier extends Slime {
  crowned = false;

  constructor(
    scene: Fight['scene'],
    home: Point,
    world: SlimeWorld,
    private readonly onRoyalHit: (damage: number) => void,
  ) {
    super(scene, 'gosma-verde', home, world);
    this.health = Number.POSITIVE_INFINITY;
  }

  get headTop(): Point {
    const { x, y, frame } = this.sprite;
    const tall = SLIME_POSES[Number(frame.name)]?.[1] ?? 9;
    return { x, y: y - 3 - poseTop(tall) + KING_FRAME.floor };
  }

  get depth(): number {
    return this.sprite.depth;
  }

  override hurt(hit: Hit): void {
    super.hurt(this.crowned ? hit : { ...hit, damage: 0 });
    if (this.crowned) this.onRoyalHit(hit.damage);
  }

  melt(): void {
    this.health = 0;
    this.die();
  }
}

/** Terceiro ato: o Rei em pedaços, com a coroa pulando de cabeça em cabeça. */
export class Court implements Act {
  private readonly courtiers: Courtier[];
  private readonly crown: Crown;
  private readonly shine: Phaser.GameObjects.Image;
  private king: Courtier | undefined;
  private heads = HEADS;
  private over = false;

  constructor(
    private readonly fight: Fight,
    center: Point,
    resolve: (point: Point) => Point,
    private readonly onEnd: (crownAt: Point) => void,
  ) {
    const { scene, target, shots } = fight;
    this.crown = new Crown(scene, KING_ART.smallCrown, center);
    this.shine = addGlow(scene, center.x, center.y, {
      radius: 34,
      alpha: 0.75,
      depth: 2,
      color: GOLD,
    });
    this.courtiers = Array.from({ length: COUNT }, (_, i) => {
      const angle = ((i + 0.5) / COUNT) * Math.PI * 2;
      const { arena } = THRONE;
      const home = {
        x: arena.x + Math.cos(angle) * arena.rx * 0.62,
        y: arena.y + Math.sin(angle) * arena.ry * 0.62,
      };
      const world = { hero: target, shots, resolve, onDeath: () => {} };
      return new Courtier(scene, home, world, (damage) => this.strikeKing(damage));
    });
    this.passCrown(700);
  }

  targets(): readonly Target[] {
    return this.over ? [] : this.courtiers;
  }

  update(deltaMs: number): void {
    if (this.over) return;
    for (const courtier of this.courtiers) courtier.update(deltaMs, this.courtiers);
    this.settle(deltaMs);
  }

  settle(deltaMs: number): void {
    const { x, y } = this.crown.image;
    this.shine.setPosition(x, y + 6);
    if (this.king) this.crown.rest(this.king.headTop, this.king.depth + 1, deltaMs);
  }

  private strikeKing(damage: number): void {
    if (this.over || !this.king) return;
    const share = KING.burstAt / HEADS;
    if (!this.fight.wound(damage, Math.max(1, (this.heads - 1) * share))) return;
    this.heads -= 1;
    if (this.heads > 0) {
      this.passCrown(620);
      return;
    }
    this.over = true;
    const { x, y } = this.king.center;
    for (const courtier of this.courtiers) courtier.melt();
    this.onEnd({ x, y: y + 9 });
  }

  /** A coroa voa para alguém longe do jogador. */
  private passCrown(ms: number): void {
    const { hero } = this.fight;
    if (this.king) this.king.crowned = false;
    const others = this.courtiers.filter((courtier) => courtier !== this.king);
    const far = others.toSorted(
      (a, b) =>
        Math.hypot(b.center.x - hero.x, b.center.y - hero.y) -
        Math.hypot(a.center.x - hero.x, a.center.y - hero.y),
    );
    const next = far[Math.floor(Math.random() * 3)];
    this.king = undefined;
    if (!next) return;
    this.crown.fly(
      () => next.headTop,
      ms,
      () => {
        this.king = next;
        next.crowned = true;
      },
    );
  }

  destroy(): void {
    this.crown.destroy();
    this.shine.destroy();
  }
}
