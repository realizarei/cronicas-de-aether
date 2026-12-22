import * as Phaser from 'phaser';
import { Hero } from '../entities/Hero';
import { TitleScene } from './TitleScene';

/** Carrega o que a tela inicial precisa e passa a vez para ela. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    Hero.preload(this);
    TitleScene.preload(this);
  }

  create(): void {
    this.scene.start('Title');
  }
}
