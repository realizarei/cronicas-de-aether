import { createStore } from 'zustand/vanilla';

const KEY = 'aether-audio';
export type Channel = 'music' | 'effects' | 'voices';
export type AudioState = Record<Channel, number>;

const DEFAULTS: AudioState = { music: 0.75, effects: 0.75, voices: 0.75 };

function read(): AudioState {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    const valid = (value: unknown, usual: number) =>
      typeof value === 'number' && value >= 0 && value <= 1 ? value : usual;
    return {
      music: valid(saved?.music, DEFAULTS.music),
      effects: valid(saved?.effects, DEFAULTS.effects),
      voices: valid(saved?.voices, DEFAULTS.voices),
    };
  } catch {
    return DEFAULTS;
  }
}

/** Volume de cada tipo de som, de 0 a 1. Fica guardado neste navegador. */
export const audioStore = createStore<AudioState>()(read);

export function setVolume(channel: Channel, value: number): void {
  audioStore.setState({ [channel]: value });
  try {
    localStorage.setItem(KEY, JSON.stringify(audioStore.getState()));
  } catch {
    // Sem armazenamento, o volume vale só até fechar o jogo.
  }
}
