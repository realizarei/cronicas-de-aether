import { sameKey } from '@/core/input/keys';
import { touchInput } from '@/shared/touchInput';

/** Situações em que o navegador pode engolir a soltura de uma tecla. */
const LOST_FOCUS = ['blur', 'contextmenu', 'visibilitychange', 'fullscreenchange'];

const isTyping = (target: EventTarget | null) =>
  typeof HTMLElement !== 'undefined' &&
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

/**
 * Teclas seguradas agora, pela posição no teclado. Solta tudo quando o jogo pode ter perdido a
 * soltura de uma delas: sem isso o personagem continuaria andando sozinho.
 */
export class HeldKeys {
  private readonly held = new Set<string>();
  /** Apertadas desde a última leitura, mesmo que já soltas. */
  private readonly fresh = new Set<string>();

  constructor(private readonly target: EventTarget) {
    // Na captura, para nenhum outro ouvinte conseguir esconder o evento.
    target.addEventListener('keydown', this.press, true);
    target.addEventListener('keyup', this.lift, true);
    target.addEventListener('mousedown', this.click, true);
    target.addEventListener('mouseup', this.unclick, true);
    for (const type of LOST_FOCUS) target.addEventListener(type, this.clear, true);
  }

  has(...codes: string[]): boolean {
    return codes.some((code) => this.held.has(code) || touchInput.keys.has(code));
  }

  /** Verdadeiro uma vez por aperto. */
  take(...codes: string[]): boolean {
    // Todas são lidas, para nenhuma ficar guardada para depois.
    return codes.filter((code) => this.fresh.delete(code)).length > 0;
  }

  /** Esquece o que foi apertado enquanto ninguém lia, como na pausa. */
  forget(): void {
    this.fresh.clear();
  }

  destroy(): void {
    this.clear();
    this.target.removeEventListener('keydown', this.press, true);
    this.target.removeEventListener('keyup', this.lift, true);
    this.target.removeEventListener('mousedown', this.click, true);
    this.target.removeEventListener('mouseup', this.unclick, true);
    for (const type of LOST_FOCUS) this.target.removeEventListener(type, this.clear, true);
  }

  private readonly press = (event: Event) => {
    const { code: raw, ctrlKey, altKey, metaKey, repeat } = event as KeyboardEvent;
    const code = sameKey(raw);
    // Atalhos do navegador e do sistema costumam ficar com a soltura para eles.
    if (ctrlKey || altKey || metaKey) this.clear();
    else if (!isTyping(event.target)) {
      this.held.add(code);
      if (!repeat) this.fresh.add(code);
    }
  };

  /** Só o que começou em cima do jogo: clique num botão da tela não é golpe. */
  private readonly click = (event: Event) => {
    if (!(event.target instanceof HTMLCanvasElement)) return;
    const code = `Mouse${(event as MouseEvent).button}`;
    this.held.add(code);
    this.fresh.add(code);
  };

  private readonly unclick = (event: Event) => {
    this.held.delete(`Mouse${(event as MouseEvent).button}`);
  };

  private readonly lift = (event: Event) => {
    const { code } = event as KeyboardEvent;
    if (/^(Meta|Alt|Control)/.test(code)) this.clear();
    else this.held.delete(sameKey(code));
  };

  private readonly clear = (event?: Event) => {
    // O menu do botão direito não chegou a abrir: nenhuma soltura se perdeu.
    if (event?.type === 'contextmenu' && event.defaultPrevented) return;
    this.held.clear();
    this.fresh.clear();
  };
}
