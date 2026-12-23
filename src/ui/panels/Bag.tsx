import { useStore } from 'zustand';
import { items, itemText } from '@/content/items';
import { assetUrl } from '@/shared/assetUrl';
import { progressStore } from '@/shared/stores/progressStore';
import { ButtonMenu } from '../components/ButtonMenu';
import { PixelButton } from '../components/PixelButton';
import { useCloseKey } from '../components/useCloseKey';
import './bag.css';

/** O que o jogador carrega. As descrições mudam com o que ele já perdeu, e ninguém comenta. */
export function Bag({ onClose }: { onClose: () => void }) {
  const owned = useStore(progressStore, (state) => state.items);
  const cravings = useStore(progressStore, (state) => state.cravings);
  useCloseKey(onClose);
  const carried = items.filter(({ id }) => owned.includes(id));
  return (
    <>
      <h2>Mochila</h2>
      {carried.length === 0 && <p>Vazia, por enquanto.</p>}
      <ul className="bag">
        {carried.map((item) => (
          <li key={item.id}>
            <img src={assetUrl(`assets/ui/item-${item.id}.png`)} alt="" />
            <div>
              <strong>{item.name}</strong>
              <p>{itemText(item, cravings)}</p>
            </div>
            {item.isWaiting && <PixelButton disabled>Usar</PixelButton>}
          </li>
        ))}
      </ul>
      <ButtonMenu label="Mochila" className="game-panel-menu">
        <PixelButton onClick={onClose}>Voltar</PixelButton>
      </ButtonMenu>
    </>
  );
}
