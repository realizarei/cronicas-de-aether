import { createStore } from 'zustand/vanilla';

const KEY = 'aether-audio';
export type Channel = 'master' | 'music' | 'effects' | 'voices';
export interface AudioState extends Record<Channel, number> {
  /** Continua tocando com a página em segundo plano. */
  background: boolean;
}

const DEFAULTS: AudioState = {
  master: 1,
  music: 0.7,
  effects: 0.7,
  voices: 0.7,
  background: false,
};

function read(): AudioState {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    const volume = (channel: Channel) => {
      const value = saved?.[channel];
      return typeof value === 'number' && value >= 0 && value <= 1 ? value : DEFAULTS[channel];
    };
    return {
      master: volume('master'),
      music: volume('music'),
      effects: volume('effects'),
      voices: volume('voices'),
      background: saved?.background === true,
    };
  } catch {
    return DEFAULTS;
  }
}

/** Volume de cada tipo de som, de 0 a 1. Fica guardado neste navegador. */
export const audioStore = createStore<AudioState>()(read);

export function setAudio(change: Partial<AudioState>): void {
  audioStore.setState(change);
  try {
    localStorage.setItem(KEY, JSON.stringify(audioStore.getState()));
  } catch {
    // Sem armazenamento, o volume vale só até fechar o jogo.
  }
}
