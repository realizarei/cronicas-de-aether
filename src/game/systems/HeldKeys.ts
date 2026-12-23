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

  constructor(private readonly target: EventTarget) {
    // Na captura, para nenhum outro ouvinte conseguir esconder o evento.
    target.addEventListener('keydown', this.press, true);
    target.addEventListener('keyup', this.lift, true);
    for (const type of LOST_FOCUS) target.addEventListener(type, this.clear, true);
  }

  has(...codes: string[]): boolean {
    return codes.some((code) => this.held.has(code) || touchInput.keys.has(code));
  }

  destroy(): void {
    this.clear();
    this.target.removeEventListener('keydown', this.press, true);
    this.target.removeEventListener('keyup', this.lift, true);
    for (const type of LOST_FOCUS) this.target.removeEventListener(type, this.clear, true);
  }

  private readonly press = (event: Event) => {
    const { code, ctrlKey, altKey, metaKey } = event as KeyboardEvent;
    // Atalhos do navegador e do sistema costumam ficar com a soltura para eles.
    if (ctrlKey || altKey || metaKey) this.clear();
    else if (!isTyping(event.target)) this.held.add(code);
  };

  private readonly lift = (event: Event) => {
    const { code } = event as KeyboardEvent;
    if (/^(Meta|Alt|Control)/.test(code)) this.clear();
    else this.held.delete(code);
  };

  private readonly clear = (event?: Event) => {
    // O menu do botão direito não chegou a abrir: nenhuma soltura se perdeu.
    if (event?.type === 'contextmenu' && event.defaultPrevented) return;
    this.held.clear();
  };
}
