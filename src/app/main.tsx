import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { watchTouch } from '@/shared/stores/touchStore';
import { App } from './App';
import { startSoundtrack } from './soundtrack';
import './app.css';

const root = document.getElementById('root');
if (!root) throw new Error('Elemento #root não encontrado');

watchTouch();
startSoundtrack();
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
