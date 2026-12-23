import * as Phaser from 'phaser';
import { type Sway, swayOf } from '@/content/plants';
import type { Point } from '@/core/movement/ellipse';
import { settingsStore } from '@/shared/stores/settingsStore';

const FRAMES = 12;
/** Folga dos lados para a copa não sair do quadro. */
const PAD = 6;
/** Uma ida e volta completa, sem rajada. */
const LOOP_MS = 3400;
/** Quem passa encostado mexe a planta. */
const TOUCH = 30;

interface Plant {
  image: Phaser.GameObjects.Image;
  phase: number;
  /** Quanto ela ainda treme, de 0 a 1. */
  stir: number;
}

/**
 * O vento de um lugar. Procura as plantas entre os desenhos da cena, então área nova não precisa
 * fazer nada: basta a planta estar em content/plants.
 */
export class Wind {
  private readonly plants: Plant[] = [];

  constructor(private readonly scene: Phaser.Scene) {
    for (const child of scene.children.list) {
      if (!(child instanceof Phaser.GameObjects.Image)) continue;
      const found = swayOf(child.texture.key);
      if (!found) continue;
      const sheet = bake(scene, child.texture.key, found[1]);
      if (!sheet) continue;
      child.setTexture(sheet, 0);
      // A rajada atravessa a tela: quem está mais à direita se dobra depois.
      this.plants.push({ image: child, phase: -(child.x * 0.0022 + child.y * 0.0009), stir: 0 });
    }
  }

  /** Tudo treme de uma vez. */
  gust(): void {
    for (const plant of this.plants) plant.stir = 1;
  }

  update(deltaMs: number, hero: Point): void {
    if (settingsStore.getState().particles === 'few') return;
    const { worldView } = this.scene.cameras.main;
    for (const plant of this.plants) {
      const { image } = plant;
      if (Math.hypot(image.x - hero.x, (image.y - hero.y) * 1.6) < TOUCH) plant.stir = 1;
      plant.phase += (deltaMs / LOOP_MS) * (1 + plant.stir * 4);
      plant.stir = Math.max(0, plant.stir - deltaMs / 900);
      if (image.x + image.width < worldView.x || image.x - image.width > worldView.right) continue;
      const turn = ((plant.phase % 1) + 1) % 1;
      image.setFrame(Math.floor(turn * FRAMES));
    }
  }
}

/** Desenha a planta dobrada em cada momento do vento, linha por linha, em pixels inteiros. */
function bake(scene: Phaser.Scene, key: string, { bend, rustle }: Sway): string | undefined {
  const name = `${key}~wind`;
  if (scene.textures.exists(name)) return name;
  const source = scene.textures.get(key).getSourceImage() as HTMLImageElement;
  const [w, h] = [source.width, source.height];
  const wide = w + PAD * 2;
  const texture = scene.textures.createCanvas(name, wide * FRAMES, h);
  if (!texture) return undefined;
  for (let i = 0; i < FRAMES; i++) {
    const turn = (i / FRAMES) * Math.PI * 2;
    for (let row = 0; row < h; row++) {
      // O pé fica preso no chão. Quanto mais alto, mais o vento leva.
      const height = 1 - row / h;
      const push = Math.sin(turn - height * 0.7) * bend * height ** 1.7;
      const leaves = Math.sin(turn * 2 + row / 5) * rustle * Math.min(1, height * 1.6);
      const x = i * wide + PAD + Math.round(push + (height > 0.25 ? leaves : 0));
      texture.context.drawImage(source, 0, row, w, 1, x, row, w, 1);
    }
    texture.add(i, 0, i * wide, 0, wide, h);
  }
  texture.refresh();
  return name;
}
