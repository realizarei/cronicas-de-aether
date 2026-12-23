import type * as Phaser from 'phaser';
import { guideFrame } from '@/content/guides';
import { nearestWithin } from '@/core/movement/arc';
import type { Ellipse, Point } from '@/core/movement/ellipse';
import { AETHER, addGlow, addPulse, GOLD } from '../effects/light';
import { GUIDE_SHEET } from './Guide';

const ALTAR = 'altar';
const CRYSTAL = 'altar-crystal';
const STATUES = 'altar-statues';
const BLESSINGS = 'altar-blessings';
const WEAPONS = 'altar-weapons';
const TOP = 22;
const REACH = 40;
const STAGGER_MS = 70;
const DORMANT_TINT = 0xd2cff2;

interface Altar extends Point {
  crystal: Phaser.GameObjects.Image;
  statue: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  parts: Phaser.GameObjects.Image[];
}

/** O que aparece sobre um altar desperto. */
export interface Offering {
  texture: string;
  frame: number;
  /** O que flutua antes de despertar, no lugar do cristal. */
  dormant?: Offering;
}

/** Boneco de statues.png: cada linha é uma raça, com `columns` colunas. */
export const statueOf = (row: number, column: number, columns: number): Offering => ({
  texture: STATUES,
  frame: row * columns + column,
});

/** Arma solta, na ordem da lista de classes. */
export const weaponOf = (frame: number): Offering => ({ texture: WEAPONS, frame });

export const blessingSymbol = (frame: number): Offering => ({ texture: BLESSINGS, frame });

export const guideOffering = (row: number): Offering => ({
  texture: GUIDE_SHEET,
  frame: row * guideFrame.columns,
});

/** Os altares em volta do santuário: surgem com cristais, que despertam em estátuas para escolher. */
export class AltarRing {
  private altars: Altar[] = [];
  private awake = false;
  private selected = -1;

  static preload(scene: Phaser.Scene): void {
    scene.load.image(ALTAR, 'assets/sanctuary/altar.png');
    scene.load.spritesheet(CRYSTAL, 'assets/sanctuary/crystal.png', {
      frameWidth: 16,
      frameHeight: 24,
    });
    const frame = { frameWidth: 40, frameHeight: 40 };
    const figure = { frameWidth: 56, frameHeight: 56 };
    scene.load.spritesheet(STATUES, 'assets/characters/statues.png', figure);
    scene.load.spritesheet(WEAPONS, 'assets/characters/weapons.png', figure);
    scene.load.spritesheet(BLESSINGS, 'assets/sanctuary/blessings.png', frame);
  }

  constructor(private readonly scene: Phaser.Scene) {}

  /** Vão até atrás das estátuas, para elas não cobrirem o jogador. */
  get obstacles(): Ellipse[] {
    return this.altars.map(({ x, y }) => ({ x, y: y - 24, rx: 21, ry: 26 }));
  }

  /** Ergue um altar por ponto. As oferendas seguem a mesma ordem. */
  raise(points: readonly Point[], offerings: readonly Offering[]): void {
    const { scene } = this;
    this.altars = points.map(({ x, y }, index) => {
      const place = (texture: string, top: number, frame?: number) =>
        scene.add
          .image(x, y - top, texture, frame)
          .setOrigin(0.5, 1)
          .setDepth(y + (top ? 1 : 0));
      const base = place(ALTAR, 0);
      const dormant = offerings[index]?.dormant;
      const crystal = place(dormant?.texture ?? CRYSTAL, TOP + 4, dormant?.frame ?? 0);
      const offering = offerings[index];
      const statue = place(offering?.texture ?? STATUES, TOP - 2, offering?.frame).setVisible(
        false,
      );
      const glow = addGlow(scene, x, y - 34, {
        radius: 40,
        alpha: dormant ? 0.5 : 0,
        depth: y - 1,
      });
      return { x, y, crystal, statue, glow, parts: [base, crystal, statue, glow] };
    });
  }

  /** Transforma os cristais em estátuas, um por um. */
  async awaken(): Promise<void> {
    await this.eachInTurn(({ x, y, crystal, statue, glow }) => {
      addPulse(this.scene, x, y - 34, { radius: 44, depth: y + 2 });
      crystal.setVisible(false);
      statue.setVisible(true).setTint(DORMANT_TINT);
      glow.setAlpha(0.35);
    });
    this.awake = true;
  }

  /** Apaga e remove todos os altares. */
  async dismiss(): Promise<void> {
    this.awake = false;
    this.select(-1);
    const { altars } = this;
    this.altars = [];
    await new Promise<void>((resolve) => {
      this.scene.tweens.add({
        targets: altars.flatMap(({ parts }) => parts),
        alpha: 0,
        duration: 450,
        onComplete: () => resolve(),
      });
    });
    for (const { parts } of altars) for (const part of parts) part.destroy();
  }

  /** Destaca o altar ao alcance e devolve seu índice, ou -1. */
  update(player: Point, time: number): number {
    if (this.awake) {
      const spots = this.altars.map(({ x, y }) => ({ x, y: y - 24 }));
      this.select(nearestWithin(spots, player, REACH));
    }
    this.altars.forEach(({ y, crystal, statue }, index) => {
      crystal.y = y - TOP - 4 + Math.round(Math.sin(time / 600 + index * 2) * 2);
      const lift = index === this.selected ? 3 + Math.round(Math.sin(time / 220)) : 0;
      statue.y = y - TOP + 2 - lift;
    });
    return this.selected;
  }

  private select(index: number): void {
    if (index === this.selected) return;
    const before = this.altars[this.selected];
    before?.statue.setTint(DORMANT_TINT);
    before?.glow.setTint(AETHER).setAlpha(0.35);
    const now = this.altars[index];
    now?.statue.clearTint();
    now?.glow.setTint(GOLD).setAlpha(0.75);
    this.selected = index;
  }

  private eachInTurn(action: (altar: Altar) => void): Promise<void> {
    return new Promise((resolve) => {
      this.altars.forEach((altar, index) => {
        this.scene.time.delayedCall(index * STAGGER_MS, () => action(altar));
      });
      this.scene.time.delayedCall(this.altars.length * STAGGER_MS, () => resolve());
    });
  }
}
