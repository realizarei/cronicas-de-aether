import { useStore } from 'zustand';
import { commands } from '@/shared/commands';
import { wardrobeStore } from '@/shared/stores/wardrobeStore';
import { LookEditor } from './LookEditor';

/** A aparência na criação do personagem, por cima do santuário. */
export function Wardrobe() {
  const open = useStore(wardrobeStore, (state) => state.open);
  if (!open) return null;
  return (
    <section className="game-panel" data-panel="pause" aria-label="Aparência">
      <div className="game-panel-box">
        <LookEditor onDone={(look) => commands.emit('look:done', look)} />
      </div>
    </section>
  );
}
