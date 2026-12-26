import { useEffect, useRef } from 'react';
import { useStore } from 'zustand';
import {
  type Entry,
  isNotebookLost,
  isNotebookPerfect,
  notebookLines,
  notebookOf,
  WAITERS,
} from '@/content/dialogues/notebook';
import { guideName, guides } from '@/content/guides';
import { assetUrl } from '@/shared/assetUrl';
import { playerStore } from '@/shared/stores/playerStore';
import { type ProgressState, progressStore } from '@/shared/stores/progressStore';
import { ButtonMenu } from '../components/ButtonMenu';
import { PixelButton } from '../components/PixelButton';
import { useCloseKey } from '../components/useCloseKey';
import './notebook.css';

/** Troca os nomes deste jogador no que ela escreveu. */
export function useNotebook(): { entries: Entry[]; progress: ProgressState } {
  const progress = useStore(progressStore);
  const name = useStore(playerStore, (state) => state.name) ?? 'Você';
  const kind = guides.find(({ id }) => id === progress.guide) ?? guides[0];
  const fill = (text: string) =>
    text.replaceAll('{nome}', name).replaceAll('{guia}', kind ? guideName(kind) : 'guia');
  const entries = notebookOf(progress).map(({ text, correction }) => ({
    text: fill(text),
    ...(correction ? { correction: fill(correction) } : {}),
  }));
  return { entries, progress };
}

/** O que a gente acha que sabe. O que caiu fica riscado. */
export function Notebook({ onClose }: { onClose: () => void }) {
  const { entries, progress } = useNotebook();
  const pageRef = useRef<HTMLDivElement>(null);
  useCloseKey(onClose);
  // Abre na página mais nova.
  useEffect(() => {
    pageRef.current?.scrollTo(0, pageRef.current.scrollHeight);
  }, []);
  const { promised, kept, gone } = progress;
  const waiting = promised.filter((id) => WAITERS[id] && !kept.includes(id) && !gone.includes(id));
  const isPerfect = isNotebookPerfect(progress);
  const isLost = isNotebookLost(progress);
  return (
    <>
      <h2>{notebookLines.title}</h2>
      <div className="notebook" data-perfect={isPerfect} ref={pageRef}>
        {isLost && <p className="notebook-lost">{notebookLines.lost}</p>}
        {!isLost && entries.length === 0 && <p>{notebookLines.empty}</p>}
        {!isLost && (
          <ul>
            {entries.map(({ text, correction }) => (
              <li key={text}>
                {correction ? <s>{text}</s> : text}
                {correction && <em>{correction}</em>}
              </li>
            ))}
          </ul>
        )}
        {!isLost && !isPerfect && waiting.length > 0 && (
          <section>
            <strong>{notebookLines.waiting}</strong>
            {waiting.map((id) => (
              <span key={id}>{WAITERS[id]}</span>
            ))}
          </section>
        )}
        {!isLost && !isPerfect && <img src={assetUrl('assets/beast/fish.png')} alt="" />}
      </div>
      <ButtonMenu label={notebookLines.title} className="game-panel-menu">
        <PixelButton onClick={onClose}>Voltar</PixelButton>
      </ButtonMenu>
    </>
  );
}
