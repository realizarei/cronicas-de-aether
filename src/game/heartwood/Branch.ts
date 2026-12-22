import type * as Phaser from 'phaser';
import { MOTHER } from '@/content/heartwood';
import type { Hit } from '@/core/combat/types';
import { keepInside, type Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks, SQUASH } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { BARK, EMBERS, type Grove, heartArt, onFloor } from './stage';

const REACH = 27;
const HOVER = 176;
const LOCK_MS = 320;
const FALL_MS = 130;
const RISE_MS = 340;

type State = 'aim' | 'fall' | 'stuck' | 'rise' | 'gone';

export interface BranchPlan {
  trunk: number;
  /** Deslocamento em relação ao jogador, para golpes em dupla. */
  offset?: Point;
  aimMs?: number;
  stuckMs?: number;
  /** Cai mole, sem machucar, e sente mais os golpes. */
  limp?: boolean;
}

/** Galho-mão que desce do alto, segue o jogador, trava e crava no tronco. */
export class Branch implements Target {
  readonly radius = 21;
  private readonly image: Phaser.GameObjects.Image;
  private readonly mark: Phaser.GameObjects.Graphics;
  private readonly spot: { x: number; y: number };
  private readonly offset: Point;
  private readonly stuckMs: number;
  private state: State = 'aim';
  private timer: number;
  private lift = HOVER * 1.8;

  constructor(
    private readonly grove: Grove,
    private readonly plan: BranchPlan,
    private readonly onHurt: ((hit: Hit) => void) | undefined,
  ) {
    const { scene } = grove;
    this.offset = plan.offset ?? { x: 0, y: 0 };
    this.stuckMs = plan.stuckMs ?? 1500;
    this.timer = plan.aimMs ?? 900;
    this.spot = { ...this.wanted() };
    this.mark = scene.add.graphics().setDepth(2);
    this.image = scene.add.image(0, 0, heartArt('branch')).setOrigin(0.5, 1);
    if (plan.offset && plan.offset.x > 0) this.image.setFlipX(true);
    this.place();
  }

  get center(): Point {
    return { x: this.spot.x, y: this.spot.y - 36 };
  }

  get alive(): boolean {
    return this.state === 'stuck' && this.onHurt !== undefined;
  }

  get isGone(): boolean {
    return this.state === 'gone';
  }

  /** Já cravou, então dá para mandar o próximo. */
  get hasLanded(): boolean {
    return !['aim', 'fall'].includes(this.state);
  }

  update(deltaMs: number): void {
    this.timer -= deltaMs;
    switch (this.state) {
      case 'aim':
        if (this.timer > LOCK_MS) this.follow(deltaMs);
        this.lift += (HOVER - this.lift) * Math.min(1, deltaMs / 150);
        if (this.timer <= 0) this.enter('fall', FALL_MS);
        break;
      case 'fall':
        this.lift = HOVER * Math.max(0, this.timer / FALL_MS);
        if (this.timer <= 0) this.strike();
        break;
      case 'stuck':
        if (this.timer <= 0) this.enter('rise', RISE_MS);
        break;
      case 'rise':
        this.lift = 340 * (1 - Math.max(0, this.timer) / RISE_MS) ** 2;
        if (this.timer <= 0) this.destroy();
        break;
      case 'gone':
        return;
    }
    if (this.state !== 'aim') this.mark.clear();
    if (!this.isGone) this.place();
  }

  hurt(hit: Hit): void {
    if (!this.alive) return;
    const damage = Math.round(hit.damage * (this.plan.limp ? 1.4 : 1));
    const { x, y } = this.center;
    const { scene } = this.grove;
    const at = { x: x + (Math.random() - 0.5) * 20, y: y - 20 };
    floatText(scene, at, `${damage}`, hit.critical ? '#ffd34d' : '#ffffff', hit.critical);
    playSparks(scene, { x, y }, [...BARK, ...EMBERS], hit.critical ? 15 : 9, this.spot.y + 3);
    flash(this.image, 0xffffff, 60);
    this.onHurt?.({ ...hit, damage });
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.timer = ms;
  }

  private wanted(): Point {
    const { hero } = this.grove;
    return keepInside(
      { x: hero.x + this.offset.x, y: hero.y + this.offset.y },
      onFloor(this.plan.trunk),
    );
  }

  private follow(deltaMs: number): void {
    if (this.grove.isVaulting()) return;
    const want = this.wanted();
    const share = Math.min(1, deltaMs / 95);
    this.spot.x += (want.x - this.spot.x) * share;
    this.spot.y += (want.y - this.spot.y) * share;
  }

  private strike(): void {
    this.lift = 0;
    this.enter('stuck', this.stuckMs);
    const { scene, hero, target } = this.grove;
    const { x, y } = this.spot;
    playSound('stomp');
    scene.cameras.main.shake(200, 0.007);
    playSparks(scene, { x, y }, BARK, 20, y + 20);
    if (this.plan.limp) return;
    if (Math.hypot(hero.x - x, (hero.y - y) / SQUASH) < REACH)
      target.hurt({
        damage: MOTHER.damage.hand,
        critical: false,
        from: { x, y: y - 12 },
        knockback: 210,
      });
  }

  private place(): void {
    const { x, y } = this.spot;
    this.image
      .setPosition(Math.round(x), Math.round(y + 12 - this.lift))
      .setDepth(y + 1)
      .setAngle(this.plan.limp ? 5 : 0);
    if (this.state !== 'aim' || this.plan.limp) return;
    const locked = this.timer <= LOCK_MS;
    this.mark
      .clear()
      .fillStyle(0x1a1033, locked ? 0.62 : 0.36)
      .fillEllipse(x, y, REACH * 2, REACH * 2 * SQUASH);
    if (locked)
      this.mark.lineStyle(2, 0xffb84d, 1).strokeEllipse(x, y, REACH * 2, REACH * 2 * SQUASH);
  }

  destroy(): void {
    this.state = 'gone';
    this.image.destroy();
    this.mark.destroy();
  }
}
