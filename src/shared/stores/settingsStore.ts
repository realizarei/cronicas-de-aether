import { createStore } from 'zustand/vanilla';
import { RESOLUTIONS, type ScreenSize } from '../display';

const KEY = 'aether-settings';

/** Opções de imagem, jogo e controles. Som fica em audioStore. */
export interface Settings {
  size: ScreenSize;
  lights: 'high' | 'low' | 'off';
  particles: 'many' | 'some' | 'few';
  /** Em porcentagem. */
  brightness: number;
  contrast: number;
  saturation: number;
  shake: number;
  flashes: boolean;
  /** Quadros por segundo; 0 é sem limite. */
  fps: 0 | 30 | 60;
  showFps: boolean;
  text: 'slow' | 'normal' | 'fast' | 'instant';
  damageNumbers: boolean;
  goalArrow: boolean;
  /** Mirar sozinho no inimigo mais perto, mesmo com mouse. */
  autoAim: boolean;
  vibrate: boolean;
  /** Tamanho e opacidade dos botões na tela, em porcentagem. */
  buttonSize: number;
  buttonOpacity: number;
}

export const DEFAULT_SETTINGS: Settings = {
  size: 'auto',
  lights: 'high',
  particles: 'many',
  brightness: 100,
  contrast: 100,
  saturation: 100,
  shake: 100,
  flashes: true,
  fps: 0,
  showFps: false,
  text: 'normal',
  damageNumbers: true,
  goalArrow: true,
  autoAim: false,
  vibrate: true,
  buttonSize: 100,
  buttonOpacity: 100,
};

/** Valores que cada opção aceita, na ordem em que o menu passa por eles. */
export const SETTING_VALUES: { [K in keyof Settings]: readonly Settings[K][] } = {
  size: ['auto', 'full', 'exact', ...RESOLUTIONS],
  lights: ['off', 'low', 'high'],
  particles: ['few', 'some', 'many'],
  brightness: [70, 80, 90, 100, 110, 120, 130, 140],
  contrast: [80, 90, 100, 110, 120, 130],
  saturation: [0, 25, 50, 75, 100, 125, 150],
  shake: [0, 25, 50, 75, 100],
  flashes: [false, true],
  fps: [30, 60, 0],
  showFps: [false, true],
  text: ['slow', 'normal', 'fast', 'instant'],
  damageNumbers: [false, true],
  goalArrow: [false, true],
  autoAim: [false, true],
  vibrate: [false, true],
  buttonSize: [80, 90, 100, 110, 120, 130],
  buttonOpacity: [30, 45, 60, 80, 100],
};

/** Completa com o padrão o que faltar ou estiver estragado. */
export function repairSettings(saved: unknown): Settings {
  const from = (typeof saved === 'object' && saved !== null ? saved : {}) as Partial<Settings> & {
    fill?: boolean;
  };
  // Quem pedia para encher a tela continua com ela cheia.
  if (from.fill && !from.size) from.size = 'full';
  const pairs = (Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[]).map((key) => {
    const options: readonly unknown[] = SETTING_VALUES[key];
    return [key, options.includes(from[key]) ? from[key] : DEFAULT_SETTINGS[key]];
  });
  return Object.fromEntries(pairs) as Settings;
}

function read(): Settings {
  try {
    return repairSettings(JSON.parse(localStorage.getItem(KEY) ?? '{}'));
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** Ficam guardadas neste navegador, separadas do save. */
export const settingsStore = createStore<Settings>()(read);

export function changeSettings(change: Partial<Settings>): void {
  settingsStore.setState(change);
  try {
    localStorage.setItem(KEY, JSON.stringify(settingsStore.getState()));
  } catch {
    // Sem armazenamento, a opção vale só até fechar o jogo.
  }
}
