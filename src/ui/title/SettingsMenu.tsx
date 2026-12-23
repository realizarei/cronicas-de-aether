import { useEffect } from 'react';
import { useStore } from 'zustand';
import { audioStore, type Channel, setVolume } from '@/shared/stores/audioStore';
import { ButtonMenu } from '../components/ButtonMenu';
import { PixelButton } from '../components/PixelButton';
import { canGoFullscreen } from '../touch/landscape';
import { useFullscreen } from './useFullscreen';

const CHANNELS: readonly (readonly [Channel, string])[] = [
  ['music', 'Música'],
  ['effects', 'Efeitos'],
  ['voices', 'Vozes'],
];
/** Cada clique abaixa um quarto e, do mudo, volta ao máximo. */
const nextVolume = (value: number) => (value > 0 ? Math.max(0, value - 0.25) : 1);

interface SettingsMenuProps {
  onClose: () => void;
  className?: string;
}

export function SettingsMenu({ onClose, className = 'title-menu' }: SettingsMenuProps) {
  const volumes = useStore(audioStore);
  const [isFullscreen, toggleFullscreen] = useFullscreen();

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.code === 'Escape') onClose();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  return (
    <ButtonMenu label="Configurações" className={className}>
      {canGoFullscreen() && (
        <PixelButton onClick={toggleFullscreen}>
          Tela cheia: {isFullscreen ? 'sim' : 'não'}
        </PixelButton>
      )}
      {CHANNELS.map(([channel, label]) => (
        <PixelButton key={channel} onClick={() => setVolume(channel, nextVolume(volumes[channel]))}>
          {label}: {volumes[channel] ? `${Math.round(volumes[channel] * 100)}%` : 'mudo'}
        </PixelButton>
      ))}
      <PixelButton onClick={onClose}>Voltar</PixelButton>
    </ButtonMenu>
  );
}
