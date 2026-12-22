import { useStore } from 'zustand';
import type { DialogueLine } from '@/core/dialogue/types';
import { commands } from '@/shared/commands';
import { dialogueStore } from '@/shared/stores/dialogueStore';
import { ActionPanel } from '../components/ActionPanel';
import { useTypewriter } from './useTypewriter';
import './dialogue.css';

export function DialogueBox() {
  const line = useStore(dialogueStore, (state) => state.line);
  // A chave reinicia a digitação a cada fala.
  return line && <DialogueLineView key={line.text} line={line} />;
}

function DialogueLineView({ line }: { line: DialogueLine }) {
  const [visible, showAll] = useTypewriter(line.text, line.speaker);
  const done = visible >= line.text.length;

  const advance = () => {
    if (done) commands.emit('dialogue:advance', undefined);
    else showAll();
  };

  return (
    <ActionPanel title={line.speaker} ready={done} onAction={advance}>
      {/* O texto inteiro já ocupa seu espaço, para as palavras não pularem de linha. */}
      {line.text.slice(0, visible)}
      <span className="dialogue-hidden">{line.text.slice(visible)}</span>
    </ActionPanel>
  );
}
