interface LockableOrientation {
  lock?: (orientation: 'landscape') => Promise<void>;
}

/** Só o Android deixa a página ocupar a tela e deitar o jogo. No iPhone, a pessoa gira. */
export const canGoFullscreen = () => document.fullscreenEnabled === true;

/** Tela cheia e deitada. Chame dentro de um toque, senão o navegador recusa. */
export async function goLandscape(): Promise<void> {
  if (!canGoFullscreen()) return;
  try {
    if (!document.fullscreenElement)
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    await (screen.orientation as LockableOrientation | undefined)?.lock?.('landscape');
  } catch {
    // Recusou: o jogo continua no tamanho da aba, e o aviso de girar segue valendo.
  }
}
