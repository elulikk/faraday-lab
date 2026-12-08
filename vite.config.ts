import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { NOVEDADES } from './src/novedades';

/** Identificador único de este build: la app lo compara con el version.json publicado. */
const BUILD = `${NOVEDADES[0].v}-${Date.now().toString(36)}`;

/** Publica dist/version.json (versión, build y novedades) para el sistema de actualizaciones. */
function versionJson(): Plugin {
  return {
    name: 'faraday-version-json',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({ v: NOVEDADES[0].v, build: BUILD, novedades: NOVEDADES.slice(0, 5) }, null, 2),
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), versionJson()],
  base: './',
  server: { port: 5180 },
  define: { __BUILD__: JSON.stringify(BUILD) },
});
