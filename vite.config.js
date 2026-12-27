import { defineConfig } from 'vite';
export default defineConfig({ base: './', server: { port: 5311, strictPort: true, open: false }, preview: { port: 5312, strictPort: true }, build: { target: 'es2022', chunkSizeWarningLimit: 1500, rollupOptions: { input: { main: 'index.html' } } } });
