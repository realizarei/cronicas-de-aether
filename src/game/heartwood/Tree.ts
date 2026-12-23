import type * as Phaser from 'phaser';
import { HEARTWOOD } from '@/content/maps/heartwood';
import { addGlow } from '../effects/light';
import { heartArt } from './stage';

export type TreeMood = 'asleep' | 'drowsy' | 'awake' | 'rage' | 'sad';
export const TREE_MOODS: readonly TreeMood[] = ['asleep', 'drowsy', 'awake', 'rage', 'sad'];

const EYE_LIGHT: Record<TreeMood, { color: number; alpha: number }> = {
  asleep: { color: 0xffd95e, alpha: 0 },
  drowsy: { color: 0xffd95e, alpha: 0.25 },
  awake: { color: 0xffd95e, alpha: 0.5 },
  rage: { color: 0xff5a3c, alpha: 0.85 },
  sad: { color: 0xffd95e, alpha: 0.3 },
};

/** O rosto da árvore-mãe, com a copa que muda de cor junto com o humor. */
export class Tree {
  readonly image: Phaser.GameObjects.Image;
  private readonly crown: Phaser.GameObjects.Image;
  private readonly eyes: Phaser.GameObjects.Image[];
  private time = 0;
  /** Onde o pé do desenho fica agora. Muda quando a sala vira. */
  private footY = HEARTWOOD.foot.y;
  private mood: TreeMood;

  constructor(
    private readonly scene: Phaser.Scene,
    mood: TreeMood,
  ) {
    const { foot, face, width } = HEARTWOOD;
    this.mood = mood;
    this.image = scene.add.image(foot.x, foot.y, heartArt('tree-asleep')).setOrigin(0.5, 1);
    this.image.setDepth(0.1);
    this.crown = scene.add.image(width / 2, 0, heartArt('crown-calm')).setOrigin(0.5, 0);
    this.crown.setDepth(0.2);
    scene.add
      .image(width / 2, 350, heartArt('thicket'))
      .setOrigin(0.5, 0)
      .setDepth(0.3);
    this.eyes = [-62, 62].map((side) =>
      addGlow(scene, face.x + side, face.y, { radius: 64, alpha: 0, depth: 0.25 }),
    );
    this.feel(mood);
  }

  feel(mood: TreeMood): void {
    this.mood = mood;
    this.image.setTexture(heartArt(`tree-${mood}`));
    this.crown.setTexture(heartArt(mood === 'rage' ? 'crown-rage' : 'crown-calm'));
    for (const eye of this.eyes) eye.setTint(EYE_LIGHT[mood].color).setAlpha(EYE_LIGHT[mood].alpha);
  }

  /** Respira, e treme quando está com raiva. */
  update(deltaMs: number): void {
    this.time += deltaMs;
    const { foot } = HEARTWOOD;
    const breath = Math.sin(this.time / (this.mood === 'asleep' ? 1300 : 700));
    this.image.setScale(1, 1 + breath * 0.006);
    this.image.x = foot.x + (this.mood === 'rage' ? Math.round(Math.sin(this.time / 41)) : 0);
    this.crown.y = Math.round(breath * 2) - 3;
    const { alpha } = EYE_LIGHT[this.mood];
    for (const eye of this.eyes) eye.setAlpha(alpha * (0.8 + Math.sin(this.time / 230) * 0.2));
  }

  /** De cabeça para baixo, as raízes viram o teto. O rosto continua no mesmo lugar. */
  overturn(isOver: boolean): void {
    this.footY = HEARTWOOD.foot.y + (isOver ? 58 : 0);
    this.image.setFlipY(isOver).setY(this.footY);
    this.crown.setVisible(!isOver);
  }

  /** Encolhe num susto. */
  flinch(): void {
    this.scene.tweens.add({
      targets: this.image,
      y: { from: this.footY + 5, to: this.footY },
      duration: 260,
      ease: 'Back.easeOut',
    });
  }
}
