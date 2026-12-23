import { useEffect, useState } from 'react';
import { useStore } from 'zustand';
import { settingsStore } from '@/shared/stores/settingsStore';
import './fpsMeter.css';

const WINDOW_MS = 500;

/** Quadros por segundo no canto da tela, para quem ligar nas opções. */
export function FpsMeter() {
  const show = useStore(settingsStore, (state) => state.showFps);
  return show && <Meter />;
}

function Meter() {
  const [rate, setRate] = useState(0);
  useEffect(() => {
    let [frames, since, id] = [0, performance.now(), 0];
    const count = (now: number) => {
      frames++;
      if (now - since >= WINDOW_MS) {
        setRate(Math.round((frames * 1000) / (now - since)));
        [frames, since] = [0, now];
      }
      id = requestAnimationFrame(count);
    };
    id = requestAnimationFrame(count);
    return () => cancelAnimationFrame(id);
  }, []);
  return <span className="fps-meter">{rate} FPS</span>;
}
