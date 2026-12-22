import { useState } from 'react';
import './touchNotice.css';

const isTouchOnly = () => window.matchMedia('(hover: none) and (pointer: coarse)').matches;

/** No celular não há teclado nem mouse: melhor avisar do que deixar a pessoa presa. */
export function TouchNotice() {
  const [isOpen, setIsOpen] = useState(isTouchOnly);
  const [isCopied, setIsCopied] = useState(false);
  if (!isOpen) return null;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: 'Crônicas de Aether', url });
      else {
        await navigator.clipboard.writeText(url);
        setIsCopied(true);
      }
    } catch {
      // Fechar a janela de compartilhar cai aqui, e não é um problema.
    }
  };

  return (
    <section className="touch-notice" aria-label="Aviso para celular">
      <h1>Crônicas de Aether</h1>
      <p>Este jogo precisa de teclado e mouse.</p>
      <p>Mande o link para o seu computador e jogue por lá. É de graça e não precisa instalar.</p>
      <button type="button" onClick={() => void share()}>
        {isCopied ? 'Link copiado!' : 'Mandar o link'}
      </button>
      <button type="button" className="touch-notice-skip" onClick={() => setIsOpen(false)}>
        Tenho teclado, quero entrar
      </button>
    </section>
  );
}
