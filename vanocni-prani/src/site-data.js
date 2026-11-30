// Připraví data a obrázky pro web: web/letters.json + web/img/*.jpg
// Spuštění: node src/site-data.js  (po node src/build.js)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const DATA = [...require('./data'), ...require('./data2')];

const ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(__dirname, 'build.js'), 'utf8');
const tBlock = src.slice(src.indexOf('const T = {') + 10, src.indexOf('\n};', src.indexOf('const T = {')) + 2);
const T = eval('(' + tBlock + ')');

const CAT = {
  '01': 'kindness', '02': 'modern', '03': 'adventure', '04': 'adventure', '05': 'magic', '06': 'magic', '07': 'animals',
  '08': 'travel', '09': 'classic', '10': 'modern', '11': 'adventure', '12': 'modern', '13': 'kindness', '14': 'magic',
  '15': 'food', '16': 'adventure', '17': 'adventure', '18': 'magic', '19': 'classic', '20': 'little',
};

const out = DATA.map((d) => {
  const th = { ...T[d.theme], ...(d.pal || {}) };
  const n = d.id.slice(0, 2);
  return {
    id: d.id, n: +n, cat: d.cat || CAT[n] || 'classic',
    a: th.a, b: th.b, paper: th.paper, ink: th.ink,
    t: { cz: d.title.cz, en: d.title.en }, s: { cz: d.sub.cz, en: d.sub.en },
  };
});

const web = path.join(ROOT, 'web');
fs.mkdirSync(path.join(web, 'img'), { recursive: true });
fs.writeFileSync(path.join(web, 'letters.json'), '[\n' + out.map((o) => JSON.stringify(o)).join(',\n') + '\n]\n');

// zmenšené JPG pro web (720 px šířka)
execFileSync('python3', ['-I', '-c', `
import glob, os
from PIL import Image
for f in sorted(glob.glob(${JSON.stringify(path.join(ROOT, 'nahledy'))} + '/*.png')):
    o = os.path.join(${JSON.stringify(path.join(web, 'img'))}, os.path.basename(f)[:-4] + '.jpg')
    Image.open(f).convert('RGB').resize((720, 1018), Image.LANCZOS).save(o, 'JPEG', quality=80, optimize=True, progressive=True)
`]);
console.log('letters:', out.length);
