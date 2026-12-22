import * as Phaser from 'phaser';
import { CANTIGA, CANTIGA_PROPS } from '@/content/maps/cantiga';
import { addGlow } from '../effects/light';

const DARK = 0x4a56b4;
const LANTERN = 0xffb060;
const PETAL = 0xff9fc8;

/** A noite sobre o lago: escurece tudo e deixa só as luzes por cima. */
export class Night {
  constructor(
    private readonly scene: Phaser.Scene,
    /** Profundidade à frente de todo o cenário. */
    private readonly front: number,
    private readonly lantern: string,
  ) {
    scene.add
      .rectangle(0, 0, CANTIGA.width, CANTIGA.height, DARK)
      .setOrigin(0)
      .setBlendMode(Phaser.BlendModes.MULTIPLY)
      .setDepth(front - 2);
    for (const { kind, x, y } of CANTIGA_PROPS) {
      if (kind === 'paper-lantern')
        addGlow(scene, x + 5, y - 35, { radius: 60, alpha: 0.7, depth: front - 1, color: LANTERN });
      if (kind.startsWith('house'))
        addGlow(scene, x, y - 24, { radius: 44, alpha: 0.5, depth: front - 1, color: LANTERN });
      if (kind === 'water-lily')
        addGlow(scene, x, y - 12, { radius: 28, alpha: 0.5, depth: front - 1, color: PETAL });
    }
    const { x, y } = CANTIGA.lotus;
    const heart = addGlow(scene, x, y - 24, {
      radius: 130,
      alpha: 0.32,
      depth: front - 1,
      color: PETAL,
    });
    scene.tweens.add({
      targets: heart,
      alpha: 0.52,
      duration: 1900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  /** Solta lanternas de papel, que sobem balançando e somem no alto. */
  release(count: number, from: { x: number; y: number; spread: number }): void {
    for (let i = 0; i < count; i++) {
      const x = from.x + (Math.random() - 0.5) * from.spread * 2;
      const y = from.y + (Math.random() - 0.5) * from.spread;
      this.fly(x, y, Math.random() * 2200);
    }
  }

  /** Lanternas que continuam passando, para o lago nunca ficar parado. */
  keepReleasing(): void {
    this.release(26, { x: CANTIGA.width / 2, y: CANTIGA.height / 2, spread: CANTIGA.width / 2 });
    this.scene.time.addEvent({
      delay: 900,
      loop: true,
      callback: () =>
        this.fly(Math.random() * CANTIGA.width, 200 + Math.random() * CANTIGA.height, 0),
    });
  }

  private fly(x: number, y: number, delay: number): void {
    const { scene } = this;
    const image = scene.add.image(x, y, this.lantern).setDepth(this.front).setAlpha(0);
    const glow = addGlow(scene, x, y, {
      radius: 30,
      alpha: 0,
      depth: this.front + 1,
      color: LANTERN,
    });
    const life = 9000 + Math.random() * 4000;
    const sway = 10 + Math.random() * 14;
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      delay,
      duration: life,
      onUpdate: (tween) => {
        const k = tween.getValue() ?? 1;
        const at = { x: Math.round(x + Math.sin(k * 9 + x) * sway), y: Math.round(y - k * 250) };
        const alpha = Math.min(1, k * 8, (1 - k) * 4);
        image.setPosition(at.x, at.y).setAlpha(alpha);
        glow.setPosition(at.x, at.y).setAlpha(alpha * 0.6);
      },
      onComplete: () => {
        image.destroy();
        glow.destroy();
      },
    });
  }
}
