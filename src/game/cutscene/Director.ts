import * as Phaser from 'phaser';
import { commands } from '@/shared/commands';
import { cutsceneStore, type Subtitle } from '@/shared/stores/cutsceneStore';
import { sessionStore } from '@/shared/stores/sessionStore';

/** Tempo para ler uma frase: a digitação e mais uma folga. */
const readingTime = (text: string) => 1100 + text.length * 58;

class Skipped extends Error {}

/**
 * Dirige uma cutscene: espera, legenda e movimento, um depois do outro. Se o jogador pular ou a
 * cena acabar, tudo o que estiver esperando é largado na hora.
 */
export class Director {
  private skip!: (reason: Skipped) => void;
  private readonly skipped = new Promise<never>((_, reject) => {
    this.skip = reject;
  });
  private readonly offSkip: () => void;

  constructor(private readonly scene: Phaser.Scene) {
    // Sem isto, pular antes da primeira espera seria um erro sem dono.
    this.skipped.catch(() => {});
    const stop = () => this.skip(new Skipped());
    this.offSkip = commands.on('cutscene:skip', stop);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, stop);
    scene.events.once(Phaser.Scenes.Events.DESTROY, stop);
  }

  /** Roda o roteiro com as barras na tela. Termina quando ele acaba ou é pulado. */
  async play(script: () => Promise<void>): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    cutsceneStore.setState({ active: true, subtitle: null, canSkip: true });
    try {
      await script();
    } catch (reason) {
      if (!(reason instanceof Skipped)) throw reason;
    } finally {
      this.offSkip();
      cutsceneStore.setState({ active: false, subtitle: null });
    }
  }

  wait(ms: number): Promise<void> {
    return this.until(new Promise((resolve) => this.scene.time.delayedCall(ms, resolve)));
  }

  /** Mostra uma frase pelo tempo de ler. */
  async say(subtitle: Subtitle, extraMs = 0): Promise<void> {
    cutsceneStore.setState({ subtitle });
    await this.wait(readingTime(subtitle.text) + extraMs);
    cutsceneStore.setState({ subtitle: null });
  }

  /** Move coisas e espera chegarem. */
  move(config: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return this.until(
      new Promise((resolve) => this.scene.tweens.add({ ...config, onComplete: () => resolve() })),
    );
  }

  fade(to: 'in' | 'out', ms: number, [r, g, b]: readonly [number, number, number]): Promise<void> {
    const camera = this.scene.cameras.main;
    if (to === 'in') camera.fadeIn(ms, r, g, b);
    else camera.fadeOut(ms, r, g, b);
    return this.wait(ms);
  }

  private until<T>(work: Promise<T>): Promise<T> {
    const result = Promise.race([work, this.skipped]);
    // Movimentos de fundo não têm quem os espere, e pular não é um erro para eles.
    result.catch(() => {});
    return result;
  }
}
