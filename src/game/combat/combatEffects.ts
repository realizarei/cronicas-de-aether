import * as Phaser from 'phaser';
import { bondSkills } from '@/content/bondSkills';
import { classCombat } from '@/content/combat';
import { enemies } from '@/content/enemies';
import { forgeSkills } from '@/content/forgeSkills';
import { starSkills } from '@/content/starSkills';
import { supremes } from '@/content/supremes';
import type { Point } from '@/core/movement/ellipse';
import { settingsStore } from '@/shared/stores/settingsStore';
import { pixelTexture } from '../effects/textures';
import { particleShare } from '../systems/applySettings';

/** Direções desenhadas nas folhas de golpes e projéteis. A linha 0 aponta para a direita. */
const TURNS = 16;
const SLASH_FRAMES = 5;
const SHOT_FRAMES = 3;
const BURST_FRAMES = 9;
/** Altura do centro do quadro das explosões até o chão. */
const BURST_FLOOR = 100 / 168;
export const BURST_MS = 620;
/** Alcance das explosões. O círculo achata porque o chão é visto de lado. */
export const BURST_RADIUS = 80;
export const SQUASH = 0.78;

const asset = (name: string) => `combat-${name}`;

export function preloadCombat(scene: Phaser.Scene): void {
  const sheet = (name: string, frameWidth: number, frameHeight = frameWidth) => {
    if (scene.textures.exists(asset(name))) return;
    scene.load.spritesheet(asset(name), `assets/combat/${name}.png`, { frameWidth, frameHeight });
  };
  const shots = new Set(['gosma', 'espinho', 'agulha', 'brasa', 'areia']);
  for (const [id, { attack }] of Object.entries(classCombat)) {
    if (attack.kind === 'melee') sheet(`slash-${id}`, 104);
    else shots.add(attack.shot.look);
  }
  const skills = [
    ...Object.values(classCombat).map(({ skill }) => skill),
    ...Object.values(starSkills),
    ...Object.values(bondSkills),
    ...Object.values(forgeSkills),
  ];
  const known = [...skills, ...Object.values(supremes)];
  for (const effect of known.flatMap(({ effects }) => effects)) {
    if (effect.kind === 'burst' || effect.kind === 'zone') sheet(`burst-${effect.look}`, 176, 168);
    if (effect.kind === 'ward' && effect.revenge) sheet(`burst-${effect.revenge.look}`, 176, 168);
    if (effect.kind === 'volley' || effect.kind === 'hunt') shots.add(effect.shot.look);
    if (effect.kind === 'orbit') shots.add(effect.look);
    if (effect.kind === 'chain') sheet(`slash-${effect.look}`, 104);
  }
  for (const look of shots) sheet(`shot-${look}`, 28);
  for (const id of Object.keys(enemies)) sheet(id, 36);
  sheet('aim', 15);
}

const turnOf = (angle: number) => (Math.round((angle / (Math.PI * 2)) * TURNS) + TURNS * 2) % TURNS;

function animation(
  scene: Phaser.Scene,
  texture: string,
  first: number,
  frames: number,
  config: Phaser.Types.Animations.Animation,
): string {
  const key = `${texture}-${first}`;
  if (!scene.anims.exists(key))
    scene.anims.create({
      key,
      frames: scene.anims.generateFrameNumbers(texture, { start: first, end: first + frames - 1 }),
      ...config,
    });
  return key;
}

/** Rastro do golpe de perto, virado para o ângulo. */
export function playSlash(
  scene: Phaser.Scene,
  look: string,
  { x, y }: Point,
  angle: number,
  depth: number,
  /** O último golpe da sequência deixa um rastro maior e mais quente. */
  isHeavy = false,
  size = 1.35,
): void {
  const texture = asset(`slash-${look}`);
  const first = turnOf(angle) * SLASH_FRAMES;
  const slash = scene.add.sprite(Math.round(x), Math.round(y), texture, first).setDepth(depth);
  if (isHeavy) slash.setScale(size).setTint(0xffd0a0);
  slash.play(animation(scene, texture, first, SLASH_FRAMES, { duration: 200 }));
  slash.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => slash.destroy());
}

/** Explosão de habilidade com o centro no chão. */
export function playBurst(scene: Phaser.Scene, look: string, { x, y }: Point): void {
  const texture = asset(`burst-${look}`);
  const burst = scene.add
    .sprite(Math.round(x), Math.round(y), texture, 0)
    .setOrigin(0.5, BURST_FLOOR)
    .setDepth(y + BURST_RADIUS);
  burst.play(animation(scene, texture, 0, BURST_FRAMES, { duration: BURST_MS }));
  burst.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => burst.destroy());
}

export function createShotSprite(
  scene: Phaser.Scene,
  look: string,
  { x, y }: Point,
  angle: number,
): Phaser.GameObjects.Sprite {
  const sprite = scene.add.sprite(x, y, asset(`shot-${look}`));
  turnShotSprite(sprite, look, angle);
  return sprite;
}

/** Vira o desenho do projétil para o ângulo mais próximo. */
export function turnShotSprite(
  sprite: Phaser.GameObjects.Sprite,
  look: string,
  angle: number,
): void {
  const texture = asset(`shot-${look}`);
  const config = { frameRate: 10, repeat: -1, yoyo: true };
  const first = turnOf(angle) * SHOT_FRAMES;
  sprite.play(animation(sprite.scene, texture, first, SHOT_FRAMES, config), true);
}

/** Faíscas de um acerto. */
export function playSparks(
  scene: Phaser.Scene,
  { x, y }: Point,
  colors: number[],
  count: number,
  depth: number,
): void {
  const sparks = scene.add
    .particles(x, y, pixelTexture(scene), {
      speed: { min: 30, max: 110 },
      lifespan: { min: 160, max: 380 },
      scale: { start: 2.4, end: 1 },
      gravityY: 160,
      tint: colors,
      emitting: false,
    })
    .setDepth(depth);
  sparks.explode(Math.ceil(count * particleShare()));
  scene.time.delayedCall(420, () => sparks.destroy());
}

const NUMBER_STYLE = {
  fontFamily: '"Jersey 10"',
  fontSize: '19px',
  stroke: '#1a1033',
  strokeThickness: 3,
};

/** Número que sobe e some. */
export function floatText(
  scene: Phaser.Scene,
  { x, y }: Point,
  text: string,
  color: string,
  big = false,
): void {
  if (!settingsStore.getState().damageNumbers && /^-?\d/.test(text)) return;
  const label = scene.add
    .text(Math.round(x), Math.round(y), text, { ...NUMBER_STYLE, color })
    .setOrigin(0.5, 1)
    .setDepth(Number.MAX_SAFE_INTEGER)
    .setScale(big ? 2 : 1);
  if (big) scene.tweens.add({ targets: label, scale: 1, duration: 120 });
  scene.tweens.add({
    targets: label,
    y: label.y - 16,
    alpha: { value: 0, delay: 380, duration: 220 },
    duration: 600,
    ease: 'Cubic.easeOut',
    onComplete: () => label.destroy(),
  });
}

/** Acende o desenho inteiro de uma cor por um instante. */
export function flash(
  sprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Image,
  color = 0xffffff,
  ms = 80,
): void {
  sprite.setTint(color).setTintMode(Phaser.TintModes.FILL);
  sprite.scene.time.delayedCall(ms, () => {
    if (sprite.active) sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
  });
}

export const aimTexture = asset('aim');
export const enemyTexture = asset;

/** Coluna de luz que irrompe do chão: larga embaixo, some afinando. */
export function playSunPillar(scene: Phaser.Scene, { x, y }: Point, size: number): void {
  const layers = [
    { width: 44, height: 92, color: 0xff8a2c, alpha: 0.4 },
    { width: 28, height: 112, color: 0xffc94d, alpha: 0.7 },
    { width: 12, height: 126, color: 0xffffff, alpha: 1 },
  ];
  const ring = scene.add
    .ellipse(x, y, 30 * size, 30 * size * SQUASH)
    .setStrokeStyle(3, 0xfff3b0)
    .setDepth(y - 1);
  scene.tweens.add({
    targets: ring,
    scale: 3.2,
    alpha: 0,
    duration: 380,
    ease: 'Quad.easeOut',
    onComplete: () => ring.destroy(),
  });
  for (const { width, height, color, alpha } of layers) {
    const pillar = scene.add
      .rectangle(Math.round(x), Math.round(y), width * size, height * size, color, alpha)
      .setOrigin(0.5, 1)
      .setBlendMode('ADD')
      .setDepth(y + 30)
      .setScale(1, 0.1);
    const base = scene.add
      .ellipse(x, y, width * size * 1.5, width * size * 1.5 * SQUASH, color, alpha)
      .setBlendMode('ADD')
      .setDepth(y + 29);
    scene.tweens.add({ targets: pillar, scaleY: 1, duration: 80, ease: 'Quad.easeOut' });
    scene.tweens.add({
      targets: [pillar, base],
      scaleX: 0,
      alpha: 0,
      delay: 130,
      duration: 260,
      ease: 'Quad.easeIn',
      onComplete: () => {
        pillar.destroy();
        base.destroy();
      },
    });
  }
}
