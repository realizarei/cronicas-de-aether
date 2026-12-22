import { MOTHER } from '@/content/heartwood';
import { THIRST_SPOTS } from '@/content/maps/heartwood';
import type { Hit } from '@/core/combat/types';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import type { Target } from '../combat/target';
import { Branch, type BranchPlan } from './Branch';
import { dropLeaves } from './leaves';
import type { Grove, GroveAct } from './stage';
import { Thirst } from './Thirst';

const QUAKE_WARN_MS = 1900;
const SUNK_MS = 4600;
const STUN_MS = 4600;

type State = 'rest' | 'hands' | 'leaves' | 'quake' | 'stunned' | 'over';

/** A fúria: mãos que cravam, folhas em brasa, troncos que afundam e, depois, as flores da sede. */
export class Wrath implements GroveAct {
  private branches: Branch[] = [];
  private flowers: Thirst[] = [];
  private state: State = 'rest';
  private timer = 1200;
  private turn = 0;
  private left = 0;
  private doomed = 1;
  /** Já brotaram flores: daqui em diante as mãos vêm em dupla. */
  private thirsty = false;
  /** Quantas sequências faltam para as flores brotarem de novo. */
  private bloomIn = 0;

  constructor(
    private readonly grove: Grove,
    private readonly events: { onThirst: () => void; onPain: () => void },
  ) {}

  targets(): readonly Target[] {
    return [...this.branches, ...this.flowers];
  }

  update(deltaMs: number): void {
    if (this.state === 'over') return;
    this.timer -= deltaMs;
    this.grove.tree.update(deltaMs);
    this.grove.trunks.update(deltaMs);
    for (const branch of this.branches) branch.update(deltaMs);
    this.branches = this.branches.filter(({ isGone }) => !isGone);
    this.drink(deltaMs);
    this.act();
  }

  settle(deltaMs: number): void {
    this.grove.tree.update(deltaMs);
  }

  private act(): void {
    switch (this.state) {
      case 'rest':
        if (this.timer <= 0) this.choose();
        break;
      case 'hands':
        this.sendHands();
        break;
      case 'leaves':
        if (this.timer > 0) break;
        dropLeaves(this.grove);
        this.left -= 1;
        this.timer = 900;
        if (this.left <= 0) this.rest(1500);
        break;
      case 'quake':
        if (this.timer <= 0) this.quake();
        break;
      case 'stunned':
        if (this.timer > 0) break;
        this.grove.tree.feel('rage');
        this.rest(500);
        break;
      case 'over':
        break;
    }
  }

  private rest(ms: number): void {
    this.state = 'rest';
    this.timer = ms;
  }

  private choose(): void {
    if (this.thirsty && this.flowers.length === 0) {
      this.bloomIn -= 1;
      if (this.bloomIn <= 0) this.bloom();
    }
    const step = this.turn++ % 3;
    if (step === 0) {
      this.state = 'hands';
      this.left = this.thirsty ? 4 : 3;
      this.timer = 0;
    } else if (step === 1) {
      this.state = 'leaves';
      this.left = this.thirsty ? 4 : 3;
      this.timer = 200;
    } else {
      this.state = 'quake';
      this.timer = QUAKE_WARN_MS;
      this.doomed = this.grove.heroTrunk();
      this.grove.trunks.warn(this.doomed, QUAKE_WARN_MS);
      this.grove.tree.flinch();
    }
  }

  /** Uma mão por vez; com sede, elas vêm em par. */
  private sendHands(): void {
    const last = this.branches.at(-1);
    if (last && !last.hasLanded) return;
    if (this.timer > 0 || this.grove.isVaulting()) return;
    if (this.left <= 0) {
      if (this.branches.length === 0) this.rest(700);
      return;
    }
    this.left -= 1;
    this.timer = 1300;
    const trunk = this.grove.heroTrunk();
    const final = this.left === 0;
    this.add({ trunk, stuckMs: final ? 2300 : 1500 });
    if (!this.thirsty) return;
    const side = Math.random() < 0.5 ? -1 : 1;
    this.add({ trunk, offset: { x: side * 56, y: (Math.random() - 0.5) * 40 }, stuckMs: 1500 });
  }

  private add(plan: BranchPlan): void {
    this.branches.push(new Branch(this.grove, plan, (hit) => this.wound(hit)));
  }

  /** O tronco inteiro afunda. Quem não pulou apanha e é jogado para o vizinho. */
  private quake(): void {
    const { scene, target, trunks, heroTrunk, isVaulting, throwTo, hero } = this.grove;
    playSound('stomp');
    scene.cameras.main.shake(480, 0.012);
    trunks.sink(this.doomed, SUNK_MS);
    if (heroTrunk() === this.doomed && !isVaulting()) {
      target.hurt({
        damage: MOTHER.damage.quake,
        critical: false,
        from: { x: hero.x, y: hero.y - 30 },
        knockback: 0,
      });
      if (target.alive) throwTo(this.doomed === 1 ? (hero.x < 380 ? 0 : 2) : 1);
    }
    this.rest(1100);
  }

  /** As flores vivas devolvem vida, sem passar do ponto em que brotaram. */
  private drink(deltaMs: number): void {
    if (this.flowers.length === 0) return;
    for (const flower of this.flowers) flower.update(deltaMs);
    const alive = this.flowers.filter((flower) => flower.alive);
    const { health, maxHealth } = bossStore.getState();
    const healed = health + (alive.length * MOTHER.thirst.heal * deltaMs) / 1000;
    const cap = maxHealth * MOTHER.thirstAt;
    if (alive.length && health < cap) bossStore.setState({ health: Math.min(cap, healed) });
    this.flowers = alive;
    if (alive.length === 0) this.stun();
  }

  private bloom(): void {
    this.bloomIn = 4;
    this.flowers = THIRST_SPOTS.map((spot) => new Thirst(this.grove, spot));
  }

  /** Sem as flores ela perde as forças, e duas mãos caem moles ao lado do jogador. */
  private stun(): void {
    this.clearBranches();
    this.grove.shots.clear();
    this.state = 'stunned';
    this.timer = STUN_MS;
    this.grove.tree.feel('sad');
    this.grove.tree.flinch();
    const trunk = this.grove.heroTrunk();
    for (const side of [-1, 1])
      this.add({
        trunk,
        offset: { x: side * 38, y: -4 },
        aimMs: 260,
        stuckMs: STUN_MS - 700,
        limp: true,
      });
  }

  private wound({ damage }: Hit): void {
    if (this.state === 'over') return;
    this.grove.tree.flinch();
    const { maxHealth } = bossStore.getState();
    const done = this.grove.wound(damage, Math.round(maxHealth * MOTHER.songAt));
    if (!this.thirsty && bossStore.getState().health < maxHealth * MOTHER.thirstAt) {
      this.thirsty = true;
      this.bloom();
      this.events.onThirst();
    }
    if (!done) return;
    this.state = 'over';
    this.events.onPain();
  }

  private clearBranches(): void {
    for (const branch of this.branches) if (!branch.isGone) branch.destroy();
    this.branches = [];
  }

  destroy(): void {
    this.clearBranches();
    for (const flower of this.flowers) flower.destroy();
    this.flowers = [];
  }
}
