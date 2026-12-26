import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// npm run build:single embeds all media and font license notices in one portable file.
const single = process.env.SINGLEFILE === '1';

const fontNotices = {
  name: 'inline-font-notices',
  transformIndexHtml() {
    return ['archivo', 'jetbrains-mono'].map((font) => ({
      tag: 'script',
      attrs: { type: 'text/plain', id: font + '-license' },
      children: readFileSync(new URL('./public/licenses/' + font + '.txt', import.meta.url), 'utf8'),
      injectTo: 'body',
    }));
  },
};

export default defineConfig({
  // Relative asset URLs so the same build works at a domain root, in a GitHub
  // Pages subpath (/portfolio/), and opened straight off disk.
  base: './',
  plugins: [react(), ...(single ? [viteSingleFile(), fontNotices] : [])],
  build: {
    target: 'es2020',
    sourcemap: !single,
    cssCodeSplit: !single,
    assetsInlineLimit: single ? 100000000 : 4096,
    rollupOptions: single
      ? {}
      : {
          output: {
            // Keep the motion layer out of the critical bundle. The hero
            // artwork is plain Canvas 2D now, so there is no Three.js/R3F chunk
            // to split out any more.
            manualChunks(id) {
              if (!id.includes('node_modules')) return undefined;
              if (/[\\/]gsap[\\/]/.test(id)) return 'gsap';
              if (/[\\/](react|react-dom|react-router|react-router-dom|framer-motion)[\\/]/.test(id))
                return 'react';
              return undefined;
            },
          },
        },
  },
});
