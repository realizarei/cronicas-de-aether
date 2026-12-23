import type * as Phaser from 'phaser';
import { cityScreams, fallScreams } from '@/content/dialogues/azhar';
import { FALLEN_HOUSES } from '@/content/maps/ambarra';
import type { DialogueLine } from '@/core/dialogue/types';
import { playSound } from '@/shared/audio/playSound';
import { progressStore } from '@/shared/stores/progressStore';
import { azharArt } from './art';

/** Quanto ele aguenta parado depois de cada farpa, e entre uma casa e outra, em milissegundos. */
const PATIENCE = { first: 72000, next: 24000 };
/** Quando falta isto, a cidade já está balançando. */
const TREMOR = 8000;
const PANEL = { x: 408, y: 80, width: 132, height: 58 };
/** Casas da miniatura, na ordem em que caem. */
const HOUSES = [
  { kind: 'mini-a', x: -47 },
  { kind: 'mini-c', x: 48 },
  { kind: 'mini-b', x: -32 },
  { kind: 'mini-c', x: -57 },
  { kind: 'mini-b', x: 34 },
  { kind: 'mini-a', x: 58 },
] as const;
const GROUND = 17;

/** A dor de Azhar: enquanto dói ele treme, e lá em cima a cidade balança. Demorar derruba casas. */
export class Pain {
  private readonly panel: Phaser.GameObjects.Container;
  private readonly bar: Phaser.GameObjects.Rectangle;
  private readonly houses: Phaser.GameObjects.Image[];
  private left = PATIENCE.first;
  private whole = PATIENCE.first;
  private time = 0;
  private turn = 0;
  private isShaking = false;

  constructor(
    private readonly scene: Phaser.Scene,
    front: number,
    private readonly shout: (line: DialogueLine) => void,
  ) {
    const { fallenHouses } = progressStore.getState();
    const back = scene.add
      .rectangle(0, 3, PANEL.width + 6, PANEL.height + 12, 0x100c20, 0.92)
      .setStrokeStyle(2, 0xd9a27c);
    const view = scene.add.image(0, 0, azharArt('skyline'));
    this.houses = HOUSES.map(({ kind, x }, i) =>
      scene.add
        .image(x, GROUND - 3 + Math.abs(x) * 0.08, azharArt(kind))
        .setOrigin(0.5, 1)
        .setVisible(i >= fallenHouses),
    );
    this.bar = scene.add
      .rectangle(-PANEL.width / 2, PANEL.height / 2 + 4, PANEL.width, 4, 0xa58cff)
      .setOrigin(0, 0.5);
    this.panel = scene.add
      .container(PANEL.x, PANEL.y, [back, view, ...this.houses, this.bar])
      .setScrollFactor(0)
      .setDepth(front + 6)
      .setScale(0.86);
  }

  /** Uma farpa saiu: ele respira. */
  soothe(): void {
    this.left = PATIENCE.first;
    this.whole = PATIENCE.first;
    this.isShaking = false;
    this.rest();
  }

  hide(): void {
    this.panel.setVisible(false);
  }

  /** Com a cena parada, a miniatura também para. */
  rest(): void {
    this.panel.setPosition(PANEL.x, PANEL.y);
    this.bar.setScale(Math.max(0, this.left / this.whole), 1);
  }

  update(deltaMs: number): void {
    this.time += deltaMs;
    if (progressStore.getState().fallenHouses >= HOUSES.length) {
      this.left = 0;
      this.rest();
      return;
    }
    this.left -= deltaMs;
    this.rest();
    const isHalfway = Math.abs(this.left - this.whole / 2) < 1500;
    const isLate = this.left < TREMOR;
    this.bar.setFillStyle(isLate && Math.floor(this.time / 140) % 2 ? 0xff5a6a : 0xa58cff);
    if (isHalfway || isLate) this.tremble(isLate ? 1 : 0.5);
    else this.isShaking = false;
    if (this.left <= 0) this.collapse();
  }

  private tremble(force: number): void {
    this.panel.setPosition(
      PANEL.x + Math.sin(this.time / 26) * 3 * force,
      PANEL.y + Math.sin(this.time / 19) * 2 * force,
    );
    this.houses.forEach((house, i) => {
      house.setAngle(Math.sin(this.time / 60 + i) * 6 * force);
    });
    if (Math.random() < 0.08) this.scene.cameras.main.shake(160, 0.004 * force);
    if (this.isShaking) return;
    this.isShaking = true;
    playSound('gate');
    this.shout(cityScreams[this.turn % cityScreams.length] ?? { speaker: '', text: '' });
    this.turn += 1;
  }

  /** Uma casa cai de verdade, e continua caída quando o jogador voltar para a cidade. */
  private collapse(): void {
    const { fallenHouses } = progressStore.getState();
    progressStore.setState({ fallenHouses: Math.min(FALLEN_HOUSES.length, fallenHouses + 1) });
    this.left = PATIENCE.next;
    this.whole = PATIENCE.next;
    this.isShaking = false;
    const house = this.houses[fallenHouses];
    playSound('stomp');
    this.scene.cameras.main.shake(700, 0.012);
    this.scene.cameras.main.flash(200, 255, 210, 170);
    this.shout(fallScreams[fallenHouses % fallScreams.length] ?? { speaker: '', text: '' });
    if (!house) return;
    this.scene.tweens.add({
      targets: house,
      angle: house.x < 0 ? -96 : 96,
      y: house.y + 10,
      alpha: 0,
      duration: 900,
      ease: 'Quad.easeIn',
    });
    // Poeira da queda, dentro da moldura.
    for (let i = 0; i < 7; i++) {
      const puff = this.scene.add.circle(house.x + (i - 3) * 3, GROUND - 4, 3, 0xe2ac80, 0.9);
      this.panel.add(puff);
      this.scene.tweens.add({
        targets: puff,
        y: GROUND - 12 - (i % 3) * 4,
        scale: 2.1,
        alpha: 0,
        delay: 480 + i * 45,
        duration: 700,
        onComplete: () => puff.destroy(),
      });
    }
  }
}
