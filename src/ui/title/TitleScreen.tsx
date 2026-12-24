import { useState } from 'react';
import { useStore } from 'zustand';
import { GAME, KYLURI } from '@/content/credits';
import { assetUrl } from '@/shared/assetUrl';
import { commands } from '@/shared/commands';
import type { SaveData } from '@/shared/save';
import { eraseSave, saveStore, writeSave } from '@/shared/stores/saveStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { isTouch } from '@/shared/stores/touchStore';
import { ButtonMenu } from '../components/ButtonMenu';
import { PixelButton } from '../components/PixelButton';
import { SettingsMenu } from '../settings/SettingsMenu';
import { goLandscape } from '../touch/landscape';
import { ConfirmMenu } from './ConfirmMenu';
import { KyluriScreen } from './KyluriScreen';
import { SaveFileButtons } from './SaveFileButtons';
import './title.css';
import { hasSeenUpdate, markSeen, UpdateScreen } from './UpdateScreen';

/** No celular, começar também deita e enche a tela. */
const enter = (command: 'game:start' | 'game:continue') => {
  if (isTouch()) void goLandscape();
  commands.emit(command, undefined);
};
const start = () => enter('game:start');
const resume = () => enter('game:continue');

/** A apresentação aparece uma vez a cada vez que o jogo é aberto. */
let welcomed = false;

export function TitleScreen() {
  const [showKyluri, setShowKyluri] = useState(!welcomed);
  const [showUpdate, setShowUpdate] = useState(() => !hasSeenUpdate());
  const save = useStore(saveStore, (state) => state.save);
  const phase = useStore(sessionStore, (state) => state.phase);
  if (phase !== 'title' && phase !== 'starting') return null;

  if (showKyluri)
    return (
      <KyluriScreen
        onClose={() => {
          welcomed = true;
          // Quem chegou sem save já começa no jogo novo: o aviso nunca é para essa pessoa.
          if (!save) {
            markSeen();
            setShowUpdate(false);
          }
          setShowKyluri(false);
        }}
      />
    );

  // Quem está chegando agora não tem o que recomeçar.
  if (showUpdate && save)
    return (
      <UpdateScreen
        save={save}
        onKeep={() => setShowUpdate(false)}
        onReset={() => {
          eraseSave();
          setShowUpdate(false);
        }}
      />
    );

  return (
    <>
      <div className="title" data-leaving={phase === 'starting'}>
        <h1>
          <img src={assetUrl('assets/title/logo.png')} alt="Crônicas de Aether" draggable={false} />
        </h1>
        <TitleMenu />
      </div>
      {GAME.discordInvite && (
        <div className="title-discord">
          <PixelButton onClick={() => window.open(GAME.discordInvite, '_blank', 'noopener')}>
            Discord
          </PixelButton>
        </div>
      )}
      <button type="button" className="title-credit" onClick={() => setShowKyluri(true)}>
        Feito por {GAME.author} · Conheça a {KYLURI.name}
      </button>
    </>
  );
}

function TitleMenu() {
  const save = useStore(saveStore, (state) => state.save);
  const [page, setPage] = useState<'main' | 'settings' | 'replace' | 'erase'>('main');
  /** Salvamento lido de um arquivo, à espera de confirmação para trocar o atual. */
  const [incoming, setIncoming] = useState<SaveData | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const goBack = () => setPage('main');

  const accept = (next: SaveData) => {
    writeSave(next);
    setIncoming(null);
    setMessage(`${next.name}, nível ${next.level}, está de volta!`);
  };
  const receive = (next: SaveData | null) => {
    if (!next) setMessage('Esse arquivo não é um save do jogo.');
    else if (save) {
      setMessage(null);
      setIncoming(next);
    } else accept(next);
  };

  if (incoming && save)
    return (
      <ConfirmMenu
        text={`${incoming.name}, nível ${incoming.level}, vai tomar o lugar de ${save.name}, nível ${save.level}.`}
        confirm="Sim, importar"
        onCancel={() => setIncoming(null)}
        onConfirm={() => accept(incoming)}
      />
    );

  if (page === 'settings')
    return (
      <section className="game-panel title-settings" data-panel="pause" aria-label="Configurações">
        <div className="game-panel-box">
          <SettingsMenu onClose={goBack} />
        </div>
      </section>
    );
  if (page === 'erase' && save)
    return (
      <ConfirmMenu
        text={`Apagar ${save.name}, nível ${save.level}? Não tem como voltar atrás.`}
        confirm="Sim, apagar"
        onCancel={goBack}
        onConfirm={() => {
          eraseSave();
          setMessage(null);
          goBack();
        }}
      />
    );
  if (page === 'replace' && save)
    return (
      <ConfirmMenu
        text={`Um novo herói vai tomar o lugar de ${save.name}, nível ${save.level}.`}
        confirm="Começar do zero"
        onCancel={goBack}
        onConfirm={start}
      />
    );

  return (
    <>
      {message && (
        <p className="title-message" role="status">
          {message}
        </p>
      )}
      <ButtonMenu key={save ? 'saved' : 'empty'} label="Menu inicial" className="title-menu">
        {save && <PixelButton onClick={resume}>Continuar</PixelButton>}
        <PixelButton onClick={save ? () => setPage('replace') : start}>Iniciar</PixelButton>
        {!save && <PixelButton disabled>Continuar</PixelButton>}
        <PixelButton onClick={() => setPage('settings')}>Configurações</PixelButton>
        <SaveFileButtons
          save={save}
          onImport={receive}
          onExport={() => setMessage('Save exportado! Guarde bem o arquivo.')}
        />
        {save && <PixelButton onClick={() => setPage('erase')}>Apagar progresso</PixelButton>}
      </ButtonMenu>
    </>
  );
}
