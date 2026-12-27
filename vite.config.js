import { defineConfig } from 'vite'; import { readFileSync } from 'node:fs';
const v = JSON.parse(readFileSync(new URL('package.json', import.meta.url))).version;
// a build carries its number inside and beside it, so that a running game can see when a newer one is online
const stamp = { name: 'stamp', generateBundle() { this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ v }) }); }, configureServer(s) { s.middlewares.use('/version.json', (q, r) => r.end(JSON.stringify({ v }))); } };
export default defineConfig({ base: './', define: { __VERSION__: JSON.stringify(v) }, plugins: [stamp], server: { port: +(process.env.PORT || 5311), strictPort: true, open: false }, preview: { port: +(process.env.PORT || 5311) + 100, strictPort: true }, build: { target: 'es2022', chunkSizeWarningLimit: 1500, rollupOptions: { input: { main: 'index.html' } } } });
