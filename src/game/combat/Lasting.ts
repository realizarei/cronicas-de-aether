import type * as Phaser from 'phaser';
import { sureTargets } from '@/core/combat/autoAim';
import type { LastingEffect } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { addGlow, addPulse } from '../effects/light';
import type { Hero } from '../entities/Hero';
import { castEffect, type StrikeOptions } from './castSkill';
import {
  createShotSprite,
  floatText,
  playBurst,
  playSlash,
  playSparks,
  SQUASH,
} from './combatEffects';
import type { Shots } from './Shots';
import type { Target } from './target';

const TURN_MS = 1500;
const HUNT_RANGE = 230;
const CHAIN_GAP_MS = 105;
const BODY = 14;

export interface LastingWorld {
  scene: Phaser.Scene;
  hero: Hero;
  shots: Shots;
  targets: () => readonly Target[];
  aim: () => Point;
  strike: (target: Target, from: Point, options: StrikeOptions) => void;
  heal: (share: number) => void;
  /** Deixa o jogador intocável por um instante. */
  protect: (ms: number) => void;
}

interface Running {
  effect: LastingEffect;
  left: number;
  next: number;
  /** Onde a zona ficou. */
  at: Point;
  blocks: number;
  sprites: Phaser.GameObjects.Sprite[];
  /** A luz de cada coisa que gira, para não sumirem no escuro. */
  lamps: Phaser.GameObjects.Image[];
  glow: Phaser.GameObjects.Image | undefined;
  /** Quem já apanhou desta volta, e quando pode apanhar de novo. */
  rested: Map<Target, number>;
}

/** Os efeitos que ficam: lâminas em volta, caçadores, zonas, escudos e força. */
export class Lasting {
  private running: Running[] = [];
  private readonly ring: Phaser.GameObjects.Graphics;
  private time = 0;

  constructor(private readonly world: LastingWorld) {
    this.ring = world.scene.add.graphics();
  }

  start(effect: LastingEffect): void {
    const { scene, hero, aim } = this.world;
    if (effect.kind === 'chain') {
      this.chain(effect);
      return;
    }
    const at =
      effect.kind === 'zone' && effect.at === 'cursor'
        ? this.reach(aim())
        : { x: hero.x, y: hero.y };
    const color = 'color' in effect ? effect.color : undefined;
    this.running.push({
      effect,
      left: effect.seconds * 1000,
      next: 0,
      at,
      blocks: effect.kind === 'ward' ? effect.blocks : 0,
      sprites:
        effect.kind === 'orbit'
          ? Array.from({ length: effect.count }, () => createShotSprite(scene, effect.look, at, 0))
          : [],
      lamps:
        effect.kind === 'orbit'
          ? Array.from({ length: effect.count }, () =>
              addGlow(scene, at.x, at.y, { radius: 20, alpha: 0.55, depth: at.y, color: 0xa6f4ee }),
            )
          : [],
      glow:
        color === undefined
          ? undefined
          : addGlow(scene, at.x, at.y, { radius: 42, alpha: 0.5, depth: at.y, color }),
      rested: new Map(),
    });
    addPulse(scene, at.x, at.y - BODY, { radius: 80, depth: at.y + 50, color: color ?? 0xa6f4ee });
  }

  /** Desfaz as zonas no chão, que continuariam batendo sozinhas. */
  dropZones(): void {
    this.running = this.running.filter((item) => {
      if (item.effect.kind !== 'zone') return true;
      this.finish(item);
      return false;
    });
    this.ring.clear();
  }

  get isActive(): boolean {
    return this.running.length > 0;
  }

  get factor(): number {
    return this.sum('factor');
  }

  get haste(): number {
    return this.sum('haste');
  }

  get lifesteal(): number {
    return this.running.reduce(
      (total, { effect }) => total + (effect.kind === 'power' ? (effect.lifesteal ?? 0) : 0),
      0,
    );
  }

  private sum(what: 'factor' | 'haste'): number {
    return this.running.reduce(
      (total, { effect }) => total * (effect.kind === 'power' ? effect[what] : 1),
      1,
    );
  }

  /** Segura um golpe. Falso se não há escudo. */
  block(from: Point): boolean {
    const ward = this.running.find(({ effect, blocks }) => effect.kind === 'ward' && blocks > 0);
    if (!ward || ward.effect.kind !== 'ward') return false;
    const { scene, hero, targets, strike, protect } = this.world;
    const { color, revenge } = ward.effect;
    ward.blocks -= 1;
    if (ward.blocks <= 0) ward.left = 0;
    protect(420);
    playSound('critical');
    playSparks(scene, { x: hero.x, y: hero.y - BODY }, [0xffffff, color], 20, hero.y + 30);
    floatText(scene, { x: hero.x, y: hero.y - 46 }, 'Segurou!', '#ffe9a0', true);
    scene.cameras.main.shake(110, 0.005);
    if (!revenge) return true;
    playBurst(scene, revenge.look, { x: hero.x, y: hero.y });
    // Só no quadro seguinte: quem bateu ainda está no meio do próprio golpe, e não pode sumir ali.
    const near = sureTargets(targets()).filter((target) => this.isNear(target, hero, 74));
    scene.time.delayedCall(0, () => {
      for (const target of near)
        if (target.alive)
          strike(target, { x: hero.x, y: hero.y }, { damage: revenge.damage, knockback: 150 });
    });
    // Quem bateu de longe também leva.
    playSparks(scene, from, [color, 0xffffff], 10, from.y + 10);
    return true;
  }

  update(deltaMs: number): void {
    this.time += deltaMs;
    this.ring.clear();
    for (const item of this.running) {
      item.left -= deltaMs;
      item.next -= deltaMs;
      this.run(item, deltaMs);
    }
    this.running = this.running.filter((item) => {
      if (item.left > 0) return true;
      this.finish(item);
      return false;
    });
  }

  private run(item: Running, deltaMs: number): void {
    const { effect } = item;
    const { hero } = this.world;
    // No fim, pisca: dá para saber que está acabando.
    const isFading = item.left < 1500 && Math.floor(item.left / 130) % 2 === 1;
    item.glow
      ?.setPosition(hero.x, hero.y - BODY)
      .setDepth(hero.y - 1)
      .setAlpha(isFading ? 0.15 : 0.42 + Math.sin(this.time / 130) * 0.12);
    if (effect.kind === 'orbit') this.orbit(item, effect, isFading, deltaMs);
    else if (effect.kind === 'hunt') this.hunt(item, effect);
    else if (effect.kind === 'zone') this.zone(item, effect);
    else if (effect.kind === 'ward') this.drawWard(item, effect.color, isFading);
  }

  private orbit(
    item: Running,
    { count, radius, damage, every }: Extract<LastingEffect, { kind: 'orbit' }>,
    isFading: boolean,
    deltaMs: number,
  ): void {
    const { hero, targets, strike } = this.world;
    for (const [target, wait] of item.rested) item.rested.set(target, wait - deltaMs);
    item.sprites.forEach((sprite, i) => {
      const angle = (this.time / TURN_MS + i / count) * Math.PI * 2;
      const x = hero.x + Math.cos(angle) * radius;
      const y = hero.y + Math.sin(angle) * radius * SQUASH;
      sprite
        .setPosition(Math.round(x), Math.round(y - BODY))
        .setDepth(y)
        .setRotation(angle + Math.PI / 2)
        .setAlpha(isFading ? 0.35 : 1);
      item.lamps[i]
        ?.setPosition(x, y - BODY)
        .setDepth(y - 1)
        .setAlpha(isFading ? 0.15 : 0.55);
      for (const target of sureTargets(targets())) {
        if (!target.alive || (item.rested.get(target) ?? 0) > 0) continue;
        if (!this.isNear(target, { x, y }, 13)) continue;
        item.rested.set(target, every * 1000);
        strike(target, { x: hero.x, y: hero.y }, { damage, knockback: 45 });
      }
    });
  }

  private hunt(
    item: Running,
    { shot, every, damage }: Extract<LastingEffect, { kind: 'hunt' }>,
  ): void {
    if (item.next > 0) return;
    const { hero, shots, targets, strike } = this.world;
    const from = { x: hero.x, y: hero.y - 26 };
    const prey = this.nearest(from, HUNT_RANGE);
    if (!prey) return;
    item.next = every * 1000;
    const angle = Math.atan2(prey.center.y - from.y, prey.center.x - from.x);
    playSound('shoot');
    shots.fire(shot, from, angle + (Math.random() - 0.5) * 0.7, targets, (target, at) =>
      strike(target, at, { damage, knockback: 40 }),
    );
  }

  private zone(item: Running, effect: Extract<LastingEffect, { kind: 'zone' }>): void {
    const { scene, hero, shots, targets, strike, heal } = this.world;
    const { look, damage, every, stun, pull, heal: share } = effect;
    const { at } = item;
    this.ring
      .setDepth(1)
      .lineStyle(2, 0xfff3cf, 0.28 + Math.sin(this.time / 160) * 0.12)
      .strokeEllipse(at.x, at.y, 160, 160 * SQUASH);
    if (item.next > 0) return;
    item.next = every * 1000;
    castEffect(
      { kind: 'burst', look, at: 'cursor', damage, knockback: pull ? 40 : 20, stun, pull },
      {
        scene,
        shots,
        feet: () => at,
        hand: at,
        aim: at,
        angle: 0,
        targets,
        strike,
        heal,
      },
    );
    if (share && Math.hypot(hero.x - at.x, (hero.y - at.y) / SQUASH) < 84) heal(share);
  }

  /** Uma casca em volta do jogador, com um gomo para cada golpe que ainda segura. */
  private drawWard(item: Running, color: number, isFading: boolean): void {
    const { hero } = this.world;
    const [x, y] = [hero.x, hero.y - 17];
    this.ring.setDepth(hero.y + 2);
    const spin = this.time / 900;
    for (let i = 0; i < item.blocks; i++) {
      const from = spin + (i / item.blocks) * Math.PI * 2;
      this.ring
        .lineStyle(3, color, isFading ? 0.3 : 0.9)
        .beginPath()
        .arc(x, y, 23, from, from + (Math.PI * 2) / item.blocks - 0.3)
        .strokePath();
    }
  }

  /** Aparece atrás de um, bate, e já está no próximo. */
  private chain({ hits, range, damage, look }: Extract<LastingEffect, { kind: 'chain' }>): void {
    const { scene, hero, targets, strike, protect } = this.world;
    const home = { x: hero.x, y: hero.y };
    protect(hits * CHAIN_GAP_MS + 500);
    let last: Target | undefined;
    for (let i = 0; i < hits; i++)
      scene.time.delayedCall(i * CHAIN_GAP_MS, () => {
        const near = sureTargets(targets()).filter(
          (target) => target.alive && this.isNear(target, home, range),
        );
        // Troca de alvo sempre que houver outro.
        const prey = near.find((target) => target !== last) ?? near[0];
        if (!prey) return;
        last = prey;
        const side = i % 2 ? 1 : -1;
        const { x, y } = prey.center;
        playSparks(scene, { x: hero.x, y: hero.y - BODY }, [0x35304c, 0x9d97b8], 9, hero.y + 1);
        hero.setPosition(x + side * (prey.radius + 14), y + prey.radius);
        hero.face(side > 0 ? 'left' : 'right');
        playSound('slash');
        playSlash(scene, look, prey.center, side > 0 ? Math.PI : 0, hero.y + 2, true, 1.2);
        strike(prey, { x: hero.x, y: hero.y - BODY }, { damage, knockback: 20 });
      });
    scene.time.delayedCall(hits * CHAIN_GAP_MS + 60, () => {
      playSparks(scene, { x: hero.x, y: hero.y - BODY }, [0x35304c, 0x9d97b8], 14, hero.y + 1);
      hero.setPosition(home.x, home.y);
    });
  }

  private nearest(from: Point, range: number): Target | undefined {
    const far = ({ center }: Target) => Math.hypot(center.x - from.x, center.y - from.y);
    return sureTargets(this.world.targets())
      .filter((target) => target.alive && far(target) < range)
      .toSorted((a, b) => far(a) - far(b))[0];
  }

  private isNear({ center, radius }: Target, { x, y }: Point, reach: number): boolean {
    return Math.hypot(center.x - x, (center.y + radius - y) / SQUASH) < reach + radius;
  }

  private reach(aim: Point): Point {
    const { x, y } = this.world.hero;
    const far = Math.max(1, Math.hypot(aim.x - x, aim.y - y));
    const share = Math.min(1, 170 / far);
    return { x: x + (aim.x - x) * share, y: y + (aim.y - y) * share };
  }

  private finish({ sprites, lamps, glow }: Running): void {
    const { scene } = this.world;
    for (const sprite of sprites) {
      playSparks(scene, sprite, [0xffffff, 0xa6f4ee], 5, sprite.depth + 1);
      sprite.destroy();
    }
    for (const lamp of lamps) lamp.destroy();
    glow?.destroy();
  }
}
