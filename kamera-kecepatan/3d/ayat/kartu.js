// Render kartu ayat (RGBA) dengan Chromium supaya harakat dan sambungan huruf Arab benar.
// pakai: node kartu.js REPO KELUAR_FOLDER  -> arab.png, terjemah.png
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const [repo, out] = process.argv.slice(2), D = __dirname, A = JSON.parse(fs.readFileSync(path.join(D, 'luqman-19.json')));
const b64 = p => fs.readFileSync(p).toString('base64'), bal = w => b64(`${repo}/template/node_modules/@fontsource/baloo-2/files/baloo-2-latin-${w}-normal.woff2`);
// penggalan yang ditandai kuning: "waqsid fi masyyika" dan terjemahnya
const kata = A.arab.split(' '), sorot = `<b>${kata.slice(0, 3).join(' ')}</b> ${kata.slice(3).join(' ')}`, p = 'Dan sederhanakanlah dalam berjalan';
if (!A.terjemah.startsWith(p)) throw new Error('terjemah berubah');
const css = `@font-face{font-family:AQ;src:url(data:font/woff2;base64,${b64(path.join(D, 'amiri-quran-arabic-400-normal.woff2'))})}
@font-face{font-family:B;font-weight:600;src:url(data:font/woff2;base64,${bal(600)})}@font-face{font-family:B;font-weight:800;src:url(data:font/woff2;base64,${bal(800)})}
*{margin:0}body{width:850px;background:transparent}b{color:#ffcd28;font-weight:inherit}
#a{font:82px/2.45 AQ;text-wrap:balance;direction:rtl;text-align:center;color:#fff;padding:0 20px 10px}#t{font:600 46px/1.36 B;text-wrap:balance;text-align:center;color:#e8f5fc;padding:6px 24px 10px}`;
(async () => {
  const b = await chromium.launch(), g = await b.newPage({ viewport: { width: 850, height: 1000 } });
  await g.setContent(`<style>${css}</style><div id=a>${sorot}</div><div id=t>“<b>${p}</b>${A.terjemah.slice(p.length).replace(/\S+-\S+/g, w => `<span style="white-space:nowrap">${w}</span>`)}”</div>`); await g.evaluate(() => document.fonts.ready);
  console.log('font termuat:', await g.evaluate(() => [...document.fonts].map(f => f.family + ' ' + f.weight + ' ' + f.status).join(', ')));
  if (await g.evaluate(() => document.querySelector('#a').textContent) !== A.arab) throw new Error('teks Arab berubah');
  for (const [i, n] of [['a', 'arab'], ['t', 'terjemah']]) await (await g.$('#' + i)).screenshot({ path: `${out}/${n}.png`, omitBackground: true });
  await b.close();
})();
