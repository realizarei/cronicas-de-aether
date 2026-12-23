import { useCallback } from 'react';
import { useStore } from 'zustand';
import { commands } from '@/shared/commands';
import { choiceStore } from '@/shared/stores/choiceStore';
import { ActionPanel } from '../components/ActionPanel';
import './choice.css';

/** Descreve a escolha do altar ao lado do jogador e deixa escolhê-la. */
export function ChoicePanel() {
  const option = useStore(choiceStore, (state) => state.option);
  const confirm = useCallback(() => commands.emit('choice:confirm', undefined), []);
  if (!option) return null;
  return (
    <ActionPanel title={option.name} kind="choice" actionLabel="Escolher" onAction={confirm}>
      {option.description}
      <span className="choice-bonus">{option.effect}</span>
    </ActionPanel>
  );
}
