// Deluxe limitovaná edice: 100 unikátních PDF (Nº 001–100), každé s jiným zlatým ornamentem.
// Každé PDF = 3 strany: dopis CZ, dopis EN, certifikát pravosti.
// Spuštění: node src/deluxe.js [od] [do]
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'deluxe');
const PREV = path.join(ROOT, 'deluxe', 'nahledy');
fs.mkdirSync(PREV, { recursive: true });
const FROM = +(process.argv[2] || 1), TO = +(process.argv[3] || 100);

const INKS = [
  ['#0f4d3a', 'smaragd', 'emerald'], ['#1b2f6b', 'královská modř', 'royal blue'], ['#6b1426', 'burgundy', 'burgundy'],
  ['#4a1f5c', 'švestková', 'plum'], ['#14213d', 'půlnoční', 'midnight'], ['#5a3a12', 'čokoládová', 'cocoa'], ['#1f4f5c', 'mořská', 'deep teal'],
];

function rng(seed) { let s = seed * 9301 + 49297; return () => (s = s * 16807 % 2147483647) / 2147483647; }

// guilloche rosette (hypotrochoid), vrací SVG path
function troch(R, r, d, turns, cx, cy, scale) {
  const pts = []; const n = 1400;
  for (let i = 0; i <= n; i++) {
    const t = i / n * Math.PI * 2 * turns;
    const x = (R - r) * Math.cos(t) + d * Math.cos((R - r) / r * t);
    const y = (R - r) * Math.sin(t) - d * Math.sin((R - r) / r * t);
    pts.push(`${(cx + x * scale).toFixed(1)},${(cy + y * scale).toFixed(1)}`);
  }
  return 'M' + pts.join('L');
}
function gcd(a, b) { return b ? gcd(b, a % b) : a; }
function rosette(rand, size) {
  const layers = [];
  const L = 3 + Math.floor(rand() * 2);
  for (let k = 0; k < L; k++) {
    const R = 96, lobes = 7 + Math.floor(rand() * 18);
    let r = R / lobes * (1 + Math.floor(rand() * 3));
    const ri = Math.round(r); r = ri || 5;
    const d = r * (0.6 + rand() * 1.3);
    const turns = r / gcd(R, r);
    const sc = (size / 2) / (R - r + d) * (1 - k * 0.17);
    layers.push({ d: troch(R, r, d, turns, 0, 0, sc), w: 0.35 + rand() * 0.25, rot: rand() * 360 });
  }
  return layers;
}
function waves(rand, w, h, n) {
  const f = 2 + rand() * 4, a = 4 + rand() * 6, ph = rand() * 6;
  let out = '';
  for (let i = 0; i < n; i++) {
    let p = '';
    for (let x = 0; x <= w; x += 4) {
      const y = h / 2 + Math.sin(x / w * Math.PI * 2 * f + ph + i * 0.22) * a + (i - n / 2) * (h / n) * 0.9;
      p += (x ? 'L' : 'M') + x + ',' + y.toFixed(1);
    }
    out += `<path d="${p}"/>`;
  }
  return out;
}

const GOLD = `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a5a14"/><stop offset=".22" stop-color="#e9c763"/><stop offset=".42" stop-color="#fff2b8"/><stop offset=".6" stop-color="#c9973a"/><stop offset=".82" stop-color="#f1d47c"/><stop offset="1" stop-color="#8a6418"/></linearGradient>
<linearGradient id="gh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6418"/><stop offset=".3" stop-color="#e9c763"/><stop offset=".5" stop-color="#fff4c4"/><stop offset=".7" stop-color="#d4a648"/><stop offset="1" stop-color="#8a6418"/></linearGradient>`;

const T = {
  cz: { title: 'Dopis Ježíškovi', ed: 'Limitovaná edice', dear: 'Milý Ježíšku,', wishes: 'Moje nejtajnější přání', good: 'Letos jsem byl(a) hodný(á), protože…', draw: 'Nakresli své největší přání', name: 'Jméno', age: 'Věk', sign: 'Podpis', date: 'Datum', seal: 'PRAVÉ' },
  en: { title: 'Letter to Santa', ed: 'Limited edition', dear: 'Dear Santa,', wishes: 'My most secret wishes', good: 'This year I was good because…', draw: 'Draw your greatest wish', name: 'Name', age: 'Age', sign: 'Signature', date: 'Date', seal: 'GENUINE' },
};

function svgRos(layers, size, ink) {
  return `<svg class="ros" viewBox="${-size / 2} ${-size / 2} ${size} ${size}"><defs>${GOLD}</defs>
  <circle r="${size / 2 - 1}" fill="none" stroke="url(#g)" stroke-width="1.4"/>
  ${layers.map((l, i) => `<path d="${l.d}" transform="rotate(${l.rot.toFixed(1)})" fill="none" stroke="${i % 2 ? ink : 'url(#g)'}" stroke-opacity="${i % 2 ? .55 : 1}" stroke-width="${l.w.toFixed(2)}"/>`).join('')}
  <circle r="${size * 0.12}" fill="url(#g)"/><path d="M0 ${-size * 0.085}l${size * 0.024} ${size * 0.05} ${size * 0.055} ${size * 0.006}-${size * 0.04} ${size * 0.038} ${size * 0.011} ${size * 0.054}L0 ${size * 0.048}l-${size * 0.048} ${size * 0.026} ${size * 0.011}-${size * 0.054}-${size * 0.04}-${size * 0.038} ${size * 0.055}-${size * 0.006}z" fill="#fffaf0" opacity=".9"/></svg>`;
}

function letter(n, lang, D) {
  const t = T[lang], no = String(n).padStart(3, '0');
  const lines = (k) => Array.from({ length: k }, () => '<span class="ln"></span>').join('');
  return `<div class="pg" style="--ink:${D.ink}">
  <svg class="frame" viewBox="0 0 210 297" preserveAspectRatio="none"><defs>${GOLD}</defs>
    <rect x="6" y="6" width="198" height="285" rx="3" fill="none" stroke="url(#g)" stroke-width="1.6"/>
    <rect x="9" y="9" width="192" height="279" rx="2" fill="none" stroke="url(#g)" stroke-width=".35"/>
    <rect x="10.6" y="10.6" width="188.8" height="275.8" rx="1.6" fill="none" stroke="${D.ink}" stroke-opacity=".35" stroke-width=".25"/>
  </svg>
  ${['tl', 'tr', 'bl', 'br'].map((c) => `<div class="corner ${c}">${svgRos(D.mini, 60, D.ink)}</div>`).join('')}
  <svg class="wv top" viewBox="0 0 600 70" preserveAspectRatio="none"><defs>${GOLD}</defs><g fill="none" stroke="url(#gh)" stroke-width=".5" opacity=".55">${D.wtop}</g></svg>
  <header>
    <div class="medal">${svgRos(D.big, 200, D.ink)}</div>
    <svg class="ttl" viewBox="0 0 600 70"><defs>${GOLD}</defs><text x="300" y="52" text-anchor="middle" fill="url(#gh)" stroke="#7a5a14" stroke-width=".5">${t.title}</text></svg>
    <p class="ed">${t.ed} · Nº ${no} / 100</p>
  </header>
  <div class="fields"><div><label>${t.name}</label><span class="ln"></span></div><div class="s"><label>${t.age}</label><span class="ln"></span></div></div>
  <h3>${t.dear}</h3><div class="ruled">${lines(5)}</div>
  <h3>${t.wishes}</h3>
  <div class="wl">${[1, 2, 3, 4, 5].map((i) => `<div class="w"><b>${i}</b><span class="ln"></span></div>`).join('')}</div>
  <h3>${t.good}</h3><div class="ruled">${lines(2)}</div>
  <div class="cameo"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><defs>${GOLD}</defs><rect x="1" y="1" width="98" height="98" rx="14" ry="22" fill="#fffdf7" fill-opacity=".6" stroke="url(#g)" stroke-width="2" vector-effect="non-scaling-stroke"/><rect x="3" y="4" width="94" height="92" rx="12" ry="20" fill="none" stroke="${D.ink}" stroke-opacity=".35" stroke-width=".6" vector-effect="non-scaling-stroke" stroke-dasharray="3 3"/></svg><span>${t.draw}</span></div>
  <footer><div class="sg"><span class="ln"></span><label>${t.sign}</label></div><div class="sg s"><span class="ln"></span><label>${t.date}</label></div>
    <div class="seal"><svg viewBox="-50 -50 100 100"><defs>${GOLD}</defs><circle r="47" fill="url(#g)"/><circle r="40" fill="none" stroke="#7a5a14" stroke-width=".8" stroke-dasharray="2 2"/>
    <text y="-8" text-anchor="middle" font-size="9" fill="#5a3f0c" letter-spacing="1.5">${t.seal}</text><text y="14" text-anchor="middle" font-size="22" fill="#5a3f0c" font-weight="700">${no}</text></svg></div></footer>
  <svg class="wv bot" viewBox="0 0 600 40" preserveAspectRatio="none"><defs>${GOLD}</defs><g fill="none" stroke="url(#gh)" stroke-width=".5" opacity=".5">${D.wbot}</g></svg>
  <p class="micro">${('WISHPOST · LIMITED EDITION · Nº ' + no + '/100 · ' + D.code + ' · ').repeat(6)}</p>
</div>`;
}

function cert(n, D) {
  const no = String(n).padStart(3, '0');
  return `<div class="pg cert" style="--ink:${D.ink}">
  <svg class="frame" viewBox="0 0 210 297" preserveAspectRatio="none"><defs>${GOLD}</defs>
    <rect x="6" y="6" width="198" height="285" rx="3" fill="none" stroke="url(#g)" stroke-width="2.4"/>
    <rect x="10" y="10" width="190" height="277" rx="2" fill="none" stroke="url(#g)" stroke-width=".4"/></svg>
  ${['tl', 'tr', 'bl', 'br'].map((c) => `<div class="corner ${c}">${svgRos(D.mini, 60, D.ink)}</div>`).join('')}
  <p class="ced">Certifikát pravosti · Certificate of Authenticity</p>
  <div class="cmed">${svgRos(D.big, 200, D.ink)}</div>
  <svg class="cno" viewBox="0 0 600 150"><defs>${GOLD}</defs><text x="300" y="125" text-anchor="middle" fill="url(#gh)" stroke="#7a5a14" stroke-width=".8">Nº ${no}</text></svg>
  <p class="of">ze 100 · of 100</p>
  <div class="ctxt"><p>Toto přání je kus č. ${no} ze 100. Jeho zlatý ornament byl vygenerován jen jednou a nikdy se nebude opakovat.</p>
  <p lang="en">This letter is copy no. ${no} of 100. Its golden ornament was generated only once and will never be repeated.</p></div>
  <dl><div><dt>Barva edice / Edition ink</dt><dd>${D.inkName[0]} / ${D.inkName[1]}</dd></div><div><dt>Kód ornamentu / Ornament code</dt><dd>${D.code}</dd></div><div><dt>Vydáno / Issued</dt><dd>Vánoce 2026 · Christmas 2026</dd></div></dl>
  <div class="csig"><span class="ln"></span><label>Majitel / Owner</label></div>
  <p class="micro">${('WISHPOST · CERTIFICATE · Nº ' + no + '/100 · ' + D.code + ' · ').repeat(6)}</p>
</div>`;
}

const CSS = `@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{-webkit-print-color-adjust:exact;print-color-adjust:exact;background:#ccc}
.pg{width:210mm;height:297mm;position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 30%,#fffdf6,#f8f0dc 70%,#f1e5c8);color:#2b2418;font-family:'EB Garamond',serif;font-size:14px;padding:16mm 20mm 14mm;display:flex;flex-direction:column;gap:3mm;break-after:page}
.frame{position:absolute;inset:0;width:100%;height:100%}
.corner{position:absolute;width:21mm;height:21mm}.corner svg{width:100%;height:100%}
.tl{left:4mm;top:4mm}.tr{right:4mm;top:4mm}.bl{left:4mm;bottom:4mm}.br{right:4mm;bottom:4mm}
.wv{position:absolute;left:12mm;right:12mm;width:calc(100% - 24mm)}.wv.top{top:12mm;height:22mm}.wv.bot{bottom:13mm;height:10mm}
header{position:relative;text-align:center;display:flex;flex-direction:column;align-items:center}
.medal{width:46mm;height:46mm;margin-bottom:-2mm}.medal svg,.cmed svg{width:100%;height:100%}
.ttl{width:150mm;height:17mm}.ttl text{font-family:'Cinzel Decorative',serif;font-weight:900;font-size:50px}
.ed{font-family:'Cinzel',serif;letter-spacing:.24em;text-transform:uppercase;font-size:10.5px;color:var(--ink);font-weight:700}
.fields{display:flex;gap:8mm;position:relative}.fields>div{flex:1;display:flex;align-items:flex-end;gap:2mm}.fields .s{flex:.35}
label{font-family:'Cinzel',serif;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink);font-weight:700;white-space:nowrap}
.ln{display:block;flex:1;min-height:9mm;border-bottom:.6px solid #b48a35}
h3{font-family:'Cinzel Decorative',serif;font-size:17px;color:var(--ink);font-weight:700;position:relative;margin-top:1mm}
.ruled{display:flex;flex-direction:column;position:relative}
.wl{display:flex;flex-direction:column;position:relative}.w{display:flex;align-items:flex-end;gap:3mm}
.w b{width:7mm;height:7mm;border-radius:50%;background:linear-gradient(135deg,#8a6418,#f1d47c 45%,#c9973a);color:#3d2a06;display:grid;place-items:center;font-family:'Cinzel',serif;font-size:12px;flex:none;margin-bottom:1mm}
.cameo{flex:1;position:relative;min-height:30mm;margin:1mm 6mm 0}.cameo svg{position:absolute;inset:0;width:100%;height:100%}.cameo span{position:absolute;left:0;right:0;top:3mm;text-align:center;font-family:'Cinzel',serif;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--ink);font-weight:700}
footer{margin-top:2mm;display:flex;align-items:flex-end;gap:7mm;position:relative;padding-bottom:6mm}
.sg{flex:1;display:flex;flex-direction:column;gap:1mm}.sg.s{flex:.5}
.seal{width:27mm;height:27mm;flex:none;filter:drop-shadow(0 1.5mm 1.5mm #0003)}.seal svg{width:100%;height:100%;font-family:'Cinzel',serif}
.micro{position:absolute;left:14mm;right:14mm;bottom:8.5mm;font-size:5px;letter-spacing:.08em;white-space:nowrap;overflow:hidden;color:#9b7a35;font-family:'Cinzel',serif}
.cert{align-items:center;text-align:center;padding-top:22mm;gap:4mm}
.ced{font-family:'Cinzel',serif;letter-spacing:.2em;text-transform:uppercase;font-size:12px;color:var(--ink);font-weight:700;position:relative}
.cmed{width:96mm;height:96mm;position:relative}
.cno{width:150mm;height:36mm;position:relative}.cno text{font-family:'Cinzel Decorative',serif;font-weight:900;font-size:130px}
.of{font-family:'Cinzel',serif;letter-spacing:.3em;color:var(--ink);font-size:13px;margin-top:-3mm;position:relative}
.ctxt{max-width:140mm;font-size:15px;line-height:1.5;position:relative}.ctxt p+p{font-style:italic;margin-top:2mm;opacity:.85}
dl{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;width:100%;margin-top:3mm;position:relative}
dt{font-family:'Cinzel',serif;font-size:8.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink);font-weight:700}dd{font-size:13px;margin-top:1mm}
.csig{width:80mm;margin-top:auto;margin-bottom:14mm;display:flex;flex-direction:column;gap:1mm;position:relative}`;

(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  const manifest = [];
  for (let n = FROM; n <= TO; n++) {
    const rand = rng(n * 7919);
    const inkI = Math.floor(rand() * INKS.length);
    const D = {
      ink: INKS[inkI][0], inkName: [INKS[inkI][1], INKS[inkI][2]],
      big: rosette(rand, 200), mini: rosette(rand, 60).slice(0, 2),
      wtop: waves(rand, 600, 70, 14), wbot: waves(rand, 600, 40, 7),
      code: 'WP-' + String(n).padStart(3, '0') + '-' + Math.floor(rand() * 0xffffff).toString(16).toUpperCase().padStart(6, '0'),
    };
    const html = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=Cinzel+Decorative:wght@700;900&family=EB+Garamond:ital,wght@0,400;0,600;1,400&display=block"><style>${CSS}</style></head><body>${letter(n, 'cz', D)}${letter(n, 'en', D)}${cert(n, D)}</body></html>`;
    await pg.setContent(html, { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    const no = String(n).padStart(3, '0');
    await pg.pdf({ path: path.join(OUT, `Wishpost-Deluxe-No-${no}.pdf`), format: 'A4', printBackground: true });
    if ([1, 7, 17, 24, 50, 77, 100].includes(n)) {
      const els = await pg.$$('.pg');
      await els[0].screenshot({ path: path.join(PREV, `deluxe-${no}-cz.png`) });
      await els[1].screenshot({ path: path.join(PREV, `deluxe-${no}-en.png`) });
      await els[2].screenshot({ path: path.join(PREV, `deluxe-${no}-cert.png`) });
    }
    manifest.push({ no, code: D.code, ink: D.inkName[0] });
  }
  if (FROM === 1 && TO === 100) fs.writeFileSync(path.join(OUT, 'seznam-cisel.csv'), 'cislo,kod,barva,prodano_komu,datum\n' + manifest.map((m) => `${m.no},${m.code},${m.ink},,`).join('\n') + '\n');
  await b.close();
  console.log('hotovo', FROM, '-', TO);
})();
