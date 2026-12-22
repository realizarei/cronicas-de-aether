import type { ReactNode } from 'react';
import { useActionKey } from './useActionKey';
import './actionPanel.css';

interface ActionPanelProps {
  title: string;
  /** Texto ao lado da tecla E; sem ele, só a tecla aparece. */
  actionLabel?: string;
  ready?: boolean;
  onAction: () => void;
  children: ReactNode;
}

/** Caixa na base da tela com uma ação, por clique ou tecla. */
export function ActionPanel({
  title,
  actionLabel,
  ready = true,
  onAction,
  children,
}: ActionPanelProps) {
  useActionKey(onAction);
  return (
    <button type="button" className="action-panel" onClick={onAction}>
      <span className="action-panel-title">{title}</span>
      <span className="action-panel-text">{children}</span>
      <span className="action-panel-key" data-ready={ready}>
        {actionLabel && <span className="action-panel-label">{actionLabel} </span>}E
      </span>
    </button>
  );
}
