import * as Phaser from 'phaser';
import type { Npc } from '@/content/npcs/types';
import { type Direction, directionFromVector } from '@/core/movement/direction';
import type { Point } from '@/core/movement/ellipse';
import { bodyAnimation, createBodyAnimations, loadBodySheet } from './characterBody';

const bodyOf = (npc: Npc) => `npc-${npc.id}`;

/** Morador que fica no lugar e se vira para quem fala com ele. */
export class Villager extends Phaser.GameObjects.Sprite {
  private talksHeard = 0;
  private readonly shadow: Phaser.GameObjects.Ellipse;

  static preload(scene: Phaser.Scene, npc: Npc): void {
    loadBodySheet(scene, bodyOf(npc));
  }

  constructor(
    scene: Phaser.Scene,
    readonly npc: Npc,
  ) {
    super(scene, npc.x, npc.y, bodyOf(npc));
    createBodyAnimations(scene, bodyOf(npc));
    this.shadow = scene.add.ellipse(npc.x, npc.y, 17, 6, 0x241b45, 0.4).setDepth(1);
    scene.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(npc.y);
    this.face('down');
  }

  /** Em Lúmen, ninguém tem sombra. */
  castNoShadow(): void {
    this.shadow.setVisible(false);
  }

  face(direction: Direction): void {
    this.play(bodyAnimation(bodyOf(this.npc), 'idle', direction));
  }

  /** Corre no lugar, para quem é movido por outra coisa. */
  run(direction: Direction): void {
    this.play(bodyAnimation(bodyOf(this.npc), 'move', direction), true);
  }

  lookAt(target: Point): void {
    this.face(directionFromVector(target.x - this.x, target.y - this.y) ?? 'down');
  }

  /** Depois de andar, a sombra e a ordem de desenho acompanham. */
  settleShadow(): void {
    this.shadow.setPosition(this.x, this.y);
    this.setDepth(this.y);
  }

  /** Vai andando até outro ponto. */
  async walkTo(to: Point): Promise<void> {
    const direction = directionFromVector(to.x - this.x, to.y - this.y) ?? 'down';
    this.play(bodyAnimation(bodyOf(this.npc), 'move', direction));
    await new Promise<void>((resolve) => {
      this.scene.tweens.add({
        targets: this,
        x: to.x,
        y: to.y,
        duration: Math.hypot(to.x - this.x, to.y - this.y) * 13,
        onUpdate: () => this.settleShadow(),
        onComplete: () => resolve(),
      });
    });
    this.face('down');
  }

  /** Muda de lugar de uma vez. */
  settleAt({ x, y }: Point): void {
    this.setPosition(x, y);
    this.settleShadow();
  }

  /** Sai da cena, com a sombra junto. */
  leave(): void {
    this.shadow.destroy();
    this.destroy();
  }

  /** Próxima conversa. Depois da última, ela se repete. */
  nextTalk(): readonly string[] {
    const { talks } = this.npc;
    const talk = talks[Math.min(this.talksHeard, talks.length - 1)] ?? [];
    this.talksHeard += 1;
    return talk;
  }
}
