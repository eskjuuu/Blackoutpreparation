// Generátor tisknutelných přání: HTML -> PDF (A4) + náhledy PNG
// Spuštění: node src/build.js
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ICONS = require('./icons');
const DATA = require('./data');

const ROOT = path.join(__dirname, '..');
const OUT = { html: path.join(ROOT, 'html'), pdf: path.join(ROOT, 'pdf'), png: path.join(ROOT, 'nahledy') };
Object.values(OUT).forEach((d) => fs.mkdirSync(d, { recursive: true }));

const FONTS = 'Nunito:wght@400;600;700;800&family=Fraunces:opsz,wght@9..144,700;9..144,900&family=Pixelify+Sans:wght@400;700&family=Exo+2:wght@400;600;800&family=Courier+Prime:wght@400;700&family=Grenze+Gotisch:wght@700&family=Baloo+2:wght@600;800&family=Grandstander:wght@700;900&family=Abril+Fatface&family=Lobster&family=Kalam:wght@400;700&family=Bangers&family=Outfit:wght@400;600;800&family=Patrick+Hand&family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Sniglet:wght@400;800&family=Bebas+Neue&family=Pacifico&family=Cinzel+Decorative:wght@700;900&family=EB+Garamond:wght@400;600&family=Lora:ital,wght@0,400;0,600;1,400&family=Fredoka:wght@400;600;700';

// ── Témata ────────────────────────────────────────────────
const T = {
  official:  { paper: '#fbf7ee', ink: '#1f2a44', a: '#b3202a', b: '#1f6b4a', head: "'Fraunces', serif", body: "'Nunito', sans-serif", ts: 30 },
  pixel:     { paper: '#f5f2ff', ink: '#241c4f', a: '#ff3d6e', b: '#16b98a', head: "'Pixelify Sans', monospace", body: "'Pixelify Sans', monospace", ts: 34, band: '#1d1840' },
  space:     { paper: '#f3f6ff', ink: '#12204a', a: '#ff7a1a', b: '#5b6cff', head: "'Exo 2', sans-serif", body: "'Exo 2', sans-serif", ts: 30, band: '#0e1838' },
  secret:    { paper: '#f1e5c4', ink: '#2b2520', a: '#b3202a', b: '#5b4a2e', head: "'Courier Prime', monospace", body: "'Courier Prime', monospace", ts: 25 },
  potion:    { paper: '#f7f1ff', ink: '#3a1f5d', a: '#8a2be2', b: '#0f9e86', head: "'Grenze Gotisch', serif", body: "'Nunito', sans-serif", ts: 40 },
  unicorn:   { paper: '#fff6fb', ink: '#5a2a5f', a: '#ff5fae', b: '#58b6ff', head: "'Baloo 2', sans-serif", body: "'Nunito', sans-serif", ts: 36 },
  dino:      { paper: '#f4f8e8', ink: '#24401c', a: '#e0742b', b: '#4d8b31', head: "'Grandstander', sans-serif", body: "'Nunito', sans-serif", ts: 32 },
  ticket:    { paper: '#fff7dc', ink: '#4a2c06', a: '#c08a12', b: '#b3202a', head: "'Abril Fatface', serif", body: "'Nunito', sans-serif", ts: 30 },
  globe:     { paper: '#f2f8fc', ink: '#173a5e', a: '#2f7fc1', b: '#c23b4a', head: "'Lobster', cursive", body: "'Nunito', sans-serif", ts: 42 },
  blueprint: { paper: '#eaf2fb', ink: '#0f3a6b', a: '#1f6fd1', b: '#e04b4b', head: "'Kalam', cursive", body: "'Kalam', cursive", ts: 34 },
  comic:     { paper: '#fffdf2', ink: '#111111', a: '#ff3b3b', b: '#2a6cff', head: "'Bangers', cursive", body: "'Nunito', sans-serif", ts: 46, y: '#ffd400' },
  creator:   { paper: '#ffffff', ink: '#1b1b1f', a: '#ff2e4d', b: '#7a5cff', head: "'Outfit', sans-serif", body: "'Outfit', sans-serif", ts: 32 },
  kindness:  { paper: '#fff8f3', ink: '#5a2420', a: '#e2504c', b: '#2f8f5b', head: "'Baloo 2', sans-serif", body: "'Patrick Hand', cursive", ts: 32 },
  night:     { paper: '#f5f4ff', ink: '#1c2350', a: '#e0a91a', b: '#4b4fb8', head: "'Playfair Display', serif", body: "'Nunito', sans-serif", ts: 40, band: '#101a3d' },
  ginger:    { paper: '#fff3e3', ink: '#5b3412', a: '#c5602b', b: '#d94b6a', head: "'Sniglet', sans-serif", body: "'Nunito', sans-serif", ts: 32 },
  detective: { paper: '#f6efe0', ink: '#2c2a25', a: '#9b2c2c', b: '#3d5a6c', head: "'Bebas Neue', sans-serif", body: "'Courier Prime', monospace", ts: 44 },
  ocean:     { paper: '#effaf9', ink: '#0d4655', a: '#11a0a0', b: '#ff7f5c', head: "'Pacifico', cursive", body: "'Nunito', sans-serif", ts: 32 },
  royal:     { paper: '#fbf2da', ink: '#3b2410', a: '#8c1c2c', b: '#b8860b', head: "'Cinzel Decorative', serif", body: "'EB Garamond', serif", ts: 30 },
  vintage:   { paper: '#fbf7ef', ink: '#2b2b2b', a: '#b3202a', b: '#2a4d8f', head: "'Playfair Display', serif", body: "'Lora', serif", ts: 48 },
  toddler:   { paper: '#fffef6', ink: '#333333', a: '#ff8a00', b: '#2f9cff', head: "'Fredoka', sans-serif", body: "'Fredoka', sans-serif", ts: 36 },
};

const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const icon = (n, cls = '') => `<span class="ic ${cls}">${ICONS[n] || ICONS.star}</span>`;

// ── Sekce ────────────────────────────────────────────────
function section(sec, lang, th) {
  const title = sec.title ? `<h3>${esc(sec.title[lang])}</h3>` : '';
  const grow = sec.grow ? ' grow' : '';
  switch (sec.t) {
    case 'fields':
      return `<section class="fields${grow}">${title}<div class="grid c${sec.cols}">${sec.items[lang]
        .map((f) => `<div class="field"><label>${esc(f)}</label><span class="ln"></span></div>`).join('')}</div></section>`;
    case 'checks':
      return `<section class="checks${grow}">${title}<div class="grid c${sec.cols}">${sec.items[lang]
        .map((c) => `<div class="check"><span class="box"></span>${esc(c)}</div>`).join('')}</div></section>`;
    case 'meter':
      return `<section class="meter">${title}<div class="mrow"><span class="mlab">${esc(sec.low[lang])}</span>${Array.from({ length: 10 },
        (_, i) => `<span class="seg" style="--i:${i}">${i + 1}</span>`).join('')}<span class="mlab">${esc(sec.high[lang])}</span></div></section>`;
    case 'wishes': {
      const rl = typeof sec.rateLabel === 'string' ? sec.rateLabel : sec.rateLabel[lang];
      const rows = Array.from({ length: sec.n }, (_, i) => {
        const num = sec.countdown ? sec.n - i : i + 1;
        return `<div class="wish"><span class="num">${num}</span><span class="ln"></span><span class="rate">${icon(sec.rate)}${icon(sec.rate)}${icon(sec.rate)}</span></div>`;
      }).join('');
      return `<section class="wishes${grow}"><div class="whead">${title}${rl ? `<span class="rl">${esc(rl)}</span>` : ''}</div>${rows}</section>`;
    }
    case 'lines':
      return `<section class="lines${grow}">${title}<div class="ruled" style="--n:${sec.n}"></div></section>`;
    case 'draw': {
      const g = sec.h ? '' : ' grow';
      const st = sec.h ? ` style="height:${sec.h}mm;flex:none"` : '';
      let inner = '';
      if (sec.shape === 'globe') inner = `<svg class="shape" viewBox="0 0 200 220" preserveAspectRatio="xMidYMid meet"><circle cx="100" cy="95" r="88" fill="none" stroke="currentColor" stroke-width="3"/><path d="M40 178 Q100 196 160 178 L172 214 H28 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M48 52 Q60 30 82 22" fill="none" stroke="currentColor" stroke-width="3" opacity=".5"/></svg>`;
      if (sec.shape === 'bottle') inner = `<svg class="shape" viewBox="0 0 200 220" preserveAspectRatio="xMidYMid meet"><path d="M80 8h40M86 8v52L30 180c-8 18 4 32 22 32h96c18 0 30-14 22-32L114 60V8" fill="none" stroke="currentColor" stroke-width="3"/><path d="M58 128h84" stroke="currentColor" stroke-width="2" stroke-dasharray="6 6"/></svg>`;
      if (sec.shape === 'cookie') inner = `<span class="shape">${ICONS.gingerbread}</span>`;
      if (sec.shape === 'hand') inner = `<span class="shape hand">${ICONS.heart}</span>`;
      return `<section class="draw${g} s-${sec.shape}"${st}>${title}<div class="dbox">${inner}</div></section>`;
    }
    case 'tracker':
      return `<section class="tracker">${title}<div class="doors">${Array.from({ length: sec.n }, (_, i) =>
        `<span class="door">${i + 1}</span>`).join('')}</div></section>`;
    case 'storyboard':
      return `<section class="story${grow}">${title}<div class="frames">${sec.captions[lang].map((c, i) =>
        `<div class="frame-s"><div class="scr"><b>${i + 1}</b></div><span>${esc(c)}</span></div>`).join('')}</div></section>`;
    case 'starwishes':
      return `<section class="stars">${title}<div class="srow">${Array.from({ length: sec.n }, (_, i) =>
        `<div class="sw">${icon('star', 'big')}<b>${i + 1}</b><span class="ln"></span><span class="ln"></span></div>`).join('')}</div></section>`;
    case 'pick':
      return `<section class="pick">${title}<div class="picks">${sec.icons.map((n, i) =>
        `<div class="pk">${icon(n)}<span>${esc(sec.labels[lang][i])}</span></div>`).join('')}</div></section>`;
    case 'note':
      return `<p class="note">${esc(sec.text[lang])}</p>`;
  }
  return '';
}

const FOOT = {
  cz: 'Vytiskni · vyplň · vybarvi · nech za oknem nebo pod stromečkem pro Ježíška',
  en: 'Print · fill in · colour · leave it by the tree or mail it to the North Pole',
};

function page(d, lang) {
  const th = T[d.theme];
  const f = d.footer;
  return `<div class="page t-${d.theme}" style="--paper:${th.paper};--ink:${th.ink};--a:${th.a};--b:${th.b};--head:${th.head};--body:${th.body};--ts:${th.ts}px;--band:${th.band || th.a};--y:${th.y || th.b}">
  <div class="frame">
    <header>
      ${icon(d.icons[0], 'hicon l')}
      <div class="ht"><h1>${esc(d.title[lang])}</h1><p class="sub">${esc(d.sub[lang])}</p></div>
      ${icon(d.icons[1], 'hicon r')}
    </header>
    <main>${d.sections.map((s) => section(s, lang, th)).join('')}</main>
    <footer>
      <div class="sig"><span class="ln"></span><label>${esc(f.sign[lang])}</label></div>
      ${f.date ? `<div class="sig short"><span class="ln"></span><label>${esc(f.date[lang])}</label></div>` : ''}
      ${f.finger ? `<div class="finger"><span></span><label>${esc(f.finger[lang])}</label></div>` : ''}
      <div class="stamp"><span>${icon(d.icons[0])}<b>${esc(f.stamp[lang])}</b><i>${lang === 'cz' ? 'Vánoce 2026' : 'Christmas 2026'}</i></span></div>
    </footer>
    <p class="hint">${FOOT[lang]}</p>
  </div>
</div>`;
}

const CSS = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
const doc = (pagesHtml, title) => `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${FONTS}&display=block">
<style>${CSS}</style></head><body>${pagesHtml}</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 794, height: 1123 } });
  const p = await ctx.newPage();
  const problems = [];
  for (const lang of ['cz', 'en']) {
    const all = [];
    for (const d of DATA) {
      const html = page(d, lang);
      all.push(html);
      const name = `${d.id}-${lang}`;
      const file = path.join(OUT.html, `${name}.html`);
      fs.writeFileSync(file, doc(html, d.title[lang]));
      await p.goto('file://' + file, { waitUntil: 'networkidle' });
      await p.evaluate(() => document.fonts.ready);
      const of = await p.evaluate(() => {
        const m = document.querySelector('main');
        const fr = document.querySelector('.frame');
        return { main: m.scrollHeight - m.clientHeight, frame: fr.scrollHeight - fr.clientHeight,
          tiny: [...document.querySelectorAll('.dbox, .scr')].map((e) => Math.round(e.getBoundingClientRect().height)) };
      });
      if (of.main > 1 || of.frame > 1 || of.tiny.some((h) => h < 90)) problems.push(`${name} ${JSON.stringify(of)}`);
      await p.screenshot({ path: path.join(OUT.png, `${name}.png`) });
      await p.pdf({ path: path.join(OUT.pdf, `${name}.pdf`), format: 'A4', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
    }
    const bundle = path.join(OUT.html, `_vse-${lang}.html`);
    fs.writeFileSync(bundle, doc(all.join('\n'), lang === 'cz' ? 'Přání Ježíškovi — kolekce 20' : 'Letters to Santa — 20 collection'));
    await p.goto('file://' + bundle, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: path.join(OUT.pdf, lang === 'cz' ? '_KOLEKCE-20-prani-Jeziskovi-CZ.pdf' : '_BUNDLE-20-letters-to-Santa-EN.pdf'), format: 'A4', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
  }
  await browser.close();
  console.log(problems.length ? 'PROBLÉMY:\n' + problems.join('\n') : 'OK — vše se vejde');
})();
