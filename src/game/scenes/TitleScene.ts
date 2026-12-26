import * as Phaser from 'phaser';
import { sceneSongs } from '@/content/songs';
import { setSceneSong } from '@/shared/audio/music';
import { commands } from '@/shared/commands';
import { GAME_HEIGHT, GAME_WIDTH } from '@/shared/display';
import { playerStore } from '@/shared/stores/playerStore';
import { recapStore } from '@/shared/stores/recapStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { dropRematch } from '../arena/rematch';
import { pixelTexture } from '../effects/textures';
import { Hero } from '../entities/Hero';
import { loadSave } from '../systems/saveGame';
import type { Arrival } from './AdventureScene';
import type { MemoryRequest } from './MemoryScene';

const LAYERS = ['sky', 'mountains', 'foreground'] as const;
const layerKey = (name: string) => `title-${name}`;
const STAR = { x: 344, y: 84 };
const SHARDS = 'title-star-shards';
const SHARD_FRAME = 112;
const SHARD_COUNT = 10;
const MIST = 'title-mist';
const MIST_HEIGHT = 46;
const FADE_MS = 700;

/** Cenário animado da tela inicial. O menu em si é da interface, em React. */
export class TitleScene extends Phaser.Scene {
  private shards: Phaser.GameObjects.Image[] = [];
  private mist!: Phaser.GameObjects.TileSprite;

  static preload(scene: Phaser.Scene): void {
    for (const name of [...LAYERS, 'mist']) {
      scene.load.image(layerKey(name), `assets/title/${name}.png`);
    }
    scene.load.spritesheet(SHARDS, 'assets/title/star-shards.png', {
      frameWidth: SHARD_FRAME,
      frameHeight: SHARD_FRAME,
    });
  }

  constructor() {
    super('Title');
  }

  create(): void {
    this.addLayer('sky');
    this.createTwinkles();
    this.createFallingFragments();
    this.shards = Array.from({ length: SHARD_COUNT }, (_, frame) =>
      this.add.image(STAR.x, STAR.y, SHARDS, frame),
    );
    this.addLayer('mountains');
    this.mist = this.add
      .tileSprite(0, 190, GAME_WIDTH, MIST_HEIGHT, MIST)
      .setOrigin(0)
      .setAlpha(0.35);
    this.addLayer('foreground');
    new Hero(this, 322, 215).face('up');
    this.createFireflies();

    const offStart = commands.on('game:start', () => this.leaveTo('Memory', this.opening()));
    const offContinue = commands.on('game:continue', () => this.continueGame());
    const off = () => {
      offStart();
      offContinue();
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
    this.events.once(Phaser.Scenes.Events.DESTROY, off);
    this.cameras.main.fadeIn(FADE_MS, 11, 8, 32);
    dropRematch();
    setSceneSong(sceneSongs.Title);
    sessionStore.setState({ phase: 'title' });
  }

  override update(time: number): void {
    this.mist.tilePositionX = Math.floor(time / 140);
    this.shards.forEach((shard, index) => {
      const float = Math.sin(time / 1100 + index * 1.7) * 1.6;
      shard.y = STAR.y + Math.round(float + Math.sin(time / 2300) * 1.5);
    });
  }

  private continueGame(): void {
    if (sessionStore.getState().phase !== 'title') return;
    const area = loadSave();
    recapStore.setState({ isDue: area !== null && area !== undefined });
    if (area) this.leaveTo(area, { arrival: area === 'Village' ? 'born' : 'walked' });
  }

  /** A abertura é a primeira lembrança, e dela o herói acorda no santuário. */
  private opening(): MemoryRequest {
    playerStore.setState({ race: null, job: null, blessing: null, name: null });
    const onEnd = () => {
      this.scene.stop('Memory');
      this.scene.start('Sanctuary');
    };
    return { memory: 'farewell', onEnd };
  }

  private leaveTo(scene: string, data?: { arrival: Arrival } | MemoryRequest): void {
    if (sessionStore.getState().phase !== 'title') return;
    sessionStore.setState({ phase: 'starting' });
    this.cameras.main.fadeOut(FADE_MS, 11, 8, 32);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start(scene, data);
    });
  }

  private addLayer(name: (typeof LAYERS)[number]): void {
    this.add.image(0, 0, layerKey(name)).setOrigin(0);
  }

  private createTwinkles(): void {
    this.add.particles(0, 0, pixelTexture(this), {
      x: { min: 0, max: GAME_WIDTH },
      y: { min: 0, max: 130 },
      lifespan: 1400,
      alpha: { values: [0, 1, 0] },
      frequency: 130,
      advance: 1400,
    });
  }

  /** Pedaços da Estrela que se soltam e caem sobre o mundo, deixando rastro. */
  private createFallingFragments(): void {
    const fragment = this.add.image(0, 0, pixelTexture(this)).setScale(2).setVisible(false);
    const trail = this.add.particles(0, 0, pixelTexture(this), {
      lifespan: 700,
      alpha: { start: 1, end: 0 },
      tint: 0x6ef3e0,
      frequency: 16,
      emitting: false,
    });
    trail.startFollow(fragment);

    const fall = () => {
      const fromX = STAR.x + Phaser.Math.Between(-30, 20);
      fragment.setPosition(fromX, STAR.y + 20).setVisible(true);
      trail.start();
      this.tweens.add({
        targets: fragment,
        x: fromX + Phaser.Math.RND.pick([-1, -1, 1]) * Phaser.Math.Between(50, 150),
        y: GAME_HEIGHT - 60,
        duration: 1700,
        ease: 'Quad.easeIn',
        onComplete: () => {
          fragment.setVisible(false);
          trail.stop();
          this.time.delayedCall(Phaser.Math.Between(1800, 4200), fall);
        },
      });
    };
    this.time.delayedCall(1500, fall);
  }

  private createFireflies(): void {
    this.add.particles(0, 0, pixelTexture(this), {
      x: { min: 0, max: GAME_WIDTH },
      y: { min: 190, max: GAME_HEIGHT },
      speedX: { min: -6, max: 6 },
      speedY: { min: -8, max: 1 },
      lifespan: { min: 2500, max: 5000 },
      alpha: { values: [0, 1, 0.3, 1, 0] },
      tint: [0x6ef3e0, 0xffd98a],
      frequency: 220,
      advance: 4000,
    });
  }
}
