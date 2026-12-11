import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'es2022',
    // three.js core is roughly 500 kB minified; it is the only large dependency.
    chunkSizeWarningLimit: 700,
  },
  test: { include: ['tests/**/*.test.js'] },
});
