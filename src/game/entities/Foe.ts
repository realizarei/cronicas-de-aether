import type * as Phaser from 'phaser';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { progressStore, walksInSilence } from '@/shared/stores/progressStore';
import { flash, floatText, playSparks } from '../combat/combatEffects';
import type { Shots } from '../combat/Shots';
import type { Target } from '../combat/target';
import { HealthBar } from './HealthBar';

/** Números de um inimigo que anda pelo mapa. */
export interface FoeStats {
  name: string;
  health: number;
  damage: number;
  xp: number;
  speed: number;
  sight: number;
}

export interface FoeWorld {
  hero: Target;
  shots: Shots;
  resolve: (point: Point) => Point;
  onDeath: (foe: Foe) => void;
}

export interface FrameRange {
  start: number;
  end: number;
  frameRate: number;
  repeat: number;
}

/** O prêmio de Oca: daqui para longe, o herói não é ouvido. */
const UNHEARD_FROM = 80;
const UNHEARD = 1.5;

const DIE: FrameRange = { start: 8, end: 11, frameRate: 10, repeat: 0 };
/** Altura do pé até a base do quadro. */
const FLOOR = 5;

/** Base dos inimigos com folha de 12 quadros: vida, dano recebido, animação e queda. */
export abstract class Foe implements Target {
  abstract readonly radius: number;
  protected readonly sprite: Phaser.GameObjects.Sprite;
  protected readonly ground: { x: number; y: number };
  protected timer = 0;
  private readonly bar: HealthBar;
  private health: number;
  protected abstract readonly colors: number[];

  constructor(
    protected readonly scene: Phaser.Scene,
    private readonly texture: string,
    readonly enemy: FoeStats,
    protected readonly home: Point,
    protected readonly world: FoeWorld,
    frames: Record<string, FrameRange>,
  ) {
    this.health = enemy.health;
    this.ground = { x: home.x, y: home.y };
    this.sprite = scene.add.sprite(home.x, home.y + FLOOR, texture).setOrigin(0.5, 1);
    this.bar = new HealthBar(scene);
    for (const [name, { start, end, frameRate, repeat }] of Object.entries({
      ...frames,
      die: DIE,
    })) {
      const key = `${texture}-${name}`;
      if (scene.anims.exists(key)) continue;
      const list = scene.anims.generateFrameNumbers(texture, { start, end });
      scene.anims.create({ key, frames: list, frameRate, repeat });
    }
  }
  get center(): Point {
    return { x: this.ground.x, y: this.ground.y - 14 };
  }

  /** Se dá para acertar agora. */
  get alive(): boolean {
    return !this.isDead;
  }

  get isDead(): boolean {
    return this.health <= 0;
  }

  update(deltaMs: number): void {
    if (this.isDead) return;
    this.timer -= deltaMs;
    const { hero } = this.world;
    const dx = hero.center.x - this.ground.x;
    const dy = hero.center.y + 13 - this.ground.y;
    // Quem anda sem som parece estar mais longe do que está, até chegar bem perto.
    const far = Math.hypot(dx, dy);
    const isUnheard = far > UNHEARD_FROM && walksInSilence(progressStore.getState());
    const heard = isUnheard ? far * UNHEARD : far;
    this.think(deltaMs, dx, dy, hero.alive ? heard : Number.POSITIVE_INFINITY);
    this.place();
  }

  hurt({ damage, critical, stun = 0 }: Hit): void {
    if (!this.alive) return;
    this.health -= damage;
    const { x, y } = this.center;
    const color = critical ? '#ffd34d' : '#ffffff';
    if (damage) floatText(this.scene, { x, y: y - 22 }, `${damage}`, color, critical);
    playSparks(this.scene, { x, y }, this.colors, critical ? 14 : 8, this.ground.y + 2);
    flash(this.sprite);
    if (this.isDead) this.die();
    else if (stun) this.stagger(stun * 1000);
  }

  protected abstract think(deltaMs: number, dx: number, dy: number, distance: number): void;
  /** Atordoado: cada um fica exposto do próprio jeito. */
  protected abstract stagger(ms: number): void;

  protected wound(target: Target, from: Point, knockback = 150): void {
    target.hurt({ damage: this.enemy.damage, critical: false, from, knockback });
  }

  protected animate(name: string): void {
    this.sprite.play(`${this.texture}-${name}`, true);
  }

  protected place(): void {
    const x = Math.round(this.ground.x);
    const y = Math.round(this.ground.y);
    this.sprite.setPosition(x, y + FLOOR).setDepth(y);
    this.bar.show(x, y - 46, this.alive ? this.health / this.enemy.health : 0, y + 1);
  }

  /** Chamado ao cair, para limpar o que mais o inimigo tiver na cena. */
  protected fell(): void {}

  private die(): void {
    this.fell();
    this.place();
    this.animate('die');
    this.world.onDeath(this);
    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0,
      delay: 450,
      duration: 400,
      onComplete: () => {
        this.sprite.destroy();
        this.bar.destroy();
      },
    });
  }
}
