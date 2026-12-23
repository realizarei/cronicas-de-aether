import type * as Phaser from 'phaser';
import { details } from '@/content/dialogues/chapterEight';
import { MIMIC } from '@/content/mimic';
import { auroraNpcs, duda } from '@/content/npcs/aurora';
import type { Npc } from '@/content/npcs/types';
import type { Hit } from '@/core/combat/types';
import { directionFromVector } from '@/core/movement/direction';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { Villager } from '../entities/Villager';
import { SMOKE } from './art';

const PEOPLE = [...auroraNpcs, duda];
const KNOWN = Object.keys(details);
const RUN = 74;

interface CrowdWorld {
  scene: Phaser.Scene;
  keep: (point: Point) => Point;
  /** Era ela. */
  onFound: (at: Point) => void;
  /** Era alguém com medo. */
  onWrong: () => void;
}

/** Um morador de Aurora correndo de medo. Ou alguém fingindo muito bem. */
class Runner implements Target {
  readonly radius = 11;
  readonly isDoubtful = true;
  alive = true;
  private readonly body: Villager;
  private readonly badge: Phaser.GameObjects.GameObject[] = [];
  private readonly draw: ((at: Point) => void) | undefined;
  private angle = Math.random() * Math.PI * 2;
  private turnIn = 0;

  constructor(
    private readonly world: CrowdWorld,
    npc: Npc,
    at: Point,
    readonly isFake: boolean,
    private readonly onHurt: (runner: Runner) => void,
  ) {
    this.body = new Villager(world.scene, { ...npc, ...at });
    // Quem é de verdade carrega o seu detalhe.
    if (!isFake) this.draw = this.dress(npc.id);
  }

  get at(): Point {
    return { x: this.body.x, y: this.body.y };
  }

  get center(): Point {
    return { x: this.body.x, y: this.body.y - 13 };
  }

  hurt({ damage }: Hit): void {
    if (this.alive && damage) this.onHurt(this);
  }

  update(deltaMs: number): void {
    this.turnIn -= deltaMs;
    if (this.turnIn <= 0) {
      this.turnIn = 700 + Math.random() * 1300;
      this.angle += (Math.random() - 0.5) * 2.4;
    }
    const step = (RUN * deltaMs) / 1000;
    const wanted = {
      x: this.body.x + Math.cos(this.angle) * step,
      y: this.body.y + Math.sin(this.angle) * step * 0.8,
    };
    const safe = this.world.keep(wanted);
    if (Math.hypot(safe.x - wanted.x, safe.y - wanted.y) > 0.5) this.angle += Math.PI * 0.7;
    this.body.settleAt(safe);
    this.body.run(directionFromVector(Math.cos(this.angle), Math.sin(this.angle)) ?? 'down');
    this.draw?.(safe);
  }

  leave(): void {
    if (!this.alive) return;
    this.alive = false;
    playSparks(this.world.scene, this.center, SMOKE, 16, this.body.y + 10);
    this.body.leave();
    for (const part of this.badge) part.destroy();
  }

  private dress(id: string): ((at: Point) => void) | undefined {
    const { scene } = this.world;
    if (id === 'maelis') {
      const lamp = scene.add.rectangle(0, 0, 7, 9, 0xffe27a).setStrokeStyle(2, 0x5a3a30);
      const glow = addGlow(scene, 0, 0, { radius: 26, alpha: 0.7, depth: 1, color: 0xffd66a });
      this.badge.push(lamp, glow);
      return ({ x, y }) => {
        lamp.setPosition(x + 13, y - 11).setDepth(y + 1);
        glow.setPosition(x + 13, y - 11).setDepth(y + 1);
      };
    }
    if (id === 'bram') {
      const burn = scene.add.rectangle(0, 0, 5, 7, 0xff5a4a).setStrokeStyle(1, 0x8a2030);
      this.badge.push(burn);
      return ({ x, y }) => burn.setPosition(x + 10, y - 14).setDepth(y + 1);
    }
    if (id === 'duda') {
      const crown = scene.add
        .triangle(0, 0, 0, 9, 7, 0, 14, 9, 0xffe27a)
        .setStrokeStyle(1, 0x8c5e34);
      this.badge.push(crown);
      return ({ x, y }) => crown.setPosition(x, y - 36).setDepth(y + 1);
    }
    return undefined;
  }
}

/** A praça cheia. Só uma pessoa ali não está com medo. */
export class Crowd {
  private runners: Runner[] = [];
  private round = -1;
  private healIn = 0;

  constructor(private readonly world: CrowdWorld) {}

  static preload(scene: Phaser.Scene): void {
    for (const npc of PEOPLE) Villager.preload(scene, npc);
  }

  get targets(): readonly Target[] {
    return this.runners.filter(({ alive }) => alive);
  }

  /** Quem ela é agora: o cachorro sabe. */
  get fake(): Point | undefined {
    return this.runners.find(({ isFake, alive }) => isFake && alive)?.at;
  }

  /** Enche a praça de novo. Devolve a pista desta vez. */
  gather(center: Point): string {
    this.clear();
    this.round += 1;
    const id = KNOWN[this.round % KNOWN.length] ?? 'maelis';
    const known = PEOPLE.find((npc) => npc.id === id);
    const others = PEOPLE.filter((npc) => npc.id !== id && !KNOWN.includes(npc.id)).slice(0, 5);
    const cast = known ? [known, known, known, ...others] : others;
    const fakeAt = Math.floor(Math.random() * 3);
    this.runners = cast.map((npc, i) => {
      const angle = (i / cast.length) * Math.PI * 2 + this.round;
      const at = this.world.keep({
        x: center.x + Math.cos(angle) * 170,
        y: center.y + Math.sin(angle) * 104,
      });
      return new Runner(this.world, npc, at, i === fakeAt, (runner) => this.touch(runner));
    });
    return details[id] ?? '';
  }

  update(deltaMs: number): void {
    this.healIn -= deltaMs;
    for (const runner of this.runners) if (runner.alive) runner.update(deltaMs);
  }

  clear(): void {
    for (const runner of this.runners) runner.leave();
    this.runners = [];
  }

  private touch(runner: Runner): void {
    const { scene, onFound, onWrong } = this.world;
    if (runner.isFake) {
      const { at } = runner;
      this.clear();
      onFound(at);
      return;
    }
    // Um golpe largo acerta várias pessoas, mas ela só se cura uma vez.
    if (this.healIn > 0) return;
    this.healIn = MIMIC.crowd.healEveryMs;
    floatText(scene, { x: runner.at.x, y: runner.at.y - 40 }, 'Não!', '#ff8a7a', true);
    playSound('hurt');
    runner.leave();
    onWrong();
  }
}
