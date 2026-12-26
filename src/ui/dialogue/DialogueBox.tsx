import { useStore } from 'zustand';
import { expressionOf } from '@/content/expressions';
import { nameAs } from '@/content/losses';
import type { DialogueLine } from '@/core/dialogue/types';
import { commands } from '@/shared/commands';
import { answerStore } from '@/shared/stores/answerStore';
import { dialogueStore } from '@/shared/stores/dialogueStore';
import { playerStore } from '@/shared/stores/playerStore';
import { progressStore } from '@/shared/stores/progressStore';
import { ActionPanel } from '../components/ActionPanel';
import { ButtonMenu } from '../components/ButtonMenu';
import { PixelButton } from '../components/PixelButton';
import { useDeviceText } from '../touch/useTouch';
import { hasPortrait, Portrait } from './Portrait';
import { useTypewriter } from './useTypewriter';
import './dialogue.css';

export function DialogueBox() {
  const line = useStore(dialogueStore, (state) => state.line);
  // A chave reinicia a digitação a cada fala.
  return line && <DialogueLineView key={line.text} line={line} />;
}

function DialogueLineView({ line }: { line: DialogueLine }) {
  const text = useDeviceText(line.text);
  const options = useStore(answerStore, (state) => state.options);
  const hero = useStore(playerStore, (state) => state.name);
  const cravings = useStore(progressStore, (state) => state.cravings);
  const forgotten = useStore(progressStore, (state) => state.forgotten);
  const [visible, showAll] = useTypewriter(text, line.speaker);
  const done = visible >= text.length;

  const advance = () => {
    if (!done) showAll();
    else if (!options) commands.emit('dialogue:advance', undefined);
  };

  return (
    <>
      <ActionPanel
        title={nameAs(line.speaker, cravings, forgotten)}
        ready={done && !options}
        face={
          hasPortrait(line.speaker, hero) && (
            <Portrait
              speaker={line.speaker}
              isStranger={forgotten.includes(line.speaker)}
              mood={expressionOf(line.text, hero ?? '')}
            />
          )
        }
        onAction={advance}
      >
        {/* O texto inteiro já ocupa seu espaço, para as palavras não pularem de linha. */}
        {text.slice(0, visible)}
        <span className="dialogue-hidden">{text.slice(visible)}</span>
      </ActionPanel>
      {done && options && <Answers options={options} />}
    </>
  );
}

/** As respostas, empilhadas acima da fala. */
function Answers({ options }: { options: readonly string[] }) {
  const isFading = useStore(answerStore, (state) => state.isFading);
  return (
    <ButtonMenu label="Respostas" className={`dialogue-answers ${isFading ? 'is-fading' : ''}`}>
      {options.map((option, index) => (
        <PixelButton
          key={option || index}
          onClick={() => commands.emit('answer:pick', index)}
          aria-label={option || 'Sem resposta'}
        >
          {isFading ? <span>{option}</span> : option}
        </PixelButton>
      ))}
    </ButtonMenu>
  );
}
