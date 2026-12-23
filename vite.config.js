import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// "npm run build" menghasilkan versi hosting (bisa dipasang di HP).
// "npm run build:satu-file" menghasilkan satu file HTML yang bisa dibuka langsung.
export default defineConfig(({ mode }) => {
  const single = mode === 'satu-file';
  return {
    base: './',
    plugins: [react(), tailwindcss(), headTags(single), single && viteSingleFile()],
    build: { outDir: single ? 'dist-satu-file' : 'dist', emptyOutDir: true, copyPublicDir: !single, assetsInlineLimit: 200000 },
  };
});

/* Satu file: ikon ditanam. Hosting: manifest dan ikon supaya bisa dipasang di HP. */
function headTags(single) {
  const link = (attrs) => ({ tag: 'link', attrs, injectTo: 'head' });
  return { name: 'head-tags', transformIndexHtml: () => single
    ? [link({ rel: 'icon', href: 'data:image/svg+xml,' + encodeURIComponent(readFileSync('public/icon.svg', 'utf8').trim()) })]
    : [link({ rel: 'icon', href: './icon.svg' }), link({ rel: 'apple-touch-icon', href: './icon-180.png' }), link({ rel: 'manifest', href: './manifest.webmanifest' })] };
}
