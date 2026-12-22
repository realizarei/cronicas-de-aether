import { createStore } from 'zustand/vanilla';
import { parseSave, type SaveData } from '../save';

const KEY = 'aether-save';

export interface SaveState {
  save: SaveData | null;
}

function read(): SaveData | null {
  try {
    return parseSave(localStorage.getItem(KEY));
  } catch {
    // O navegador pode bloquear o armazenamento. O jogo segue, só não salva.
    return null;
  }
}

/** O progresso guardado neste navegador. */
export const saveStore = createStore<SaveState>()(() => ({ save: read() }));

export function writeSave(save: SaveData): void {
  saveStore.setState({ save });
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch (error) {
    console.warn('Não foi possível salvar o progresso.', error);
  }
}

export function eraseSave(): void {
  saveStore.setState({ save: null });
  try {
    localStorage.removeItem(KEY);
  } catch (error) {
    console.warn('Não foi possível apagar o progresso.', error);
  }
}
