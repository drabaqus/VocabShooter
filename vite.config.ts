import { defineConfig } from 'vitest/config';
import { offline } from './offline/plugin';

export default defineConfig({
  // Relative base so the same build works on GitHub Pages (sub-path) and inside Capacitor.
  base: './',
  plugins: [offline()],
  build: {
    target: 'es2022',
    // Phaser alone is ~1.2 MB minified; keep it in its own long-cached chunk.
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          return id.includes('node_modules/phaser') ? 'phaser' : undefined;
        },
      },
    },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
