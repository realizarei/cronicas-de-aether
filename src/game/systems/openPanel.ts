import { commands } from '@/shared/commands';
import { type PanelId, panelStore } from '@/shared/stores/panelStore';
import { sessionStore } from '@/shared/stores/sessionStore';

/** Abre um painel por cima do jogo e espera o jogador fechar. */
export async function openPanel(panel: PanelId): Promise<void> {
  sessionStore.setState({ phase: 'cutscene' });
  panelStore.setState({ panel });
  await new Promise<void>((resolve) => {
    const off = commands.on('panel:close', () => {
      off();
      resolve();
    });
  });
  panelStore.setState({ panel: null });
  sessionStore.setState({ phase: 'playing' });
}
