import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/** Impressão digital de public/assets: só muda quando algum desenho muda. */
function assetsVersion(): string {
  const folder = fileURLToPath(new URL('./public/assets', import.meta.url));
  const hash = createHash('sha1');
  for (const name of readdirSync(folder, { recursive: true, encoding: 'utf8' }).sort())
    if (name.endsWith('.png')) hash.update(name).update(readFileSync(join(folder, name)));
  return hash.digest('hex').slice(0, 10);
}
const version = assetsVersion();

/** O CSS também aponta para desenhos de public/, que o Vite não renomeia. */
const versionCss = {
  name: 'versao-no-css',
  generateBundle(_: unknown, bundle: Record<string, { type: string; source?: unknown }>) {
    for (const [name, file] of Object.entries(bundle))
      if (name.endsWith('.css') && typeof file.source === 'string')
        file.source = file.source.replace(/(\.png)(?=["')])/g, `$1?v=${version}`);
  },
};

export default defineConfig({
  // Caminhos relativos, para o jogo funcionar dentro de uma pasta, como no GitHub Pages.
  base: './',
  plugins: [react(), versionCss],
  define: { __ASSETS_VERSION__: JSON.stringify(version) },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // O Phaser sozinho passa do limite padrão de 500 kB.
  build: { chunkSizeWarningLimit: 2000 },
  // Espera a gravação terminar: sem isso o Vite às vezes guarda um arquivo pela metade.
  server: { watch: { awaitWriteFinish: { stabilityThreshold: 120, pollInterval: 20 } } },
  test: { include: ['src/**/*.test.ts'] },
});
