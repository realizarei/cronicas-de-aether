import { useStore } from 'zustand';
import { isMapPerfect, isWindowLit, MAP_SIZE, mapLines, PLACES } from '@/content/worldMap';
import { assetUrl } from '@/shared/assetUrl';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { ButtonMenu } from '../components/ButtonMenu';
import { PixelButton } from '../components/PixelButton';
import { useCloseKey } from '../components/useCloseKey';
import './worldMap.css';

const ICON = { width: 36, height: 32 };
const STEP = 7;

interface Spot {
  x: number;
  y: number;
}

/** O caminho de um lugar ao outro, em risquinhos. Na mão dela, nenhum sai reto. */
function trail(from: Spot, to: Spot, bend: number): Spot[] {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const count = Math.floor(Math.hypot(dx, dy) / STEP);
  return Array.from({ length: Math.max(0, count - 3) }, (_, i) => {
    const t = (i + 2) / count;
    const off = Math.sin(t * Math.PI) * bend;
    const far = Math.hypot(dx, dy) || 1;
    return {
      x: Math.round(from.x + dx * t - (dy / far) * off),
      y: Math.round(from.y + dy * t + (dx / far) * off - 8),
    };
  });
}

/** O mundo como a Naya desenhou: só aparece onde o jogador já esteve. */
export function WorldMap({ onClose }: { onClose: () => void }) {
  const progress = useStore(progressStore);
  const area = useStore(sessionStore, (state) => state.area);
  useCloseKey(onClose);
  const isPerfect = isMapPerfect(progress);
  const known = PLACES.map((place, frame) => ({ ...place, frame })).filter(
    ({ isKnown, areas }) => isKnown(progress) || (area !== null && areas.includes(area)),
  );
  const title = isPerfect ? mapLines.perfectTitle : mapLines.title;
  return (
    <>
      <h2>{title}</h2>
      <svg
        className="world-map"
        viewBox={`0 0 ${MAP_SIZE.width} ${MAP_SIZE.height}`}
        role="img"
        aria-label={`${title}. Lugares: ${known
          .map((place) => `${place.name}${isWindowLit(place, progress) ? ', janela acesa' : ''}`)
          .join('; ')}`}
      >
        <image href={assetUrl('assets/map/paper.png')} {...MAP_SIZE} />
        {!isPerfect && <image href={assetUrl('assets/map/wear.png')} {...MAP_SIZE} />}
        {known.slice(1).map((place, i) => {
          const from = known[i] ?? place;
          return trail(from, place, isPerfect ? 0 : i % 2 ? 9 : -9).map(({ x, y }) => (
            <rect key={`${place.id}-${x}-${y}`} className="world-map-step" x={x} y={y} />
          ));
        })}
        {known.map((place, i) => {
          const { id, frame, name, scrawl, x, y, areas } = place;
          // Umbravel sumiu, e ela não teve coragem de apagar o desenho.
          const isErased = id === 'umbravel' && progress.umbravel === 'told';
          return (
            <g key={id}>
              <svg
                x={x - ICON.width / 2}
                y={y - ICON.height + 2}
                {...ICON}
                viewBox={`${frame * ICON.width} 0 ${ICON.width} ${ICON.height}`}
                opacity={isErased ? 0.35 : 1}
              >
                <title>{name}</title>
                <image
                  href={assetUrl('assets/map/places.png')}
                  width={ICON.width * PLACES.length}
                  height={ICON.height}
                />
              </svg>
              <text
                x={x}
                y={y + 9}
                transform={isPerfect ? undefined : `rotate(${((i * 37) % 7) - 3} ${x} ${y})`}
              >
                {(!isPerfect && progress.cristalys === 'told' && scrawl) || name}
              </text>
              {isWindowLit(place, progress) && (
                <g className="world-map-window" transform={`translate(${x + 11} ${y - 25})`}>
                  <circle cx="4" cy="5" r="10" />
                  <rect className="frame" width="9" height="11" />
                  <rect className="pane" x="1" y="1" width="3" height="4" />
                  <rect className="pane" x="5" y="1" width="3" height="4" />
                  <rect className="pane" x="1" y="6" width="3" height="4" />
                  <rect className="pane" x="5" y="6" width="3" height="4" />
                </g>
              )}
              {area !== null && areas.includes(area) && (
                <path className="world-map-here" d={`M${x - 5} ${Math.max(3, y - 38)}h10l-5 7z`} />
              )}
            </g>
          );
        })}
        <text className="world-map-note" x={12} y={MAP_SIZE.height - 5}>
          {isPerfect ? mapLines.perfectLegend : mapLines.legend}
        </text>
        {!isPerfect && (
          <image
            href={assetUrl('assets/beast/fish.png')}
            x={MAP_SIZE.width - 32}
            y={MAP_SIZE.height - 24}
            width={22}
            height={14}
          />
        )}
      </svg>
      <ButtonMenu label={title} className="game-panel-menu">
        <PixelButton onClick={onClose}>Voltar</PixelButton>
      </ButtonMenu>
    </>
  );
}
