import { useState } from 'react';
import { useStore } from 'zustand';
import { cycle } from '@/core/character/look';
import { audioStore, type Channel, setAudio } from '@/shared/stores/audioStore';
import { resetKeys } from '@/shared/stores/keysStore';
import {
  changeSettings,
  DEFAULT_SETTINGS,
  SETTING_VALUES,
  type Settings,
  settingsStore,
} from '@/shared/stores/settingsStore';
import { ButtonMenu } from '../components/ButtonMenu';
import { OptionRow } from '../components/OptionRow';
import { PixelButton } from '../components/PixelButton';
import { useCloseKey } from '../components/useCloseKey';
import { useFullscreen } from '../title/useFullscreen';
import { canGoFullscreen } from '../touch/landscape';
import { useTouch } from '../touch/useTouch';
import { KeySettings } from './KeySettings';
import './settings.css';

const YES_NO = (value: unknown) => (value ? 'Sim' : 'Não');
const PERCENT = (value: unknown) => `${value}%`;

interface Row<K extends keyof Settings = keyof Settings> {
  key: K;
  label: string;
  show: (value: unknown) => string;
  /** Mostra a barrinha. */
  bar?: boolean;
}

const names = (table: Record<string, string>) => (value: unknown) => table[String(value)] ?? '';

const SIZES: Record<string, string> = {
  auto: 'Automático',
  full: 'Encher a tela',
  exact: 'Pixel exato',
};
const GRAPHICS: readonly Row[] = [
  {
    key: 'size',
    label: 'Tamanho da imagem',
    show: (value) => SIZES[String(value)] ?? String(value).replace('x', ' x '),
  },
  {
    key: 'lights',
    label: 'Luz',
    show: names({ off: 'Desligada', low: 'Simples', high: 'Completa' }),
  },
  {
    key: 'particles',
    label: 'Partículas',
    show: names({ few: 'Poucas', some: 'Médias', many: 'Muitas' }),
  },
  { key: 'brightness', label: 'Brilho', show: PERCENT, bar: true },
  { key: 'contrast', label: 'Contraste', show: PERCENT, bar: true },
  { key: 'saturation', label: 'Cores', show: PERCENT, bar: true },
  { key: 'shake', label: 'Tremor da tela', show: PERCENT, bar: true },
  { key: 'flashes', label: 'Clarões', show: YES_NO },
  { key: 'fps', label: 'Limite de quadros', show: names({ 0: 'Sem limite', 30: '30', 60: '60' }) },
  { key: 'showFps', label: 'Mostrar quadros', show: YES_NO },
];
const PLAY: readonly Row[] = [
  {
    key: 'text',
    label: 'Velocidade do texto',
    show: names({ slow: 'Lenta', normal: 'Normal', fast: 'Rápida', instant: 'Na hora' }),
  },
  { key: 'damageNumbers', label: 'Números de dano', show: YES_NO },
  { key: 'goalArrow', label: 'Seta do objetivo', show: YES_NO },
  { key: 'autoAim', label: 'Mira automática', show: YES_NO },
];
const PHONE: readonly Row[] = [
  { key: 'buttonSize', label: 'Tamanho dos botões', show: PERCENT, bar: true },
  { key: 'buttonOpacity', label: 'Opacidade dos botões', show: PERCENT, bar: true },
  { key: 'vibrate', label: 'Vibrar ao levar dano', show: YES_NO },
];
const CHANNELS: readonly (readonly [Channel, string])[] = [
  ['master', 'Volume geral'],
  ['music', 'Música'],
  ['effects', 'Efeitos'],
  ['voices', 'Vozes'],
];
const TABS = [
  ['graphics', 'Gráficos'],
  ['sound', 'Som'],
  ['play', 'Jogo'],
  ['keys', 'Controles'],
] as const;
type Tab = (typeof TABS)[number][0];

/** Configurações em abas. Abre por cima do título e dentro da pausa. */
export function SettingsMenu({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<Tab>('graphics');
  const touch = useTouch();
  useCloseKey(onClose);
  return (
    <div className="settings">
      <div className="settings-tabs" role="tablist">
        {TABS.filter(([id]) => !touch || id !== 'keys').map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <ButtonMenu key={tab} label="Configurações" className="settings-list">
        <div className="option-list">
          {tab === 'graphics' && <Graphics />}
          {tab === 'sound' && <Sound />}
          {tab === 'play' && <Play />}
          {tab === 'keys' && <KeySettings />}
        </div>
        <div className="settings-footer">
          <PixelButton onClick={() => restore(tab)}>Restaurar</PixelButton>
          <PixelButton onClick={onClose}>Voltar</PixelButton>
        </div>
      </ButtonMenu>
    </div>
  );
}

/** Volta ao padrão só a aba aberta. */
function restore(tab: Tab): void {
  if (tab === 'sound') {
    setAudio({ master: 1, music: 0.7, effects: 0.7, voices: 0.7, background: false });
    return;
  }
  if (tab === 'keys') {
    resetKeys();
    return;
  }
  const rows = tab === 'graphics' ? GRAPHICS : [...PLAY, ...PHONE];
  changeSettings(Object.fromEntries(rows.map(({ key }) => [key, DEFAULT_SETTINGS[key]])));
}

function Rows({ rows }: { rows: readonly Row[] }) {
  const settings = useStore(settingsStore);
  return rows.map(({ key, label, show, bar }) => {
    const values: readonly unknown[] = SETTING_VALUES[key];
    const at = values.indexOf(settings[key]);
    const step = (by: number) => {
      // Barra para no fim; lista dá a volta.
      const next = bar
        ? Math.min(values.length - 1, Math.max(0, at + by))
        : cycle(at, by, values.length);
      changeSettings({ [key]: values[next] });
    };
    return (
      <OptionRow
        key={key}
        label={label}
        value={show(settings[key])}
        onStep={step}
        {...(bar ? { fill: at / (values.length - 1) } : {})}
      />
    );
  });
}

function Graphics() {
  const [isFullscreen, toggleFullscreen] = useFullscreen();
  const touch = useTouch();
  // No celular o jogo já enche a tela sempre.
  const rows = touch ? GRAPHICS.filter(({ key }) => key !== 'size') : GRAPHICS;
  return (
    <>
      {canGoFullscreen() && (
        <OptionRow label="Tela cheia" value={YES_NO(isFullscreen)} onStep={toggleFullscreen} />
      )}
      <Rows rows={rows} />
    </>
  );
}

function Sound() {
  const audio = useStore(audioStore);
  return (
    <>
      {CHANNELS.map(([channel, label]) => (
        <OptionRow
          key={channel}
          label={label}
          value={audio[channel] ? `${Math.round(audio[channel] * 100)}%` : 'Mudo'}
          fill={audio[channel]}
          onStep={(step) => {
            const next = Math.round(audio[channel] * 10) + step;
            setAudio({ [channel]: Math.min(10, Math.max(0, next)) / 10 });
          }}
        />
      ))}
      <OptionRow
        label="Tocar em outra aba"
        value={YES_NO(audio.background)}
        onStep={() => setAudio({ background: !audio.background })}
      />
    </>
  );
}

function Play() {
  const touch = useTouch();
  const rows = touch ? [...PLAY.filter(({ key }) => key !== 'autoAim'), ...PHONE] : PLAY;
  return <Rows rows={rows} />;
}
