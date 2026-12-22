import type * as Phaser from 'phaser';
import { guideCheer, guideTips } from '@/content/dialogues/guide';
import { guideName, guides } from '@/content/guides';
import type { Point } from '@/core/movement/ellipse';
import { guideStore } from '@/shared/stores/guideStore';
import { heroStore } from '@/shared/stores/heroStore';
import { progressStore } from '@/shared/stores/progressStore';
import { heroClass } from '../combat/heroVitals';
import { Guide } from '../entities/Guide';
import { fillNames } from './fillNames';

const FIRST_TIP_MS = 1100;
const PAUSE_MS = 2600;
const readingTime = (text: string) => 2600 + text.length * 62;

/** Dicas já ditas a este personagem desde que o jogo abriu. */
let said = new Set<string>();

/** Um personagem novo ouve tudo de novo. */
export function forgetTips(): void {
  said = new Set();
}

/** O guia dentro de uma cena: anda junto, aponta o caminho e dá as dicas da hora. */
export class Companion {
  readonly guide: Guide;
  readonly name: string;
  private wait = FIRST_TIP_MS;
  private talking = 0;
  private away = false;

  /** Devolve nada se o jogador não tem guia ou já se despediu dele. */
  static create(scene: Phaser.Scene, hero: Point): Companion | undefined {
    const { guide, king } = progressStore.getState();
    const kind = guides.find(({ id }) => id === guide);
    return kind && king !== 'defeated' ? new Companion(scene, hero, kind) : undefined;
  }

  private constructor(
    private readonly scene: Phaser.Scene,
    hero: Point,
    readonly kind: (typeof guides)[number],
  ) {
    this.name = guideName(kind);
    this.guide = new Guide(scene, kind, hero);
  }

  /** `playing` é falso nas conversas e cenas, em que ele acompanha calado. */
  update(deltaMs: number, hero: Point, playing: boolean, target?: Point): void {
    if (this.away) {
      this.fadeTalk(deltaMs);
      return;
    }
    this.guide.update(deltaMs, hero, playing ? target : undefined);
    if (!playing) {
      this.hush();
      return;
    }
    this.fadeTalk(deltaMs);
    if (this.talking > 0) return;
    this.wait -= deltaMs;
    if (this.wait <= 0) this.tip();
  }

  /** Sai de perto durante a luta, mas não sem torcer. */
  stepAside(): void {
    this.away = true;
    this.guide.setVisible(false);
    this.say(guideCheer);
  }

  hush(): void {
    this.talking = 0;
    if (guideStore.getState().text) guideStore.setState({ text: null });
  }

  private tip(): void {
    const { health, maxHealth } = heroStore.getState();
    const moment = {
      area: this.scene.scene.key,
      progress: progressStore.getState(),
      health: health / Math.max(1, maxHealth),
      melee: heroClass().attack.kind === 'melee',
    };
    const tip = guideTips.find(({ id, when }) => !said.has(id) && when(moment));
    if (!tip) return;
    said.add(tip.id);
    // As duas versões da dica do Rei são a mesma dica.
    if (tip.id === 'rei-de-perto') said.add('rei');
    this.say(tip.text);
  }

  private say(text: string): void {
    const line = fillNames(text);
    this.talking = readingTime(line);
    this.wait = PAUSE_MS;
    guideStore.setState(({ id }) => ({
      id: id + 1,
      name: this.name,
      row: guides.indexOf(this.kind),
      text: line,
    }));
  }

  private fadeTalk(deltaMs: number): void {
    if (this.talking <= 0) return;
    this.talking -= deltaMs;
    if (this.talking <= 0) this.hush();
  }
}
