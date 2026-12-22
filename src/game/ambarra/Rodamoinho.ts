import type * as Phaser from 'phaser';
import { desertEnemies } from '@/content/desertEnemies';
import type { Shot } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSparks } from '../combat/combatEffects';
import { Foe, type FoeWorld } from '../entities/Foe';
import { ambarraArt, SAND_COLORS } from './art';

const FRAMES = {
  spin: { start: 0, end: 3, frameRate: 10, repeat: -1 },
  swell: { start: 4, end: 5, frameRate: 12, repeat: -1 },
  blow: { start: 6, end: 7, frameRate: 9, repeat: 1 },
};
const SAND: Shot = { look: 'areia', speed: 112, range: 150, radius: 6 };
const RING = 9;
const ORBIT = 92;
const SWELL_MS = 700;
const REST_MS = 2500;

/** Ronda o jogador em círculos, incha e solta um anel de areia. */
export class Rodamoinho extends Foe {
  readonly radius = 15;
  protected readonly colors = SAND_COLORS;
  private swelling = false;
  private readonly side = Math.random() < 0.5 ? -1 : 1;

  constructor(scene: Phaser.Scene, home: Point, world: FoeWorld) {
    super(scene, ambarraArt('rodamoinho'), desertEnemies.rodamoinho, home, world, FRAMES);
    this.timer = 900 + Math.random() * 900;
    this.animate('spin');
    this.place();
  }

  protected think(deltaMs: number, dx: number, dy: number, distance: number): void {
    if (this.swelling) {
      if (this.timer <= 0) this.blow();
      return;
    }
    if (distance > this.enemy.sight) return;
    // Meio para o lado, meio ajustando a distância.
    const near = (distance - ORBIT) / ORBIT;
    const [ux, uy] = [dx / Math.max(1, distance), dy / Math.max(1, distance)];
    const step = (this.enemy.speed * deltaMs) / 1000;
    const next = {
      x: this.ground.x + (ux * near - uy * this.side) * step,
      y: this.ground.y + (uy * near + ux * this.side) * step,
    };
    Object.assign(this.ground, this.world.resolve(next));
    this.sprite.setFlipX(dx < 0);
    if (this.timer > 0) return;
    this.swelling = true;
    this.timer = SWELL_MS;
    this.animate('swell');
  }

  protected stagger(ms: number): void {
    this.swelling = false;
    this.timer = ms + 700;
    this.animate('spin');
  }

  private blow(): void {
    this.swelling = false;
    this.timer = REST_MS;
    this.animate('blow');
    this.sprite.chain(`${ambarraArt('rodamoinho')}-spin`);
    playSparks(this.scene, this.center, SAND_COLORS, 16, this.ground.y + 2);
    const { hero, shots } = this.world;
    const turn = Math.random() * Math.PI;
    for (let i = 0; i < RING; i++)
      shots.fire(
        SAND,
        this.center,
        turn + (i / RING) * Math.PI * 2,
        () => [hero],
        (target, from) => this.wound(target, from, 120),
      );
  }
}
