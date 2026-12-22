import * as Phaser from 'phaser';

const TEXTURE = 'goddess';
const FRAMES = 8;

export class Goddess extends Phaser.GameObjects.Sprite {
  static preload(scene: Phaser.Scene): void {
    scene.load.spritesheet(TEXTURE, 'assets/sprites/goddess.png', {
      frameWidth: 216,
      frameHeight: 144,
    });
  }

  static createAnimations(scene: Phaser.Scene): void {
    ['awake', 'asleep'].forEach((name, row) => {
      scene.anims.create({
        key: `${TEXTURE}-${name}`,
        frames: scene.anims.generateFrameNumbers(TEXTURE, {
          start: row * FRAMES,
          end: (row + 1) * FRAMES - 1,
        }),
        frameRate: 6,
        repeat: -1,
      });
    });
  }

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, TEXTURE);
    this.setOrigin(0.5, 1);
    scene.add.existing(this);
    this.play(`${TEXTURE}-asleep`);
  }

  wake(): void {
    this.setEyes('awake');
    this.scheduleBlink();
  }

  private scheduleBlink(): void {
    this.scene.time.delayedCall(Phaser.Math.Between(2600, 5200), () => {
      this.setEyes('asleep');
      this.scene.time.delayedCall(140, () => this.setEyes('awake'));
      this.scheduleBlink();
    });
  }

  /** Troca só os olhos, mantendo asas e cabelo no mesmo ponto da animação. */
  private setEyes(state: 'awake' | 'asleep'): void {
    const index = this.anims.currentFrame ? this.anims.currentFrame.index - 1 : 0;
    this.play({ key: `${TEXTURE}-${state}`, startFrame: index });
  }
}
