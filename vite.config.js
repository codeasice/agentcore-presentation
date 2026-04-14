import { defineConfig } from 'vite';

export default defineConfig({
  esbuild: {
    jsxFactory: 'h',
    jsxFragment: 'Fragment',
    jsxInject: `import { h, Fragment } from 'preact'`,
  },
  base: './',
  server: {
    port: 3000,
    open: process.env.PLAYWRIGHT === 'true' ? false : true,
    headers: {
      'Cache-Control': 'no-store'
    }
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true
  }
});

