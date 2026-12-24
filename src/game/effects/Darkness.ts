import * as Phaser from 'phaser';
import { moods, type PlaceMood } from '@/content/moods';
import type { Point } from '@/core/movement/ellipse';
import { GAME_HEIGHT, GAME_WIDTH } from '@/shared/display';
import { settingsStore } from '@/shared/stores/settingsStore';
import { lightsOf } from './light';

/** Cada ponto da máscara de luz cobre dois pixels do jogo: mais macia e quatro vezes mais leve. */
const GRAIN = 2;
const [WIDE, TALL] = [GAME_WIDTH / GRAIN, GAME_HEIGHT / GRAIN];
const MIST = 'darkness-mist';
const MIST_SIZE = 256;
/** A luz no chão vai mais longe que o halo que se vê em volta da lâmpada. */
const SPREAD = 2.5;
/** Com a luz simples, a máscara só é refeita de vez em quando. */
const SLOW_MS = 90;

const FOE = 0xa8b4a4;
const SHOT = 0xd8c8a0;

/** A hora do dia, para os lugares em que ela muda. */
export interface Daylight {
  /** Cor do céu, no lugar da cor do clima. */
  dark: number;
  /** Quanto da noite já chegou, de 0 a 1. */
  night: number;
  /** Luz apagada de propósito: nem o herói nem os inimigos brilham sozinhos. */
  isBlind?: boolean;
}

interface Glowing {
  readonly center: Point;
  readonly radius: number;
  readonly alive: boolean;
}

const css = (color: number, alpha = 1) =>
  `rgba(${color >> 16}, ${(color >> 8) & 255}, ${color & 255}, ${alpha})`;
const stamps = new Map<number, HTMLCanvasElement>();
let vignette: HTMLCanvasElement | undefined;

/** Mancha de luz de uma cor, esticada para o tamanho de cada lâmpada. */
function stampOf(color: number): HTMLCanvasElement {
  const known = stamps.get(color);
  if (known) return known;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  if (context) {
    const fade = context.createRadialGradient(64, 64, 2, 64, 64, 64);
    fade.addColorStop(0, css(color, 0.95));
    fade.addColorStop(0.28, css(color, 0.62));
    fade.addColorStop(0.62, css(color, 0.2));
    fade.addColorStop(1, css(color, 0));
    context.fillStyle = fade;
    context.fillRect(0, 0, 128, 128);
  }
  stamps.set(color, canvas);
  return canvas;
}

function edges(): HTMLCanvasElement {
  if (vignette) return vignette;
  vignette = document.createElement('canvas');
  vignette.width = WIDE;
  vignette.height = Math.ceil(TALL);
  const context = vignette.getContext('2d');
  if (context) {
    context.scale(WIDE / 200, TALL / 200);
    const fade = context.createRadialGradient(100, 100, 66, 100, 100, 142);
    fade.addColorStop(0, 'rgba(0, 0, 0, 0)');
    fade.addColorStop(1, 'rgba(6, 4, 20, 0.72)');
    context.fillStyle = fade;
    context.fillRect(0, 0, 200, 200);
  }
  return vignette;
}

/**
 * A escuridão do lugar, aberta por cada luz da cena. Todo brilho criado com `addGlow` já
 * ilumina o chão em volta: não é preciso avisar ninguém.
 */
export class Darkness {
  private readonly texture: Phaser.Textures.CanvasTexture;
  private readonly mist: Phaser.GameObjects.TileSprite | undefined;
  private rest = 0;
  private daylight: Daylight = { dark: 0xffffff, night: 1 };

  static create(scene: Phaser.Scene, front: number): Darkness | undefined {
    const mood = moods[scene.scene.key];
    return mood && new Darkness(scene, front, mood);
  }

  private constructor(
    private readonly scene: Phaser.Scene,
    front: number,
    private readonly mood: PlaceMood,
  ) {
    const key = `darkness-${scene.scene.key}`;
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const texture = scene.textures.createCanvas(key, WIDE, Math.ceil(TALL));
    if (!texture) throw new Error('Não foi possível criar a máscara de luz');
    this.texture = texture;
    texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
    scene.add
      .image(0, 0, key)
      .setOrigin(0)
      .setScale(GRAIN)
      .setScrollFactor(0)
      .setBlendMode(Phaser.BlendModes.MULTIPLY)
      .setDepth(front - 0.5);
    if (mood.mist) {
      makeMist(scene);
      this.mist = scene.add
        .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, MIST)
        .setOrigin(0)
        .setScrollFactor(0)
        .setTint(mood.mist.color)
        .setDepth(front - 0.6);
    }
  }

  /** `foes` e `shots` também se iluminam: o perigo nunca some no escuro. */
  update(
    deltaMs: number,
    hero: Point,
    foes: readonly Glowing[],
    shots: readonly Point[],
    daylight?: Daylight,
  ): void {
    this.daylight = daylight ?? { dark: this.mood.dark, night: 1 };
    const { lights } = settingsStore.getState();
    this.drift(lights === 'high');
    this.rest -= deltaMs;
    if (lights !== 'high' && this.rest > 0) return;
    this.rest = SLOW_MS;
    this.paint(lights !== 'off', hero, foes, shots);
  }

  private drift(isShown: boolean): void {
    const { mist, mood, scene } = this;
    if (!mist || !mood.mist) return;
    mist.setVisible(isShown);
    if (!isShown) return;
    const { scrollX, scrollY } = scene.cameras.main;
    const { now } = scene.time;
    mist
      .setTilePosition(Math.round(scrollX + now * 0.011), Math.round(scrollY + now * 0.003))
      .setAlpha(this.daylight.night * mood.mist.alpha * (0.85 + Math.sin(now / 2600) * 0.15));
  }

  private paint(
    hasLamps: boolean,
    hero: Point,
    foes: readonly Glowing[],
    shots: readonly Point[],
  ): void {
    const { context } = this.texture;
    const { scrollX, scrollY } = this.scene.cameras.main;
    context.globalCompositeOperation = 'source-over';
    context.globalAlpha = 1;
    const { dark, night } = this.daylight;
    context.fillStyle = css(dark);
    context.fillRect(0, 0, WIDE, TALL + 1);
    if (hasLamps) {
      context.globalAlpha = night;
      context.drawImage(edges(), 0, 0);
      context.globalAlpha = 1;
    }
    // Sem as luzes, a noite clareia: quem desliga quer enxergar.
    else {
      context.fillStyle = 'rgba(255, 255, 255, 0.42)';
      context.fillRect(0, 0, WIDE, TALL + 1);
    }
    context.globalCompositeOperation = 'lighter';
    const shine = (x: number, y: number, radius: number, color: number, alpha: number) => {
      const [px, py, r] = [(x - scrollX) / GRAIN, (y - scrollY) / GRAIN, radius / GRAIN];
      if (px < -r || py < -r || px > WIDE + r || py > TALL + r || alpha <= 0.01) return;
      context.globalAlpha = Math.min(1, alpha);
      // O chão é visto de cima e de lado: a luz se espalha mais na largura.
      context.drawImage(stampOf(color), px - r, py - r * 0.8, r * 2, r * 1.6);
    };
    const { isBlind } = this.daylight;
    if (this.mood.hero && !isBlind) {
      const { radius, color } = this.mood.hero;
      shine(hero.x, hero.y - 12, radius, color, 0.75 * night);
    }
    for (const { center, radius, alive } of foes)
      if (alive && !isBlind) shine(center.x, center.y, 34 + radius * 2.3, FOE, 0.85);
    for (const { x, y } of shots) shine(x, y, 38, SHOT, 0.8);
    if (hasLamps)
      for (const { image, radius, color } of lightsOf(this.scene)) {
        if (!image.active || !image.visible || image.scrollFactorX !== 1) continue;
        const flicker = 1 + Math.sin(this.scene.time.now / 130 + image.x * 7) * 0.025;
        shine(image.x, image.y, radius * image.scaleX * SPREAD * flicker, color, image.alpha * 2);
      }
    this.texture.refresh();
  }
}

/** Névoa em fiapos largos, que emenda nos quatro lados. */
function makeMist(scene: Phaser.Scene): void {
  if (scene.textures.exists(MIST)) return;
  const texture = scene.textures.createCanvas(MIST, MIST_SIZE, MIST_SIZE);
  if (!texture) return;
  const image = texture.context.createImageData(MIST_SIZE, MIST_SIZE);
  const turn = (Math.PI * 2) / MIST_SIZE;
  for (let y = 0; y < MIST_SIZE; y++)
    for (let x = 0; x < MIST_SIZE; x++) {
      const [a, b] = [x * turn, y * turn];
      const flow =
        Math.sin(a + Math.sin(b * 2) * 1.3) +
        Math.sin(b * 3 + Math.sin(a * 2 + 1) * 1.6) +
        Math.sin(a * 2 - b * 2 + Math.sin(b) * 2) * 0.7;
      // Em degraus, para ficar da família do pixel.
      const step = Math.floor(Math.max(0, flow / 5.4 + 0.42) * 7 + ((x + y * 2) % 4) / 4) / 7;
      image.data.set([255, 255, 255, Math.round(Math.min(1, step) * 255)], (y * MIST_SIZE + x) * 4);
    }
  texture.context.putImageData(image, 0, 0);
  texture.refresh();
}
