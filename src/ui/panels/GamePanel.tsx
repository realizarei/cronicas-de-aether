import { type ReactNode, useState } from 'react';
import { useStore } from 'zustand';
import { type Donation, GAME, KYLURI, NEXT_UPDATE } from '@/content/credits';
import { commands } from '@/shared/commands';
import { type PanelId, panelStore } from '@/shared/stores/panelStore';
import { ButtonMenu } from '../components/ButtonMenu';
import { PixelButton } from '../components/PixelButton';
import './gamePanel.css';
import { Bag } from './Bag';
import { PauseMenu } from './PauseMenu';

const close = () => commands.emit('panel:close', undefined);
const visit = (url: string) => window.open(url, '_blank', 'noopener');

const PANELS: Record<PanelId, ReactNode> = {
  ending: <Ending />,
  support: <Support />,
  pause: <PauseMenu />,
  nothing: <Nothing />,
  cake: <Bag onClose={() => {}} isLast />,
};

/** Painéis que cobrem o jogo: o fim do que já existe, o apoio ao autor e a pausa. */
export function GamePanel() {
  const panel = useStore(panelStore, (state) => state.panel);
  if (!panel) return null;
  return (
    <section className="game-panel" data-panel={panel} aria-label="Aviso">
      <div className="game-panel-box">{PANELS[panel]}</div>
    </section>
  );
}

/** O prêmio de Umbravel. A frase demora, para o vazio vir primeiro. */
function Nothing() {
  return (
    <>
      <h2>Recompensa</h2>
      <div className="game-panel-nothing">
        <p>Não há nada aqui.</p>
      </div>
      <ButtonMenu label="Recompensa" className="game-panel-menu">
        <PixelButton onClick={close}>Fechar</PixelButton>
      </ButtonMenu>
    </>
  );
}

function Ending() {
  const [supporting, setSupporting] = useState(false);
  const { title, lines } = NEXT_UPDATE;
  if (supporting) return <Support />;
  return (
    <>
      <h2>{title}</h2>
      {lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
      <ButtonMenu label={title} className="game-panel-menu ending-menu">
        <PixelButton onClick={close}>Seguir explorando</PixelButton>
        <PixelButton onClick={() => setSupporting(true)}>Apoiar o autor</PixelButton>
        <PixelButton onClick={() => visit(KYLURI.page)}>Conhecer a {KYLURI.name}</PixelButton>
        {GAME.discordInvite && (
          <PixelButton onClick={() => visit(GAME.discordInvite)}>Entrar no Discord</PixelButton>
        )}
      </ButtonMenu>
    </>
  );
}

function Support() {
  const [message, setMessage] = useState('Obrigado por jogar! Apoiar é opcional e ajuda muito.');

  const give = async ({ url, pix }: Donation) => {
    if (url) visit(url);
    if (!pix) return;
    try {
      await navigator.clipboard.writeText(pix);
      setMessage('Chave Pix copiada! É só colar no app do seu banco.');
    } catch {
      setMessage(`Chave Pix: ${pix}`);
    }
  };

  return (
    <>
      <h2>Apoie {GAME.author}</h2>
      <p>
        {GAME.about} No Discord: {GAME.discord}
      </p>
      <p role="status">{message}</p>
      <ButtonMenu label="Apoio" className="game-panel-menu">
        {GAME.donations.map((donation) => (
          <PixelButton key={donation.label} onClick={() => void give(donation)}>
            {donation.label}
          </PixelButton>
        ))}
        {GAME.discordInvite && (
          <PixelButton onClick={() => visit(GAME.discordInvite)}>Entrar no Discord</PixelButton>
        )}
        <PixelButton onClick={() => visit(GAME.page)}>Dar uma estrela no GitHub</PixelButton>
        <PixelButton onClick={close}>Voltar ao jogo</PixelButton>
      </ButtonMenu>
    </>
  );
}
