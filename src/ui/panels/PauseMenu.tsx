import { useEffect, useState } from 'react';
import { useStore } from 'zustand';
import { GAME } from '@/content/credits';
import { commands } from '@/shared/commands';
import { saveStore } from '@/shared/stores/saveStore';
import { ButtonMenu } from '../components/ButtonMenu';
import { PixelButton } from '../components/PixelButton';
import { SettingsMenu } from '../title/SettingsMenu';
import { downloadSave } from '../title/saveFile';
import { useTouch } from '../touch/useTouch';

const CONTROLS: readonly (readonly [string, string])[] = [
  ['WASD ou setas', 'andar'],
  ['Mouse', 'mirar e atacar'],
  ['Espaço', 'rolar, sem levar dano'],
  ['Q e R', 'habilidades'],
  ['E', 'conversar e interagir'],
  ['Esc ou P', 'pausar'],
];

const TOUCH_CONTROLS: typeof CONTROLS = [
  ['Lado esquerdo', 'arraste para andar'],
  ['Botão grande', 'atacar, com mira automática'],
  ['Arrastar o grande', 'mirar você mesmo'],
  ['Seta que gira', 'rolar, sem levar dano'],
  ['Faísca e estrela', 'habilidades'],
  ['Balão embaixo', 'conversar e interagir'],
];

const resume = () => commands.emit('panel:close', undefined);

/** Fecha com Esc ou P, como se abriu. */
function useCloseKey(close: () => void): void {
  useEffect(() => {
    const onKeyDown = ({ code }: KeyboardEvent) => {
      if (code === 'Escape' || code === 'KeyP') close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [close]);
}

/** O jogo parado: volume, controles, save e a saída para o menu. */
export function PauseMenu() {
  const [page, setPage] = useState<'main' | 'settings' | 'controls'>('main');
  const back = () => setPage('main');
  if (page === 'settings')
    return (
      <>
        <h2>Configurações</h2>
        <SettingsMenu onClose={back} className="game-panel-menu" />
      </>
    );
  if (page === 'controls') return <Controls onClose={back} />;
  return <Main onOpen={setPage} />;
}

function Main({ onOpen }: { onOpen: (page: 'settings' | 'controls') => void }) {
  const save = useStore(saveStore, (state) => state.save);
  const [message, setMessage] = useState('O jogo salva sozinho o tempo todo.');
  useCloseKey(resume);
  return (
    <>
      <h2>Pausa</h2>
      <p role="status">{message}</p>
      <ButtonMenu label="Pausa" className="game-panel-menu">
        <PixelButton onClick={resume}>Continuar</PixelButton>
        <PixelButton onClick={() => onOpen('settings')}>Configurações</PixelButton>
        <PixelButton onClick={() => onOpen('controls')}>Controles</PixelButton>
        <PixelButton
          disabled={!save}
          onClick={() => {
            if (!save) return;
            downloadSave(save);
            setMessage('Save exportado! Guarde bem o arquivo.');
          }}
        >
          Exportar save
        </PixelButton>
        <PixelButton onClick={() => window.open(GAME.discordInvite, '_blank', 'noopener')}>
          Discord
        </PixelButton>
        <PixelButton onClick={() => commands.emit('game:quit', undefined)}>
          Sair para o menu
        </PixelButton>
      </ButtonMenu>
    </>
  );
}

function Controls({ onClose }: { onClose: () => void }) {
  const touch = useTouch();
  useCloseKey(onClose);
  return (
    <>
      <h2>Controles</h2>
      <dl className="pause-controls">
        {(touch ? TOUCH_CONTROLS : CONTROLS).map(([key, use]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{use}</dd>
          </div>
        ))}
      </dl>
      <ButtonMenu label="Controles" className="game-panel-menu">
        <PixelButton onClick={onClose}>Voltar</PixelButton>
      </ButtonMenu>
    </>
  );
}
