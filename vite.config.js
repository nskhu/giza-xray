import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset paths, so the build works under any sub-path (for example GitHub Pages).
  base: './',
  build: {
    target: 'es2022',
    // three.js core is roughly 500 kB minified; it is the only large dependency.
    chunkSizeWarningLimit: 700,
    // Ship the licence texts of the bundled libraries (three.js is MIT and asks for its notice).
    license: { fileName: 'licenses.md' },
  },
  test: { include: ['tests/**/*.test.js'] },
});
