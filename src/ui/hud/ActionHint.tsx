import { useStore } from 'zustand';
import { commands } from '@/shared/commands';
import { interactionStore } from '@/shared/stores/interactionStore';
import { KeyCap } from '../components/KeyCap';
import { useActionKey, WORLD_KEYS } from '../components/useActionKey';
import './actionHint.css';

/** Aviso do que a tecla de ação faz quando há algo ao alcance. */
export function ActionHint() {
  const label = useStore(interactionStore, (state) => state.label);
  return label && <ActionHintButton label={label} />;
}

const interact = () => commands.emit('interact', undefined);

function ActionHintButton({ label }: { label: string }) {
  useActionKey(interact, WORLD_KEYS);
  return (
    <button type="button" className="action-hint" onClick={interact}>
      <KeyCap action="act" /> {label}
    </button>
  );
}
