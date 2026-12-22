import { useEffect } from 'react';
import { ButtonMenu } from '../components/ButtonMenu';
import { PixelButton } from '../components/PixelButton';

interface ConfirmMenuProps {
  text: string;
  confirm: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Pergunta antes de algo sem volta. O botão seguro começa selecionado e fica embaixo, onde o
 * cursor está depois de clicar no menu, para um clique duplo não confirmar sem querer.
 */
export function ConfirmMenu({ text, confirm, onConfirm, onCancel }: ConfirmMenuProps) {
  useEffect(() => {
    const cancelOnEscape = (event: KeyboardEvent) => {
      if (event.code === 'Escape') onCancel();
    };
    window.addEventListener('keydown', cancelOnEscape);
    return () => window.removeEventListener('keydown', cancelOnEscape);
  }, [onCancel]);

  return (
    <>
      <p className="title-question">{text}</p>
      <ButtonMenu label={text} className="title-menu" initial={1}>
        <PixelButton onClick={onConfirm}>{confirm}</PixelButton>
        <PixelButton onClick={onCancel}>Não, voltar</PixelButton>
      </ButtonMenu>
    </>
  );
}
