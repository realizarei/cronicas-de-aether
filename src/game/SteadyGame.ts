import * as Phaser from 'phaser';
import { Stumbles } from '@/core/time/stumbles';
import { AdventureScene } from './scenes/AdventureScene';

/** O jogo que não congela: um erro num quadro não impede o próximo. */
export class SteadyGame extends Phaser.Game {
  private readonly stumbles = new Stumbles();

  override step(time: number, delta: number): void {
    try {
      super.step(time, delta);
      this.stumbles.fine();
    } catch (error) {
      // O erro continua aparecendo no console, só não leva o jogo junto.
      reportError(error);
      if (this.stumbles.trip(time)) this.startOver();
    }
  }

  /** Se o erro não passa, a cena recomeça do último ponto seguro. */
  private startOver(): void {
    for (const scene of this.scene.getScenes(true))
      if (scene instanceof AdventureScene) scene.startOver();
  }
}
