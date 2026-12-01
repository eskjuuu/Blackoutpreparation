// Tiskové podklady Gothic Deluxe pro tiskárnu (tvrdý černý papír):
//  tisk/Gothic-XX-<id>-<cz|en>-TISK.pdf        303×216 mm (A4 na šířku + 3 mm spadávka), 2 strany: venku / uvnitř
//  tisk/Gothic-XX-<id>-<cz|en>-BILA-VRSTVA.pdf maska pro bílý podtisk / metalickou fólii (černá = tisknout), 600 dpi
// Spuštění: node src/gothic-print.js [číslo návrhu]
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { D, front, back, inside, CSS, FONTS } = require('./gothic');

const OUT = path.join(__dirname, '..', 'gothic', 'tisk');
const TMP = path.join(OUT, '.tmp');
fs.mkdirSync(TMP, { recursive: true });
const ONLY = process.argv[2];
const PCSS = CSS.replace('@page{size:A4 landscape;margin:0}', '@page{size:303mm 216mm;margin:0}') + `
body{background:#000}
.press{width:303mm;height:216mm;background:#000;position:relative;break-after:page;overflow:hidden}
.press .sheet{position:absolute;left:3mm;top:3mm}
.press .sheet::after{display:none}
.slot>.pg{transform:translate(2.85mm,3.02mm) scale(.68)}`;

(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1145, height: 817 }, deviceScaleFactor: 1 });
  for (const [i, d] of D.entries()) {
    if (ONLY && String(i + 1) !== ONLY) continue;
    const no = String(i + 1).padStart(2, '0');
    for (const lang of ['cz', 'en']) {
      const sides = [
        `<div class="press" id="p0"><div class="sheet"><div class="slot">${back(d, i, lang)}</div><div class="slot">${front(d, i, lang)}</div></div></div>`,
        `<div class="press" id="p1"><div class="sheet"><div class="slot">${inside(d, i, lang, 'L')}</div><div class="slot">${inside(d, i, lang, 'R')}</div></div></div>`,
      ];
      await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${FONTS}&display=block"><style>${PCSS}</style></head><body>${sides.join('')}</body></html>`, { waitUntil: 'networkidle' });
      await pg.evaluate(() => document.fonts.ready);
      const base = path.join(OUT, `Gothic-${no}-${d.id}-${lang}`);
      await pg.pdf({ path: base + '-TISK.pdf', width: '303mm', height: '216mm', printBackground: true });
      // maska bílé vrstvy: 600 dpi
      const shots = [];
      for (const k of [0, 1]) {
        const one = await b.newPage({ viewport: { width: 1145, height: 817 }, deviceScaleFactor: 6.25 });
        await one.setContent(`<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${FONTS}&display=block"><style>${PCSS}</style></head><body style="margin:0">${sides[k]}</body></html>`, { waitUntil: 'networkidle' });
        await one.evaluate(() => document.fonts.ready);
        const f = path.join(TMP, `m${k}.png`);
        await (await one.$('.press')).screenshot({ path: f });
        shots.push(f);
        await one.close();
      }
      execFileSync('python3', ['-I', '-c', `
import sys
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
pages = []
for f in sys.argv[2:]:
    g = Image.open(f).convert('L')
    m = g.point(lambda v: 0 if v > 38 else 255).convert('1')
    pages.append(m)
pages[0].save(sys.argv[1], save_all=True, append_images=pages[1:], resolution=600)
`, base + '-BILA-VRSTVA.pdf', ...shots]);
      console.log('hotovo', no, lang);
    }
  }
  fs.rmSync(TMP, { recursive: true, force: true });
  await b.close();
})();
