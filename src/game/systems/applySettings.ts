import * as Phaser from 'phaser';
import { type Settings, settingsStore } from '@/shared/stores/settingsStore';

const PARTICLES: Record<Settings['particles'], number> = { few: 0.3, some: 0.6, many: 1 };
let isWrapped = false;

/** Fração das partículas que o jogador quer ver. */
export const particleShare = () => PARTICLES[settingsStore.getState().particles];

/**
 * Toda cena pede tremor, clarão e partículas direto ao Phaser. Aqui esses pedidos passam pelas
 * opções do jogador, num lugar só, sem cada efeito precisar conhecê-las.
 */
function wrapEffects(): void {
  if (isWrapped) return;
  isWrapped = true;
  const camera = Phaser.Cameras.Scene2D.Camera.prototype;
  const { shake, flash } = camera;
  camera.shake = function (duration, intensity = 0.05, ...rest) {
    const share = settingsStore.getState().shake / 100;
    if (!share) return this;
    const strength = typeof intensity === 'number' ? intensity * share : intensity;
    return shake.call(this, duration, strength, ...rest);
  };
  camera.flash = function (...args) {
    return settingsStore.getState().flashes ? flash.apply(this, args) : this;
  };
  const factory = Phaser.GameObjects.GameObjectFactory.prototype;
  const { particles } = factory;
  factory.particles = function (x, y, texture, config) {
    const share = particleShare();
    // Só as contínuas: numa explosão, `frequency` não conta.
    if (config && typeof config.frequency === 'number' && config.frequency > 0 && share < 1)
      return particles.call(this, x, y, texture, {
        ...config,
        frequency: config.frequency / share,
      });
    return particles.call(this, x, y, texture, config);
  };
}

/** Liga as opções de imagem ao jogo e devolve como desligar. */
export function applySettings(game: Phaser.Game): () => void {
  wrapEffects();
  const apply = ({ brightness, contrast, saturation, fps }: Settings) => {
    const isPlain = brightness === 100 && contrast === 100 && saturation === 100;
    game.canvas.style.filter = isPlain
      ? ''
      : `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
    if (game.loop.fpsLimit !== fps) game.loop.setFPSLimit(fps);
  };
  let off = () => {};
  const begin = () => {
    apply(settingsStore.getState());
    off = settingsStore.subscribe(apply);
  };
  if (game.isRunning) begin();
  else game.events.once(Phaser.Core.Events.READY, begin);
  return () => off();
}
