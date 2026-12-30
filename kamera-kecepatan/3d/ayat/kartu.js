// Render teks ayat dan hadis (RGBA) dengan Chromium supaya harakat dan sambungan huruf Arab benar.
// pakai: node kartu.js REPO KELUAR_FOLDER  -> arab.png, terjemah.png (ayat), arab-hadis.png, terjemah-hadis.png
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const [repo, out] = process.argv.slice(2), D = __dirname, baca = f => JSON.parse(fs.readFileSync(path.join(D, f)));
const b64 = p => fs.readFileSync(p).toString('base64'), bal = w => b64(`${repo}/template/node_modules/@fontsource/baloo-2/files/baloo-2-latin-${w}-normal.woff2`);
// [berkas, akhiran nama, jumlah kata Arab yang ditandai [dari, sampai), penggalan terjemah yang ditandai]
const KARTU = [['luqman-19.json', '', [0, 3], 'Dan sederhanakanlah dalam berjalan'], ['bukhari-1671.json', '-hadis', [2, 4], 'kalian harus tenang']];
const css = `@font-face{font-family:AQ;src:url(data:font/woff2;base64,${b64(path.join(D, 'amiri-quran-arabic-400-normal.woff2'))})}
@font-face{font-family:B;font-weight:600;src:url(data:font/woff2;base64,${bal(600)})}@font-face{font-family:B;font-weight:800;src:url(data:font/woff2;base64,${bal(800)})}
*{margin:0}body{width:900px;background:transparent}b{color:#ffcd28;font-weight:inherit}
#a{font:72px/2.36 AQ;text-wrap:balance;direction:rtl;text-align:center;color:#fff;padding:0 14px 6px}#t{font:600 42px/1.34 B;text-wrap:balance;text-align:center;color:#e8f5fc;padding:4px 24px 8px}`;
(async () => {
  const b = await chromium.launch();
  for (const [f, akhir, [i, j], p] of KARTU) {
    const A = baca(f), k = A.arab.split(' '), n = A.terjemah.indexOf(p); if (n < 0) throw new Error('terjemah berubah: ' + f);
    const arab = [k.slice(0, i).join(' '), `<b>${k.slice(i, j).join(' ')}</b>`, k.slice(j).join(' ')].filter(Boolean).join(' ');
    const tr = (A.terjemah.slice(0, n) + '\u0001' + p + '\u0002' + A.terjemah.slice(n + p.length)).replace(/[^\s\u0001\u0002]+-[^\s\u0001\u0002]+/g, w => `<span style="white-space:nowrap">${w}</span>`).replace('\u0001', '<b>').replace('\u0002', '</b>');
    const g = await b.newPage({ viewport: { width: 900, height: 1000 } }); await g.setContent(`<style>${css}</style><div id=a>${arab}</div><div id=t>“${tr}”</div>`); await g.evaluate(() => document.fonts.ready);
    if (await g.evaluate(() => document.querySelector('#a').textContent) !== A.arab) throw new Error('teks Arab berubah: ' + f);
    if (await g.evaluate(() => document.querySelector('#t').textContent) !== `“${A.terjemah}”`) throw new Error('teks terjemah berubah: ' + f);
    for (const [q, nm] of [['a', 'arab'], ['t', 'terjemah']]) await (await g.$('#' + q)).screenshot({ path: `${out}/${nm}${akhir}.png`, omitBackground: true });
  }
  await b.close();
})();
