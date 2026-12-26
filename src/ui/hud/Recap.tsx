import { useEffect } from 'react';
import { useStore } from 'zustand';
import { isNotebookLost, notebookLines } from '@/content/dialogues/notebook';
import { recapStore } from '@/shared/stores/recapStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { useNotebook } from '../panels/Notebook';

const SHOWN_MS = 9000;

/** Ao continuar um jogo salvo, a última coisa que a Naya anotou. */
export function Recap() {
  const isDue = useStore(recapStore, (state) => state.isDue);
  const isPlaying = useStore(sessionStore, ({ phase }) => phase === 'playing');
  return isDue && isPlaying && <Card />;
}

function Card() {
  const { entries, progress } = useNotebook();
  useEffect(() => {
    const timer = setTimeout(() => recapStore.setState({ isDue: false }), SHOWN_MS);
    return () => clearTimeout(timer);
  }, []);
  const last = entries.at(-1);
  if (!last || isNotebookLost(progress)) return null;
  return (
    <aside className="recap" role="status">
      <strong>{notebookLines.recap}</strong>
      {last.correction ?? last.text}
    </aside>
  );
}
