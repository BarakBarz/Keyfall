import { defineConfig } from 'vite';
// Relative paths so the site works from a GitHub Pages sub-folder.
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 4000 } });
