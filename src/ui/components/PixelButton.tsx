import type { ButtonHTMLAttributes } from 'react';
import { playSound } from '@/shared/audio/playSound';
import './pixelButton.css';

interface PixelButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'className'> {
  /** Envia o formulário em volta. */
  submit?: boolean;
}

/** Botão padrão da interface. Dentro de um ButtonMenu, o selecionado fica dourado. */
export function PixelButton({ submit = false, onClick, ...props }: PixelButtonProps) {
  return (
    <button
      {...props}
      type={submit ? 'submit' : 'button'}
      className="pixel-button"
      onClick={(event) => {
        playSound('click');
        onClick?.(event);
      }}
    />
  );
}
