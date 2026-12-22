import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { startSoundtrack } from './soundtrack';
import './app.css';

const root = document.getElementById('root');
if (!root) throw new Error('Elemento #root não encontrado');

startSoundtrack();
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
