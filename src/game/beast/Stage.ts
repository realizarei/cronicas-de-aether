import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { commands } from '@/shared/commands';
import { GAME_HEIGHT, GAME_WIDTH } from '@/shared/display';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { codesFor } from '@/shared/stores/keysStore';
import { type Prompt, promptStore } from '@/shared/stores/promptStore';
import { setTouchLayout } from '@/shared/stores/touchStore';
import { HeldKeys } from '../systems/HeldKeys';
import { clearPrompts } from '../systems/pressPrompt';
import { beastArt } from './art';

const NIGHT = [6, 4, 10] as const;

/** O palco dos interlúdios: barras de cinema, legendas, teclas e o que está sendo segurado. */
export class Stage {
  private readonly keys = new HeldKeys(window);
  private onFrame: ((deltaMs: number) => void) | undefined;

  constructor(readonly scene: Phaser.Scene) {
    const run = (_time: number, delta: number) => this.onFrame?.(delta);
    scene.events.on('update', run);
    scene.events.once('shutdown', () => {
      scene.events.off('update', run);
      this.keys.destroy();
      setTouchLayout('hero');
      clearPrompts();
      cutsceneStore.setState({ active: false, subtitle: null });
    });
  }

  back(name: 'field' | 'dirt' | 'bakery'): Phaser.GameObjects.Image {
    return this.scene.add.image(0, 0, beastArt(name)).setOrigin(0).setDepth(0);
  }

  dark(alpha = 0, depth = 90): Phaser.GameObjects.Rectangle {
    return this.scene.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x06040a, alpha)
      .setOrigin(0)
      .setDepth(depth);
  }

  wait(ms: number): Promise<void> {
    return new Promise((resolve) => this.scene.time.delayedCall(ms, () => resolve()));
  }

  fadeIn(ms: number): void {
    this.scene.cameras.main.fadeIn(ms, ...NIGHT);
  }

  async fadeOut(ms: number): Promise<void> {
    this.scene.cameras.main.fadeOut(ms, ...NIGHT);
    await this.wait(ms + 80);
  }

  say(text: string | null, voice?: string): void {
    cutsceneStore.setState({
      active: true,
      canSkip: false,
      subtitle: text ? { text, ...(voice ? { voice } : {}) } : null,
    });
  }

  each(run: ((deltaMs: number) => void) | undefined): void {
    this.onFrame = run;
  }

  /** Mostra as teclas e avisa a cada aperto. Devolve como parar. */
  ask(prompts: readonly Prompt[], onPress: (code: string) => void): () => void {
    promptStore.setState({ prompts, isLow: true });
    const off = commands.on('prompt:press', onPress);
    return () => {
      off();
      clearPrompts();
    };
  }

  /** A tela inteira vira um botão só, no toque. */
  holdAnywhere(): void {
    setTouchLayout('hold');
  }

  get isHolding(): boolean {
    const { activePointer } = this.scene.input;
    return this.keys.has(...codesFor('act'), 'Space') || activePointer.isDown;
  }

  /** Para onde o jogador empurra, de -1 a 1. */
  get push(): Point {
    const held = (side: 'up' | 'left' | 'down' | 'right') =>
      Number(this.keys.has(...codesFor(side)));
    return { x: held('right') - held('left'), y: held('down') - held('up') };
  }
}
