import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useStore } from 'zustand';
import { filterName, finishName, MAX_NAME_LENGTH } from '@/core/character/name';
import { commands } from '@/shared/commands';
import { namePromptStore } from '@/shared/stores/namePromptStore';
import { isTouch } from '@/shared/stores/touchStore';
import { PixelButton } from '../components/PixelButton';
import './name.css';

export function NamePrompt() {
  const open = useStore(namePromptStore, (state) => state.open);
  return open && <NameForm />;
}

function NameForm() {
  const [name, setName] = useState('');
  const fieldRef = useRef<HTMLInputElement>(null);

  // Clicar fora tiraria o foco, e as letras não iriam para lugar nenhum.
  useEffect(() => {
    const returnToField = ({ target }: Event) => {
      const isButton = target instanceof Element && target.closest('button');
      // No celular, tocar fora é o jeito de fechar o teclado.
      if (!isButton && !isTouch()) fieldRef.current?.focus();
    };
    window.addEventListener('click', returnToField);
    window.addEventListener('keydown', returnToField, true);
    return () => {
      window.removeEventListener('click', returnToField);
      window.removeEventListener('keydown', returnToField, true);
    };
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    commands.emit('name:confirm', name);
  };

  return (
    <form className="name-prompt" onSubmit={submit}>
      <label htmlFor="player-name">Qual é o seu nome?</label>
      <input
        ref={fieldRef}
        id="player-name"
        value={name}
        onChange={(event) => setName(filterName(event.target.value))}
        autoComplete="off"
        spellCheck={false}
        // O campo é a única coisa na tela, e quem joga está com as mãos no teclado.
        // biome-ignore lint/a11y/noAutofocus: ver acima
        autoFocus
      />
      <span className="name-count">
        {name.length}/{MAX_NAME_LENGTH}
      </span>
      <PixelButton submit disabled={!finishName(name)}>
        Confirmar
      </PixelButton>
    </form>
  );
}
