import { useStore } from 'zustand';
import { guideName, guides } from '@/content/guides';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { playerStore } from '@/shared/stores/playerStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import './scoreBoard.css';

/** O placar do guia. Ele rouba na conta. Some quando os dois brigam. */
export function ScoreBoard() {
  const { guide, isSulking, night, dream, ...real } = useStore(progressStore);
  const area = useStore(sessionStore, (state) => state.area);
  // No sonho a conta é outra, e anda.
  const dreamt = area === 'Soníria' ? dream : null;
  const guidePoints = dreamt?.guide ?? real.guidePoints;
  const heroPoints = dreamt?.hero ?? real.heroPoints;
  const name = useStore(playerStore, (state) => state.name);
  const phase = useStore(sessionStore, (state) => state.phase);
  const kind = guides.find(({ id }) => id === guide);
  const isCinema = useStore(cutsceneStore, ({ active }) => active);
  if (isCinema || !kind || isSulking || guidePoints + heroPoints === 0) return null;
  if (phase !== 'playing' && phase !== 'cutscene') return null;
  return (
    <p className="score-board" data-frozen={!dreamt && (night === 'lost' || night === 'after')}>
      {guideName(kind)} <b key={`g${guidePoints}`}>{guidePoints}</b>
      <i>x</i>
      <b key={`h${heroPoints}`}>{heroPoints}</b> {name}
    </p>
  );
}
