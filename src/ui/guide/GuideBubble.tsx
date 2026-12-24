import { useStore } from 'zustand';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { guideStore } from '@/shared/stores/guideStore';
import { Portrait } from '../dialogue/Portrait';
import { useTypewriter } from '../dialogue/useTypewriter';
import { useDeviceText } from '../touch/useTouch';
import './barkBubble.css';

/** Balão de quem fala no meio do jogo, no canto. Some sozinho e não atrapalha. */
export function GuideBubble() {
  const { id, name, text } = useStore(guideStore);
  const isCinema = useStore(cutsceneStore, ({ active }) => active);
  return !isCinema && text && <Bubble key={id} name={name} raw={text} />;
}

function Bubble({ name, raw }: { name: string; raw: string }) {
  const text = useDeviceText(raw);
  const [visible] = useTypewriter(text, name);
  return (
    <aside className="guide-bubble">
      {name && <Portrait speaker={name} />}
      <p role="status">
        {name && <strong>{name}</strong>}
        {text.slice(0, visible)}
        <span className="guide-hidden">{text.slice(visible)}</span>
      </p>
    </aside>
  );
}
