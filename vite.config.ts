import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Caminhos relativos, para o jogo funcionar dentro de uma pasta, como no GitHub Pages.
  base: './',
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // O Phaser sozinho passa do limite padrão de 500 kB.
  build: { chunkSizeWarningLimit: 2000 },
  // Espera a gravação terminar: sem isso o Vite às vezes guarda um arquivo pela metade.
  server: { watch: { awaitWriteFinish: { stabilityThreshold: 120, pollInterval: 20 } } },
  test: { include: ['src/**/*.test.ts'] },
});
