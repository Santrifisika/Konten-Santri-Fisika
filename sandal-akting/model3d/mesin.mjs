// Menjalankan model.js di Chromium tanpa layar (WebGL perangkat lunak) dan mengambil gambar PNG transparan.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { createRequire } from 'module';
const here = path.dirname(fileURLToPath(import.meta.url)), TPL = path.join(here, '..', '..', 'template', 'node_modules');
const { chromium } = createRequire(import.meta.url)('playwright');
const HAL = `<!doctype html><meta charset=utf8><style>@font-face{font-family:Baloo2;font-weight:800;src:url(/nm/@fontsource/baloo-2/files/baloo-2-latin-800-normal.woff2)}body{margin:0}</style><body><script type="importmap">{"imports":{"three":"/nm/three/build/three.module.js","three/addons/":"/nm/three/examples/jsm/"}}</script><script type="module" src="/model.js"></script>`;
export async function nyalakan() {
  const sv = http.createServer((q, s) => {
    const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { s.setHeader('content-type', 'text/html'); return s.end(HAL); }
    const p = u.startsWith('/nm/') ? path.join(TPL, u.slice(4)) : path.join(here, u); if (!p.startsWith(TPL) && !p.startsWith(here)) { s.statusCode = 403; return s.end(); }
    fs.readFile(p, (e, b) => { if (e) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'); s.end(b); });
  }); await new Promise(r => sv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); p.on('console', m => { if (m.type() === 'error') console.log('[3d]', m.text()); }); p.on('pageerror', e => console.log('[3d]', e.message));
  await p.goto(`http://127.0.0.1:${sv.address().port}/`); await p.waitForFunction('window.siap', null, { timeout: 60000 });
  return { gambar: async (st) => { const r = await p.evaluate(s => window.gambar(s), st); return { png: Buffer.from(r.png.slice(r.png.indexOf(',') + 1), 'base64'), titik: r.titik }; }, tutup: async () => { await b.close(); sv.close(); } };
}
