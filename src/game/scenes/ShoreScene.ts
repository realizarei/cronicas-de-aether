import type * as Phaser from 'phaser';
import { shoreLines } from '@/content/dialogues/chapterFour';
import type { Npc } from '@/content/npcs/types';
import type { Point } from '@/core/movement/ellipse';
import { cutMusic } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { Villager } from '../entities/Villager';
import { seaArt } from '../sea/art';
import { AdventureScene } from './AdventureScene';

const SHORE = { name: 'Praia', width: 480, height: 340 };
const NAYA: Npc = { id: 'naya', name: 'Naya', x: 344, y: 224, talks: [] };
const FIRE = { x: 262, y: 226 };
const HERO_SPOT = { x: 196, y: 222 };

/** Noite na praia. O mapa dela está perfeito, e o céu, vermelho. */
export class ShoreScene extends AdventureScene {
  protected readonly area = SHORE;
  protected override readonly respawn = 'Shore';

  constructor() {
    super('Shore');
  }

  override preload(): void {
    super.preload();
    for (const name of ['shore', 'glare', 'chart'])
      this.load.image(seaArt(name), `assets/sea/${name}.png`);
    this.load.spritesheet(seaArt('camp'), 'assets/sea/camp.png', {
      frameWidth: 56,
      frameHeight: 56,
    });
    Villager.preload(this, NAYA);
  }

  protected spawnPoint(): Point {
    return HERO_SPOT;
  }

  protected resolveCollision(): Point {
    return HERO_SPOT;
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    this.add.image(0, 0, seaArt('shore')).setOrigin(0);
    const glare = this.add.image(0, 0, seaArt('glare')).setOrigin(0).setAlpha(0);
    const fire = this.add.sprite(FIRE.x, FIRE.y, seaArt('camp')).setOrigin(0.5, 1).setDepth(226);
    this.time.addEvent({
      delay: 110,
      loop: true,
      callback: () => fire.setFrame((Number(fire.frame.name) + 1) % 4),
    });
    const glow = addGlow(this, FIRE.x, FIRE.y - 14, {
      radius: 120,
      alpha: 0.5,
      depth: 2,
      color: 0xffa045,
    });
    this.tweens.add({ targets: glow, alpha: 0.7, duration: 420, yoyo: true, repeat: -1 });
    this.add
      .particles(FIRE.x, FIRE.y - 26, pixelTexture(this), {
        speedY: { min: -40, max: -18 },
        speedX: { min: -8, max: 12 },
        lifespan: { min: 900, max: 2200 },
        alpha: { start: 1, end: 0 },
        tint: [0xfff3b0, 0xffb347, 0xf0663a],
        frequency: 130,
      })
      .setDepth(300);
    const naya = new Villager(this, NAYA);
    naya.setAngle(-90).setPosition(NAYA.x, NAYA.y - 6);
    this.tweens.add({
      targets: naya,
      scaleX: 1.03,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.hero.face('right');
    // Um pouco mais baixo que o meio, para a caixa de fala não cobrir ninguém.
    this.focus = { x: SHORE.width / 2, y: 186 };
    this.time.delayedCall(600, () => void this.stay(naya, glare));
  }

  protected tick(): void {}

  private async stay(naya: Villager, glare: Phaser.GameObjects.Image): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(2200);
    this.hero.face('down');
    await this.tell(shoreLines.map);
    sessionStore.setState({ phase: 'cutscene' });
    const chart = this.add
      .image(SHORE.width / 2, 330, seaArt('chart'))
      .setScrollFactor(0)
      .setDepth(this.front + 4)
      .setAngle(-3);
    playSound('roll');
    this.tweens.add({ targets: chart, y: 112, duration: 700, ease: 'Back.easeOut' });
    await this.wait(2600);
    // Devagar, até a casa dele.
    this.tweens.add({
      targets: chart,
      scale: 2,
      x: SHORE.width / 2 - 172,
      y: 112 + 58,
      angle: 0,
      duration: 2400,
      ease: 'Sine.easeInOut',
    });
    await this.wait(3000);
    playSound('heart');
    await this.wait(900);
    this.tweens.add({ targets: chart, y: 420, scale: 1, duration: 600, ease: 'Quad.easeIn' });
    await this.wait(500);
    // Ela já estava acordada.
    naya.setAngle(0).setPosition(NAYA.x, NAYA.y).face('left');
    this.hero.face('right');
    await this.wait(400);
    await this.tell(shoreLines.mark);
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(700);
    cutMusic();
    this.tweens.add({ targets: glare, alpha: 0.95, duration: 2600 });
    playSound('wind');
    await this.wait(1500);
    this.hero.face('left');
    naya.face('left');
    this.tweens.add({ targets: glare, alpha: 0.78, duration: 260, yoyo: true, repeat: -1 });
    await this.wait(1900);
    await this.tell(shoreLines.red);
    progressStore.setState({ hydra: 'told', aurora: 'burning' });
    this.cameras.main.fadeOut(1400, 60, 10, 14);
    await this.wait(1700);
    this.scene.start('Ashes', { arrival: 'walked' });
  }
}
