import { useState } from 'react';
import { useStore } from 'zustand';
import { GAME } from '@/content/credits';
import { commands } from '@/shared/commands';
import { playerStore } from '@/shared/stores/playerStore';
import { saveStore } from '@/shared/stores/saveStore';
import { ButtonMenu } from '../components/ButtonMenu';
import { PixelButton } from '../components/PixelButton';
import { useCloseKey } from '../components/useCloseKey';
import { LookEditor } from '../look/LookEditor';
import { SettingsMenu } from '../settings/SettingsMenu';
import { downloadSave } from '../title/saveFile';
import { useTouch } from '../touch/useTouch';
import { Bag } from './Bag';

const CONTROLS: readonly (readonly [string, string])[] = [
  ['WASD ou setas', 'andar'],
  ['Mouse', 'mirar e atacar'],
  ['Botão direito', 'golpe pesado: segure e solte'],
  ['Espaço', 'rolar, sem levar dano'],
  ['C', 'pular. Atacar no ar bate no chão'],
  ['Segurar C', 'planar'],
  ['Q, R, T e G', 'habilidades'],
  ['Z', 'voltar 2 s, contra chefes'],
  ['X', 'chamar o reflexo'],
  ['E', 'conversar e interagir'],
  ['Esc ou P', 'pausar'],
];

const TOUCH_CONTROLS: typeof CONTROLS = [
  ['Lado esquerdo', 'arraste para andar'],
  ['Botão grande', 'atacar, com mira automática'],
  ['Arrastar o grande', 'mirar você mesmo'],
  ['Punho', 'golpe pesado: segure e solte'],
  ['Seta que gira', 'rolar, sem levar dano'],
  ['Seta para cima', 'pular. Atacar no ar bate no chão'],
  ['Segurar a seta para cima', 'planar'],
  ['Faísca, estrela, pedra e chama', 'habilidades'],
  ['Relógio no alto', 'voltar 2 s, contra chefes'],
  ['Espelho no alto', 'chamar o reflexo'],
  ['Balão embaixo', 'conversar e interagir'],
];

const resume = () => commands.emit('panel:close', undefined);

/** O jogo parado: aparência, opções, controles, save e a saída para o menu. */
export function PauseMenu() {
  const [page, setPage] = useState<'main' | 'bag' | 'settings' | 'controls' | 'look'>('main');
  const back = () => setPage('main');
  if (page === 'settings') return <SettingsMenu onClose={back} />;
  if (page === 'look')
    return (
      <LookEditor
        onCancel={back}
        onDone={(look) => {
          playerStore.setState({ look });
          commands.emit('look:changed', undefined);
          resume();
        }}
      />
    );
  if (page === 'bag') return <Bag onClose={back} />;
  if (page === 'controls') return <Controls onClose={back} />;
  return <Main onOpen={setPage} />;
}

function Main({ onOpen }: { onOpen: (page: 'bag' | 'settings' | 'controls' | 'look') => void }) {
  const save = useStore(saveStore, (state) => state.save);
  const [message, setMessage] = useState('O jogo salva sozinho o tempo todo.');
  useCloseKey(resume);
  return (
    <>
      <h2>Pausa</h2>
      <p role="status">{message}</p>
      <ButtonMenu label="Pausa" className="game-panel-menu pause-main">
        <PixelButton onClick={resume}>Continuar</PixelButton>
        <PixelButton onClick={() => onOpen('bag')}>Mochila</PixelButton>
        <PixelButton onClick={() => onOpen('look')}>Aparência</PixelButton>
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
