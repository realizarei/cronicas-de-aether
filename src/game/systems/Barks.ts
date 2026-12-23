import type { DialogueLine } from '@/core/dialogue/types';
import { guideStore } from '@/shared/stores/guideStore';
import { fillNames } from './fillNames';

const readingTime = (text: string) => 1500 + text.length * 48;

/** Falas soltas no meio do jogo: aparecem num balão, uma atrás da outra, sem parar ninguém. */
export class Barks {
  private queue: DialogueLine[] = [];
  private left = 0;

  get isBusy(): boolean {
    return this.left > 0 || this.queue.length > 0;
  }

  /** Quem fala agora corta o que ainda estava na fila. */
  play(lines: readonly DialogueLine[]): void {
    this.queue = [...lines];
    this.left = 0;
    this.next();
  }

  update(deltaMs: number): void {
    if (this.left <= 0) return;
    this.left -= deltaMs;
    if (this.left <= 0) this.next();
  }

  hush(): void {
    this.queue = [];
    this.left = 0;
    if (guideStore.getState().text) guideStore.setState({ text: null });
  }

  private next(): void {
    const line = this.queue.shift();
    if (!line) {
      this.hush();
      return;
    }
    const text = fillNames(line.text);
    this.left = readingTime(text);
    guideStore.setState(({ id }) => ({ id: id + 1, name: line.speaker, text }));
  }
}
