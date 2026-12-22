import { GAME, KYLURI } from '@/content/credits';
import { ButtonMenu } from '../components/ButtonMenu';
import { PixelButton } from '../components/PixelButton';
import './kyluriScreen.css';

const STARS = Array.from({ length: 26 }, (_, i) => ({
  left: `${(i * 37.7) % 100}%`,
  top: `${(i * 61.3) % 100}%`,
  animationDelay: `${(i % 7) * -430}ms`,
}));

/** Convite para o outro projeto do autor, antes do menu. O clique daqui também libera o som. */
export function KyluriScreen({ onClose }: { onClose: () => void }) {
  return (
    <section className="kyluri" aria-label={`Sobre a ${KYLURI.name}`}>
      {STARS.map((style) => (
        <i key={style.left} className="kyluri-star" style={style} />
      ))}
      <p className="kyluri-invite">{KYLURI.invite}</p>
      <h1 className="kyluri-name">{KYLURI.name}</h1>
      <p className="kyluri-about">{KYLURI.about}</p>
      <ButtonMenu label={KYLURI.name} className="kyluri-menu">
        <PixelButton onClick={onClose}>Entrar no jogo</PixelButton>
        <PixelButton onClick={() => window.open(KYLURI.page, '_blank', 'noopener')}>
          Visitar {KYLURI.site}
        </PixelButton>
        {GAME.donations.map(({ label, url }) =>
          url ? (
            <PixelButton key={label} onClick={() => window.open(url, '_blank', 'noopener')}>
              {label}
            </PixelButton>
          ) : null,
        )}
      </ButtonMenu>
    </section>
  );
}
