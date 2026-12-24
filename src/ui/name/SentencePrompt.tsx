import { type FormEvent, useState } from 'react';
import { useStore } from 'zustand';
import { commands } from '@/shared/commands';
import {
  finishSentence,
  MAX_SENTENCE_LENGTH,
  sentencePromptStore,
} from '@/shared/stores/sentencePromptStore';
import { PixelButton } from '../components/PixelButton';
import './name.css';

export function SentencePrompt() {
  const open = useStore(sentencePromptStore, (state) => state.open);
  return open && <SentenceForm />;
}

function SentenceForm() {
  const [sentence, setSentence] = useState('');
  const label = useStore(sentencePromptStore, (state) => state.label);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    commands.emit('sentence:confirm', sentence);
  };

  return (
    <form className="name-prompt sentence-prompt" onSubmit={submit}>
      <label htmlFor="hero-sentence">{label}</label>
      <input
        id="hero-sentence"
        value={sentence}
        maxLength={MAX_SENTENCE_LENGTH}
        onChange={(event) => setSentence(event.target.value)}
        // As teclas digitadas aqui não são comandos do jogo.
        onKeyDown={(event) => event.stopPropagation()}
        autoComplete="off"
        // O campo é a única coisa na tela, e quem joga está com as mãos no teclado.
        // biome-ignore lint/a11y/noAutofocus: ver acima
        autoFocus
      />
      <span className="name-count">
        {sentence.length}/{MAX_SENTENCE_LENGTH}
      </span>
      <PixelButton submit disabled={!finishSentence(sentence)}>
        Escrever
      </PixelButton>
    </form>
  );
}
