import { useStore } from 'zustand';
import { noticeStore } from '@/shared/stores/noticeStore';
import './notice.css';

/** Aviso grande de nível, habilidade nova e afins. Some sozinho. */
export function Notice() {
  const { id, title, text } = useStore(noticeStore);
  return (
    id > 0 && (
      <div key={id} className="notice" role="status">
        <strong className="notice-title">{title}</strong>
        {text}
      </div>
    )
  );
}
