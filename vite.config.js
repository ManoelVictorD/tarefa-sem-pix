import { defineConfig } from 'vite';

// base './' (relativo): o mesmo build serve no GitHub Pages
// (/tarefa-sem-pix/) e no preview local (/). Nenhum asset absoluto.
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    assetsInlineLimit: 0,
  },
});
