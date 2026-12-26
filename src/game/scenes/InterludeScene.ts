import * as Phaser from 'phaser';
import type { InterludeId } from '@/content/dialogues/interludes';
import { guideName, guides } from '@/content/guides';
import { cutMusic } from '@/shared/audio/music';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { BEAST_ART, loadBeastArt } from '../beast/art';
import { play } from '../beast/plays';
import { reveal } from '../beast/reveal';
import { Stage } from '../beast/Stage';
import { STALKER } from '../forest/Stalker';

export type InterludeRequest =
  | { id: InterludeId; next: string; data: object }
  /** No fim, tudo o que o jogador fez aparece de novo, com ele inteiro no quadro. */
  | { onEnd: () => void };

/** Um momento em que se controla alguma coisa enorme. O jogo não diz o quê. */
export class InterludeScene extends Phaser.Scene {
  constructor() {
    super('Interlude');
  }

  preload(): void {
    loadBeastArt(this, [...BEAST_ART]);
    if (!this.textures.exists(STALKER.key))
      this.load.spritesheet(STALKER.key, 'assets/devourer.png', STALKER);
  }

  create(request: InterludeRequest): void {
    sessionStore.setState({ phase: 'cutscene' });
    cutsceneStore.setState({ active: true, canSkip: false, subtitle: null });
    this.cameras.main.setBackgroundColor(0x06040a);
    const stage = new Stage(this);
    if ('onEnd' in request) void this.look(stage, request.onEnd);
    else void this.live(stage, request);
  }

  private async live(
    stage: Stage,
    { id, next, data }: Extract<InterludeRequest, { id: InterludeId }>,
  ): Promise<void> {
    cutMusic();
    const { sentence, guide } = progressStore.getState();
    const kind = guides.find((one) => one.id === guide) ?? guides[0];
    const done = await play(id, stage, { sentence, guide: kind ? guideName(kind) : '' });
    await stage.fadeOut(1400);
    const { beast } = progressStore.getState();
    progressStore.setState({ beast: { ...beast, ...done, seen: [...beast.seen, id] } });
    await stage.wait(700);
    this.scene.start(next, data);
  }

  private async look(stage: Stage, onEnd: () => void): Promise<void> {
    await reveal(stage, progressStore.getState());
    onEnd();
  }
}
