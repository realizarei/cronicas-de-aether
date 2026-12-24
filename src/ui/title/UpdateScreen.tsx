import { useState } from 'react';
import { BIG_UPDATE } from '@/content/credits';
import type { SaveData } from '@/shared/save';
import { ButtonMenu } from '../components/ButtonMenu';
import { PixelButton } from '../components/PixelButton';
import './kyluriScreen.css';
import './updateScreen.css';

const KEY = 'aether-update-seen';

/** Quem já respondeu ao aviso desta atualização não vê de novo. */
export function hasSeenUpdate(): boolean {
  try {
    return localStorage.getItem(KEY) === BIG_UPDATE.id;
  } catch {
    return false;
  }
}

export function markSeen(): void {
  try {
    localStorage.setItem(KEY, BIG_UPDATE.id);
  } catch {
    // Sem armazenamento, o aviso só volta na próxima vez.
  }
}

interface UpdateScreenProps {
  save: SaveData;
  onKeep: () => void;
  onReset: () => void;
}

/** Depois da apresentação: conta que tudo mudou e recomenda recomeçar. Quem decide é o jogador. */
export function UpdateScreen({ save, onKeep, onReset }: UpdateScreenProps) {
  const [isAsking, setIsAsking] = useState(false);
  // Qualquer clique já conta, mesmo que a pessoa feche a página antes de decidir.
  const answer = (next: () => void) => () => {
    markSeen();
    next();
  };
  return (
    <section className="kyluri update" aria-label={BIG_UPDATE.title}>
      <h1 className="update-title">{BIG_UPDATE.title}</h1>
      {isAsking ? (
        <>
          <p className="update-text">
            Apagar {save.name}, nível {save.level}? Não tem como voltar atrás.
          </p>
          <ButtonMenu key="ask" label="Apagar o progresso?" className="kyluri-menu" initial={1}>
            <PixelButton onClick={answer(onReset)}>Sim, apagar</PixelButton>
            <PixelButton onClick={() => setIsAsking(false)}>Não, voltar</PixelButton>
          </ButtonMenu>
        </>
      ) : (
        <>
          {BIG_UPDATE.lines.map((line) => (
            <p key={line} className="update-text">
              {line}
            </p>
          ))}
          <ButtonMenu key="choose" label={BIG_UPDATE.title} className="kyluri-menu">
            <PixelButton onClick={answer(() => setIsAsking(true))}>Começar do zero</PixelButton>
            <PixelButton onClick={answer(onKeep)}>Manter meu progresso</PixelButton>
          </ButtonMenu>
        </>
      )}
    </section>
  );
}
