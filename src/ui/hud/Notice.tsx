import { useStore } from 'zustand';
import { noticeStore } from '@/shared/stores/noticeStore';
import { useDeviceText } from '../touch/useTouch';
import './notice.css';

/** Aviso grande de nível, habilidade nova e afins. Some sozinho. */
export function Notice() {
  const { id, title, text } = useStore(noticeStore);
  const shown = useDeviceText(text);
  return (
    id > 0 && (
      <div key={id} className="notice" role="status">
        <strong className="notice-title">{title}</strong>
        {shown}
      </div>
    )
  );
}
