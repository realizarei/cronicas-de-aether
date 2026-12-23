import * as Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '@/shared/display';
import { settingsStore } from '@/shared/stores/settingsStore';
import { mixColors } from './mixColors';

const CLOUDS = 'ambience-clouds';
const VIGNETTE = 'ambience-vignette';
const RAY = 'ambience-ray';
const CLOUD_SIZE = 512;
const DRIFT = { x: 0.009, y: 0.0035 };

export interface Mood {
  /** Cor com que o sol banha tudo: multiplica, para não lavar as outras cores. */
  sun: number;
  sunAlpha: number;
  /** Cor das beiradas escuras da tela. */
  edge: number;
  edgeAlpha: number;
  clouds: number;
  rays: number;
}

/** Luar entrando pelas frestas: pouca cor, muita sombra. */
export const MOONLIGHT: Mood = {
  sun: 0xb9c8ff,
  sunAlpha: 0.2,
  edge: 0x0c0a26,
  edgeAlpha: 0.2,
  clouds: 0.16,
  rays: 0.06,
};

export const MORNING: Mood = {
  sun: 0xffe6bd,
  sunAlpha: 0.45,
  edge: 0x1c2a5e,
  edgeAlpha: 0.4,
  clouds: 0.22,
  rays: 0.085,
};

/** O clima no meio do caminho entre dois outros, com `t` de 0 a 1. */
export function blendMoods(from: Mood, to: Mood, t: number): Mood {
  const between = (a: number, b: number) => a + (b - a) * t;
  return {
    sun: mixColors(from.sun, to.sun, t),
    sunAlpha: between(from.sunAlpha, to.sunAlpha),
    edge: mixColors(from.edge, to.edge, t),
    edgeAlpha: between(from.edgeAlpha, to.edgeAlpha),
    clouds: between(from.clouds, to.clouds),
    rays: between(from.rays, to.rays),
  };
}

/**
 * O clima de um lugar: sol, beiradas escuras, sombra de nuvens e raios de luz.
 * Segue a opção de luz do jogador: completa, simples (sem nuvens nem raios) ou desligada.
 */
export class Ambience {
  private readonly clouds: Phaser.GameObjects.TileSprite;
  private readonly rays: Phaser.GameObjects.Image[];
  private readonly sun: Phaser.GameObjects.Rectangle;
  private readonly vignette: Phaser.GameObjects.Image;

  constructor(
    private readonly scene: Phaser.Scene,
    front: number,
    private mood: Mood,
  ) {
    makeTextures(scene);
    const { width, height } = scene.scale;
    this.clouds = scene.add
      .tileSprite(0, 0, width, height, CLOUDS)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(front - 2)
      .setAlpha(mood.clouds);
    this.rays = [70, 210, 330].map((x, i) =>
      scene.add
        .image(x, -30, RAY)
        .setOrigin(0.5, 0)
        .setScrollFactor(0)
        .setAngle(24)
        .setScale(1 + (i % 2) * 0.7, 1)
        .setTint(mood.sun)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(front - 1),
    );
    this.sun = scene.add
      .rectangle(0, 0, width, height, mood.sun, mood.sunAlpha)
      .setOrigin(0)
      .setScrollFactor(0)
      .setBlendMode(Phaser.BlendModes.MULTIPLY)
      .setDepth(front - 1);
    this.vignette = scene.add
      .image(0, 0, VIGNETTE)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDisplaySize(width, height)
      .setTint(mood.edge)
      .setAlpha(mood.edgeAlpha)
      .setDepth(front);
    const off = settingsStore.subscribe(() => this.apply());
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
    this.apply();
  }

  /** Troca o clima com a cena correndo. */
  setMood(mood: Mood): void {
    this.mood = mood;
    this.sun.setFillStyle(mood.sun, mood.sunAlpha);
    this.vignette.setTint(mood.edge).setAlpha(mood.edgeAlpha);
    this.clouds.setAlpha(mood.clouds);
    for (const ray of this.rays) ray.setTint(mood.sun);
  }

  update(): void {
    if (!this.clouds.visible) return;
    const { time, cameras } = this.scene;
    const { scrollX, scrollY } = cameras.main;
    // Presas ao chão, e não à tela: a sombra passa pela vila, não por cima do jogador.
    this.clouds.setTilePosition(
      Math.round(scrollX - time.now * DRIFT.x),
      Math.round(scrollY - time.now * DRIFT.y),
    );
    this.rays.forEach((ray, i) => {
      const x = [70, 210, 330][i] ?? 0;
      ray
        .setX(Math.round(x + 40 - ((scrollX * 0.16) % 90)))
        .setAlpha(this.mood.rays * (0.62 + Math.sin(time.now / 1900 + i * 2.1) * 0.38));
    });
  }

  private apply(): void {
    const { lights } = settingsStore.getState();
    const full = lights === 'high';
    this.clouds.setVisible(full);
    for (const ray of this.rays) ray.setVisible(full);
    this.sun.setVisible(lights !== 'off');
    this.vignette.setVisible(lights !== 'off');
  }
}

function makeTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists(CLOUDS)) return;
  const clouds = scene.textures.createCanvas(CLOUDS, CLOUD_SIZE, CLOUD_SIZE);
  if (clouds) {
    const { context } = clouds;
    context.fillStyle = '#16204e';
    // Bolas em degraus de pixel, repetidas nas bordas para emendar.
    const puffs = [
      [90, 100, 64, 30],
      [150, 92, 58, 34],
      [206, 112, 46, 24],
      [370, 300, 72, 36],
      [440, 316, 52, 28],
      [310, 322, 48, 24],
      [120, 410, 50, 24],
      [172, 424, 60, 28],
    ];
    for (const [x = 0, y = 0, rx = 0, ry = 0] of puffs)
      for (const dx of [-CLOUD_SIZE, 0, CLOUD_SIZE])
        for (let row = -ry; row <= ry; row += 2) {
          const half = Math.round((rx * Math.sqrt(1 - (row / ry) ** 2)) / 4) * 4;
          context.clearRect(x + dx - half, y + row, half * 2, 2);
          context.fillRect(x + dx - half, y + row, half * 2, 2);
        }
    clouds.refresh();
  }
  const vignette = scene.textures.createCanvas(VIGNETTE, GAME_WIDTH, GAME_HEIGHT);
  if (vignette) {
    const image = vignette.context.createImageData(GAME_WIDTH, GAME_HEIGHT);
    for (let y = 0; y < GAME_HEIGHT; y++)
      for (let x = 0; x < GAME_WIDTH; x++) {
        const far = Math.hypot((x / GAME_WIDTH - 0.5) * 2, (y / GAME_HEIGHT - 0.5) * 2);
        // Poucos degraus com pontilhado: combina com o pixel e não faz faixas.
        const grain = (((x * 5 + y * 3) % 8) - 3.5) / 60;
        const alpha = Math.max(0, Math.min(1, (far - 0.78) / 0.64 + grain));
        image.data.set([255, 255, 255, Math.round(alpha * 255)], (y * GAME_WIDTH + x) * 4);
      }
    vignette.context.putImageData(image, 0, 0);
    vignette.refresh();
  }
  const ray = scene.textures.createCanvas(RAY, 60, 380);
  if (ray) {
    const image = ray.context.createImageData(60, 380);
    for (let y = 0; y < 380; y++)
      for (let x = 0; x < 60; x++) {
        const side = 1 - Math.abs(x - 29.5) / 30;
        const alpha = Math.min(1, side * 1.8) * (1 - y / 380) ** 0.8;
        image.data.set([255, 255, 255, Math.round(alpha * 255)], (y * 60 + x) * 4);
      }
    ray.context.putImageData(image, 0, 0);
    ray.refresh();
  }
}
