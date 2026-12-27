import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** Schreibt nach dem Bauen einen Service Worker mit der Liste aller Dateien und einem Fingerabdruck als Version. */
const offline = (): Plugin => ({
  name: 'offline', apply: 'build',
  closeBundle() {
    const d = 'dist', f: string[] = [], h = createHash('sha256'); const lauf = (p: string) => readdirSync(p).sort().forEach(n => { const x = join(p, n); if (statSync(x).isDirectory()) lauf(x); else if (n !== 'sw.js' && n !== '.htaccess' && !n.endsWith('.php')) { f.push(relative(d, x).replaceAll('\\', '/')); h.update(readFileSync(x)); } }); lauf(d);
    writeFileSync(join(d, 'sw.js'), readFileSync('tools/sw.js', 'utf8').replace('__VERSION__', h.digest('hex').slice(0, 12)).replace('"__DATEIEN__"', JSON.stringify(f)));
  },
});
export default defineConfig({ define: { __VERSION__: JSON.stringify(JSON.parse(readFileSync('package.json', 'utf8')).version) }, base: './', plugins: [react(), offline()], resolve: { alias: { html2canvas: '/leer.js', dompurify: '/leer.js', canvg: '/leer.js' } }, build: { chunkSizeWarningLimit: 900 } });
