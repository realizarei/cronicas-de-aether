import { type ReactNode, type SyntheticEvent, useEffect, useRef } from 'react';
import { playSound } from '@/shared/audio/playSound';

interface ButtonMenuProps {
  label: string;
  className?: string;
  /** Qual botão começa selecionado, contando só os habilitados. */
  initial?: number;
  children: ReactNode;
}

const STEPS: Record<string, number> = {
  ArrowDown: 1,
  KeyS: 1,
  ArrowUp: -1,
  KeyW: -1,
  ArrowRight: 1,
  ArrowLeft: -1,
};

/**
 * Lista de botões navegável por mouse, setas ou W e S, com sempre um item selecionado.
 * A seleção fica em `data-selected`, porque `:focus` some quando a janela perde o foco.
 */
export function ButtonMenu({ label, className, initial = 0, children }: ButtonMenuProps) {
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const enabledButtons = () => [...nav.querySelectorAll<HTMLButtonElement>('button:enabled')];
    selectButton(nav, enabledButtons()[initial]);

    const onKeyDown = (event: KeyboardEvent) => {
      const buttons = enabledButtons();
      const current = buttons.findIndex((button) => 'selected' in button.dataset);
      const step = STEPS[event.code];
      if (step) {
        event.preventDefault();
        // Só o teclado puxa a rolagem até o botão: quem abre ou toca começa de onde está.
        selectButton(nav, buttons[(current + step + buttons.length) % buttons.length], true);
      } else if (event.code === 'Enter' && !nav.contains(document.activeElement)) {
        // Com o foco dentro do menu, o próprio navegador já aciona o botão.
        buttons[current]?.click();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [initial]);

  const selectFromEvent = (event: SyntheticEvent<HTMLElement>) => {
    const button = (event.target as HTMLElement).closest('button');
    if (button && !button.disabled) selectButton(event.currentTarget, button);
  };

  return (
    <nav
      ref={navRef}
      aria-label={label}
      className={className}
      onFocus={selectFromEvent}
      onPointerOver={selectFromEvent}
    >
      {children}
    </nav>
  );
}

function selectButton(
  nav: HTMLElement,
  button: HTMLButtonElement | undefined,
  scroll = false,
): void {
  if (!button) return;
  for (const other of nav.querySelectorAll<HTMLElement>('[data-selected]')) {
    if (other !== button) delete other.dataset.selected;
  }
  if (!('selected' in button.dataset)) playSound('select');
  button.dataset.selected = '';
  if (document.activeElement !== button) button.focus({ preventScroll: !scroll });
}
