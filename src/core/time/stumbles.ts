/** Quadros seguidos com erro até valer a pena recomeçar a cena. */
const STUCK = 40;
/** Tempo entre um recomeço e outro, para um erro teimoso não virar um pisca-pisca. */
const REST_MS = 8000;

/** Conta os tropeços do jogo: um quadro ruim passa, muitos seguidos pedem um recomeço. */
export class Stumbles {
  private inRow = 0;
  private lastAt = Number.NEGATIVE_INFINITY;

  fine(): void {
    this.inRow = 0;
  }

  /** Verdadeiro quando é hora de recomeçar. */
  trip(now: number): boolean {
    this.inRow += 1;
    if (this.inRow < STUCK || now - this.lastAt < REST_MS) return false;
    this.inRow = 0;
    this.lastAt = now;
    return true;
  }
}
