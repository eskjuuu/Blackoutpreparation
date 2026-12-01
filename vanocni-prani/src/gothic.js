// GOTHIC DELUXE — 10 návrhů: gotika × futurismus, řetězy, mandaly, metalické barvy.
// Výstup: gothic/Gothic-Deluxe-XX-<id>-<cz|en>.pdf + gothic/nahledy/*.png
// Spuštění: node src/gothic.js [jen-id]
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'gothic');
const PREV = path.join(OUT, 'nahledy');
fs.mkdirSync(PREV, { recursive: true });
const ONLY = process.argv[2];

// ── kovy (SVG gradienty v mm souřadnicích, odrážené pruhy = kovový lesk) ──
const METALS = {
  chrome: ['#8a93a3', '#ffffff', '#c3cad4', '#ffffff', '#6f7886', '#f2f5f9'],
  gold: ['#9a7218', '#ffe08a', '#d6a531', '#fffbe0', '#a8801e', '#ffd75e'],
  rose: ['#b0605a', '#ffd6ca', '#e3958a', '#fff3ef', '#bd6c63', '#ffc2b3'],
  copper: ['#93471e', '#ffb67f', '#d26b33', '#ffe6d1', '#a3521f', '#ff9a5c'],
  gun: ['#5b6069', '#d9dde3', '#7c828b', '#ffffff', '#4b5058', '#b8bec6'],
  holo: ['#ff9ad8', '#a8f0ff', '#d4c2ff', '#fff6b3', '#9bffe3', '#ffc2ec'],
  emerald: ['#0b7a58', '#8cffd0', '#14b37f', '#e5fff4', '#0d8a63', '#4dffb5'],
  brass: ['#8a6418', '#f5d27a', '#b88c33', '#fff4c7', '#94701f', '#ecc15a'],
  cobalt: ['#2f5bd6', '#bfe0ff', '#4c84ff', '#f0f8ff', '#3366e6', '#8cc4ff'],
  magenta: ['#c2188f', '#ff9be3', '#ff3fbf', '#ffe3f7', '#d81b9c', '#ff6fd1'],
  cyan: ['#0aa4c2', '#a6f8ff', '#22d3ee', '#ecfeff', '#0bb5d4', '#5eeaff'],
};
const cssMetal = (k, a = 115) => `linear-gradient(${a}deg,${METALS[k].map((c, i) => `${c} ${Math.round(i / (METALS[k].length - 1) * 100)}%`).join(',')})`;
function defs(list) {
  return list.map((k) => `<linearGradient id="m-${k}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="46" y2="30" spreadMethod="reflect">${METALS[k].map((c, i) => `<stop offset="${(i / (METALS[k].length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('') +
    `<pattern id="candy" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#fff6f6"/><rect width="2" height="4" fill="#d4142f"/></pattern>
     <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.1" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="shine" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".55" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
     <radialGradient id="core" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#bff6ff"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>`;
}
function rng(seed) { let s = seed * 7919 + 13; return () => (s = s * 16807 % 2147483647) / 2147483647; }
const f = (n) => (+n).toFixed(2);

// ── tvary rámů ──
function frame(shape, m) {
  const W = 210, H = 297, R = W - m, B = H - m;
  switch (shape) {
    case 'arch': return `M${m},${B} V96 C${m},52 ${70},${m + 14} 105,${m} C${140},${m + 14} ${R},52 ${R},96 V${B} Z`;
    case 'octa': { const c = 22 - m * .4; return `M${m + c},${m} H${R - c} L${R},${m + c} V${B - c} L${R - c},${B} H${m + c} L${m},${B - c} V${m + c} Z`; }
    case 'hex': return `M105,${m} L${R},${m + 34} V${B - 34} L105,${B} L${m},${B - 34} V${m + 34} Z`;
    case 'shield': return `M${m},${m + 8} Q105,${m - 8} ${R},${m + 8} V190 Q${R},${B - 30} 105,${B} Q${m},${B - 30} ${m},190 Z`;
    case 'hud': { const c = 14; return `M${m},${m + c} L${m + c},${m} H86 L92,${m + 5} H118 L124,${m} H${R - c} L${R},${m + c} V140 L${R - 4},146 V160 L${R},166 V${B - c} L${R - c},${B} H${m + c} L${m},${B - c} V166 L${m + 4},160 V146 L${m},140 Z`; }
    case 'castle': { let d = `M${m},${B} V${m + 14}`; const n = 11, w = (R - m) / n; for (let i = 0; i < n; i++) { const x = m + i * w; d += i % 2 ? ` H${f(x + w)}` : ` H${f(x)} V${m} H${f(x + w)} V${m + 14}`; } return d + ` V${B} Z`; }
    case 'rose': return `M${m},${B} V58 H58 A47,47 0 0 1 152,58 H${R} V${B} Z`;
    case 'ogee': return `M${m},${B} V80 C${m},40 60,46 80,30 C95,18 98,${m + 4} 105,${m} C112,${m + 4} 115,18 130,30 C150,46 ${R},40 ${R},80 V${B} Z`;
    default: return `M${m},${m} H${R} V${B} H${m} Z`;
  }
}

// ── ornamenty ──
function chain(x1, y1, x2, y2, sag, L, grad, w = .55, candy = false) {
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + sag;
  const P = (t) => [(1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t * t * x2, (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t * t * y2];
  const pts = []; let len = 0, prev = P(0);
  for (let i = 1; i <= 400; i++) { const p = P(i / 400); len += Math.hypot(p[0] - prev[0], p[1] - prev[1]); pts.push([len, ...p]); prev = p; }
  let out = '', k = 0;
  for (let s = L / 2; s < len; s += L * .78, k++) {
    const j = pts.findIndex((q) => q[0] >= s); if (j < 1) continue;
    const [, x, y] = pts[j], [, px, py] = pts[j - 1];
    const a = Math.atan2(y - py, x - px) * 180 / Math.PI;
    out += k % 2
      ? `<rect x="${f(-L * .55)}" y="${f(-L * .09)}" width="${f(L * 1.1)}" height="${f(L * .18)}" rx="${f(L * .09)}" transform="translate(${f(x)},${f(y)}) rotate(${f(a)})" fill="${candy ? 'url(#candy)' : grad}" stroke="${candy ? '#a10f25' : 'none'}" stroke-width=".2"/>`
      : `<ellipse rx="${f(L * .58)}" ry="${f(L * .3)}" transform="translate(${f(x)},${f(y)}) rotate(${f(a)})" fill="none" stroke="${candy ? 'url(#candy)' : grad}" stroke-width="${f(candy ? w * 1.7 : w)}"/>`;
  }
  return `<g>${out}</g>`;
}
function petals(n, r0, l, w, grad, sw, rot = 0, fill = 'none') {
  const p = `M0,${-r0} C${w},${-r0 - l * .3} ${w},${-r0 - l * .75} 0,${-r0 - l} C${-w},${-r0 - l * .75} ${-w},${-r0 - l * .3} 0,${-r0} Z`;
  return Array.from({ length: n }, (_, i) => `<path d="${p}" transform="rotate(${f(rot + i * 360 / n)})" fill="${fill}" stroke="${grad}" stroke-width="${sw}"/>`).join('');
}
function mandala(cx, cy, r, seed, grad, grad2, sw = .35) {
  const R = rng(seed); let g = '';
  const n = [8, 12, 16, 24][Math.floor(R() * 4)];
  g += `<circle r="${r}" fill="none" stroke="${grad}" stroke-width="${sw * 2}"/><circle r="${f(r * .96)}" fill="none" stroke="${grad2}" stroke-width="${sw}" stroke-dasharray="${f(r * .04)} ${f(r * .03)}"/>`;
  g += petals(n, r * .55, r * .38, r * (.08 + R() * .06), grad, sw);
  g += petals(n, r * .55, r * .3, r * .05, grad2, sw * .7, 180 / n);
  g += petals(n * 2, r * .3, r * .22, r * .035, grad, sw * .8);
  g += Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n; return `<circle cx="${f(Math.cos(a) * r * .9)}" cy="${f(Math.sin(a) * r * .9)}" r="${f(r * .022)}" fill="${grad}"/>`; }).join('');
  g += `<circle r="${f(r * .3)}" fill="none" stroke="${grad}" stroke-width="${sw * 1.6}"/>` + petals(8, r * .04, r * .22, r * .06, grad2, sw, 22.5);
  return `<g transform="translate(${cx},${cy})">${g}</g>`;
}
function rose(cx, cy, r, grad, grad2, sw = .45, core = false) {
  let g = `<circle r="${r}" fill="none" stroke="${grad}" stroke-width="${sw * 3}"/><circle r="${f(r * .9)}" fill="none" stroke="${grad}" stroke-width="${sw}"/>`;
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    g += `<line x1="${f(Math.cos(a) * r * .34)}" y1="${f(Math.sin(a) * r * .34)}" x2="${f(Math.cos(a) * r * .9)}" y2="${f(Math.sin(a) * r * .9)}" stroke="${grad}" stroke-width="${sw}"/>`;
    const b = a + Math.PI / 12;
    g += `<circle cx="${f(Math.cos(b) * r * .7)}" cy="${f(Math.sin(b) * r * .7)}" r="${f(r * .13)}" fill="none" stroke="${grad2}" stroke-width="${sw}"/>`;
    g += `<circle cx="${f(Math.cos(b) * r * .7)}" cy="${f(Math.sin(b) * r * .7)}" r="${f(r * .06)}" fill="none" stroke="${grad}" stroke-width="${sw * .7}"/>`;
  }
  g += petals(6, r * .06, r * .26, r * .1, grad2, sw) + `<circle r="${f(r * .34)}" fill="none" stroke="${grad}" stroke-width="${sw * 1.4}"/>`;
  if (core) g = `<circle r="${f(r * .55)}" fill="url(#core)" opacity=".9"/>` + g;
  return `<g transform="translate(${cx},${cy})">${g}</g>`;
}
function snowflake(cx, cy, r, grad, sw = .6) {
  let arm = `<line x1="0" y1="0" x2="0" y2="${-r}"/>`;
  [.35, .55, .75].forEach((t, i) => { const l = r * (.28 - i * .06); arm += `<path d="M${f(-l)},${f(-r * t - l)} L0,${f(-r * t)} L${f(l)},${f(-r * t - l)}"/>`; });
  arm += `<path d="M${f(-r * .06)},${f(-r * .92)} L0,${f(-r)} L${f(r * .06)},${f(-r * .92)}"/>`;
  return `<g transform="translate(${cx},${cy})" stroke="${grad}" stroke-width="${sw}" fill="none" stroke-linecap="round">${Array.from({ length: 6 }, (_, i) => `<g transform="rotate(${i * 60})">${arm}</g>`).join('')}<circle r="${f(r * .14)}"/></g>`;
}
function antlers(cx, cy, r, grad, grad2, sw = .55) {
  const one = `<path d="M0,${f(-r * .28)} C${f(r * .05)},${f(-r * .5)} ${f(-r * .04)},${f(-r * .7)} ${f(r * .02)},${f(-r)} M${f(r * .01)},${f(-r * .45)} C${f(r * .12)},${f(-r * .5)} ${f(r * .16)},${f(-r * .58)} ${f(r * .2)},${f(-r * .68)} M0,${f(-r * .62)} C${f(-r * .1)},${f(-r * .66)} ${f(-r * .15)},${f(-r * .74)} ${f(-r * .17)},${f(-r * .84)} M${f(r * .015)},${f(-r * .8)} C${f(r * .08)},${f(-r * .84)} ${f(r * .1)},${f(-r * .9)} ${f(r * .12)},${f(-r * .96)}"/>`;
  return `<g transform="translate(${cx},${cy})" fill="none" stroke-linecap="round"><g stroke="${grad}" stroke-width="${sw * 1.6}">${Array.from({ length: 9 }, (_, i) => `<g transform="rotate(${i * 40})">${one}</g>`).join('')}</g>
    <g stroke="${grad2}" stroke-width="${sw}"><circle r="${f(r * .24)}"/><circle r="${f(r * .18)}" stroke-dasharray="1 1"/></g>${petals(9, r * .02, r * .15, r * .045, grad2, sw, 20)}
    ${Array.from({ length: 9 }, (_, i) => { const a = (i * 40 - 90) * Math.PI / 180; return `<circle cx="${f(Math.cos(a) * r)}" cy="${f(Math.sin(a) * r)}" r="${f(r * .035)}" fill="${grad2}"/>`; }).join('')}</g>`;
}
function gear(cx, cy, r, teeth, grad, sw = .6, rot = 0) {
  let d = ''; const ri = r * .82;
  for (let i = 0; i < teeth; i++) {
    const a0 = i / teeth * Math.PI * 2, a1 = a0 + Math.PI / teeth * .45, a2 = a0 + Math.PI / teeth, a3 = a0 + Math.PI / teeth * 1.55;
    const p = (a, rr) => `${f(Math.cos(a) * rr)},${f(Math.sin(a) * rr)}`;
    d += `${i ? 'L' : 'M'}${p(a0, ri)} L${p(a1, r)} L${p(a2, r)} L${p(a3, ri)} `;
  }
  return `<g transform="translate(${cx},${cy}) rotate(${rot})" fill="none" stroke="${grad}" stroke-width="${sw}"><path d="${d}Z"/><circle r="${f(r * .55)}"/><circle r="${f(r * .18)}"/>${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="${f(Math.cos(i * Math.PI / 3) * r * .18)}" y1="${f(Math.sin(i * Math.PI / 3) * r * .18)}" x2="${f(Math.cos(i * Math.PI / 3) * r * .55)}" y2="${f(Math.sin(i * Math.PI / 3) * r * .55)}"/>`).join('')}</g>`;
}
function clockface(cx, cy, r, grad, grad2) {
  let g = `<circle r="${r}" fill="none" stroke="${grad}" stroke-width="1.4"/><circle r="${f(r * .9)}" fill="none" stroke="${grad2}" stroke-width=".4"/>`;
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2 - Math.PI / 2, l = i % 6 ? .82 : .74; g += `<line x1="${f(Math.cos(a) * r * l)}" y1="${f(Math.sin(a) * r * l)}" x2="${f(Math.cos(a) * r * .9)}" y2="${f(Math.sin(a) * r * .9)}" stroke="${grad}" stroke-width="${i % 6 ? .4 : .9}"/>`; if (i % 6 === 0) g += `<text x="${f(Math.cos(a) * r * .6)}" y="${f(Math.sin(a) * r * .6 + 2)}" text-anchor="middle" font-size="${f(r * .14)}" fill="${grad}" font-family="Tektur">${i || 24}</text>`; }
  g += `<path d="M0,0 L${f(r * .05)},${f(-r * .55)} L0,${f(-r * .68)} L${f(-r * .05)},${f(-r * .55)}Z" fill="${grad}" transform="rotate(-20)"/><path d="M0,0 L${f(r * .04)},${f(-r * .35)} L0,${f(-r * .44)} L${f(-r * .04)},${f(-r * .35)}Z" fill="${grad2}" transform="rotate(105)"/><circle r="${f(r * .05)}" fill="${grad}"/>`;
  return `<g transform="translate(${cx},${cy})">${g}</g>`;
}
function circuits(seed, n, grad, box) {
  const R = rng(seed); let g = '';
  for (let i = 0; i < n; i++) {
    const side = Math.floor(R() * 4); let x, y;
    if (side === 0) { x = box[0] + R() * (box[2] - box[0]); y = box[1]; } else if (side === 1) { x = box[2]; y = box[1] + R() * (box[3] - box[1]); }
    else if (side === 2) { x = box[0] + R() * (box[2] - box[0]); y = box[3]; } else { x = box[0]; y = box[1] + R() * (box[3] - box[1]); }
    let d = `M${f(x)},${f(y)}`; const steps = 2 + Math.floor(R() * 3);
    for (let s = 0; s < steps; s++) {
      const l = 4 + R() * 12;
      if ((s + side) % 2) x += (side === 1 ? -1 : side === 3 ? 1 : R() < .5 ? -1 : 1) * l; else y += (side === 0 ? 1 : side === 2 ? -1 : R() < .5 ? -1 : 1) * l;
      d += ` L${f(x)},${f(y)}`;
    }
    g += `<path d="${d}" fill="none" stroke="${grad}" stroke-width=".35"/><circle cx="${f(x)}" cy="${f(y)}" r=".9" fill="none" stroke="${grad}" stroke-width=".35"/>`;
  }
  return g;
}
function wings(cx, cy, span, grad, grad2) {
  let g = '';
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) {
    const t = i / 10, a = (-70 + t * 80) * s, len = span * (.55 + Math.sin(t * Math.PI) * .45), w = 2.4 - t;
    g += `<g transform="translate(${cx + s * 6},${cy}) rotate(${f(a + 90 * s)})"><path d="M0,0 C${w},${f(-len * .3)} ${w},${f(-len * .8)} 0,${f(-len)} C${-w},${f(-len * .8)} ${-w},${f(-len * .3)} 0,0Z" fill="none" stroke="${i % 2 ? grad2 : grad}" stroke-width=".45"/><line x1="0" y1="0" x2="0" y2="${f(-len * .9)}" stroke="${grad2}" stroke-width=".2"/>${i % 3 === 0 ? `<circle cy="${f(-len)}" r=".8" fill="${grad2}"/>` : ''}</g>`;
  }
  return g;
}
function hud(cx, cy, r, grad, grad2) {
  return `<g transform="translate(${cx},${cy})" fill="none"><circle r="${r}" stroke="${grad}" stroke-width=".5" stroke-dasharray="${f(r * .3)} ${f(r * .08)} 1 ${f(r * .08)}"/><circle r="${f(r * .86)}" stroke="${grad2}" stroke-width="1.2" stroke-dasharray="0.6 1.4"/><circle r="${f(r * .7)}" stroke="${grad}" stroke-width=".3"/>
    ${Array.from({ length: 36 }, (_, i) => { const a = i * 10 * Math.PI / 180, l = i % 3 ? .94 : .9; return `<line x1="${f(Math.cos(a) * r * l)}" y1="${f(Math.sin(a) * r * l)}" x2="${f(Math.cos(a) * r)}" y2="${f(Math.sin(a) * r)}" stroke="${grad}" stroke-width=".3"/>`; }).join('')}
    <path d="M${f(-r * 1.15)},0 H${f(-r * .78)} M${f(r * .78)},0 H${f(r * 1.15)}" stroke="${grad2}" stroke-width=".4"/></g>`;
}
function spires(y, grad, grad2, n = 9) {
  let g = ''; const w = 190 / n;
  for (let i = 0; i < n; i++) {
    const x = 10 + i * w, h = 18 + Math.sin(i / (n - 1) * Math.PI) * 30;
    g += `<path d="M${f(x + 1)},${y} V${f(y - h * .45)} L${f(x + w / 2)},${f(y - h)} L${f(x + w - 1)},${f(y - h * .45)} V${y}" fill="none" stroke="${grad}" stroke-width=".6"/><path d="M${f(x + w * .3)},${y} V${f(y - h * .4)} Q${f(x + w / 2)},${f(y - h * .62)} ${f(x + w * .7)},${f(y - h * .4)} V${y}" fill="none" stroke="${grad2}" stroke-width=".35"/><path d="M${f(x + w / 2)},${f(y - h - 3)} l1,3 -1,1.4 -1,-1.4z" fill="${grad2}"/>`;
  }
  return g;
}
function bulbs(x1, y1, x2, y2, sag, cols) {
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + sag; let g = `<path d="M${x1},${y1} Q${cx},${cy} ${x2},${y2}" fill="none" stroke="#c9c9d6" stroke-width=".3"/>`;
  for (let i = 1; i < 14; i++) { const t = i / 14, x = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t * t * x2, y = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t * t * y2; const c = cols[i % cols.length]; g += `<ellipse cx="${f(x)}" cy="${f(y + 2.2)}" rx="1.3" ry="2" fill="${c}" filter="url(#glow)"/>`; }
  return g;
}
function scallops(y, grad, n = 21) { const w = 194 / n; let d = `M8,${y}`; for (let i = 0; i < n; i++) d += ` q${f(w / 2)},${f(w * .55)} ${f(w)},0`; return `<path d="${d}" fill="none" stroke="${grad}" stroke-width="1.1" stroke-linecap="round"/>`; }
function crystals(x, y, s, grad) { return `<g transform="translate(${x},${y}) scale(${s})" fill="none" stroke="${grad}" stroke-width=".6"><path d="M0,0 L-4,-12 L0,-22 L4,-12Z M-6,2 L-12,-8 L-9,-15 L-5,-6Z M6,2 L12,-8 L9,-15 L5,-6Z"/><path d="M0,0 V-22 M-4,-12 H4" stroke-width=".25"/></g>`; }

// markery u přání (16×16 mm box)
function marker(type, grad, n) {
  const body = {
    gem: `<path d="M8,1 L14,6 L8,15 L2,6Z M2,6 H14 M5,6 L8,15 L11,6 M5,6 L8,1 L11,6" fill="none" stroke="${grad}" stroke-width=".7"/>`,
    link: `<ellipse cx="8" cy="8" rx="6.5" ry="3.6" fill="none" stroke="${grad}" stroke-width="1.4" transform="rotate(-35 8 8)"/>`,
    snow: `<g stroke="${grad}" stroke-width=".8" fill="none">${[0, 60, 120].map((a) => `<line x1="8" y1="1.5" x2="8" y2="14.5" transform="rotate(${a} 8 8)"/>`).join('')}</g>`,
    rune: `<circle cx="8" cy="8" r="6.4" fill="none" stroke="${grad}" stroke-width=".8"/><path d="M8,2 V14 M3.5,5.5 L12.5,10.5" stroke="${grad}" stroke-width=".6"/>`,
    button: `<circle cx="8" cy="8" r="6.4" fill="${grad}"/><circle cx="6" cy="6.5" r=".9" fill="#2a160a"/><circle cx="10" cy="6.5" r=".9" fill="#2a160a"/><circle cx="6" cy="9.8" r=".9" fill="#2a160a"/><circle cx="10" cy="9.8" r=".9" fill="#2a160a"/>`,
    gear: `<g transform="translate(8,8)">${gear(0, 0, 6.6, 10, grad, .8).replace('<g transform="translate(0,0) rotate(0)"', '<g')}</g>`,
    bulb: `<ellipse cx="8" cy="9" rx="4" ry="5.5" fill="${grad}" filter="url(#glow)"/><rect x="6.2" y="1.5" width="3.6" height="2.6" fill="#9aa0a8"/>`,
    crystal: `<path d="M8,1 L12,7 L8,15 L4,7Z M4,7 H12 M8,1 V15" fill="none" stroke="${grad}" stroke-width=".7"/>`,
    holo: `<path d="M8,1 L14,6 L8,15 L2,6Z" fill="${grad}" opacity=".85"/><path d="M2,6 H14 M5,6 L8,15 L11,6" stroke="#fff" stroke-width=".5" fill="none"/>`,
    antler: `<circle cx="8" cy="8" r="6.4" fill="none" stroke="${grad}" stroke-width=".9"/><path d="M8,12 V5 M8,8 L5,5.4 M8,6.5 L11,4.4" stroke="${grad}" stroke-width=".7" fill="none" stroke-linecap="round"/>`,
  }[type];
  return `<svg class="mk" viewBox="0 0 16 16">${body}<text x="8" y="${type === 'button' || type === 'bulb' || type === 'holo' ? 21 : 10.6}" text-anchor="middle" font-size="${type === 'button' || type === 'bulb' || type === 'holo' ? 0 : 5.4}" font-family="Tektur" font-weight="700" fill="${grad}">${n}</text></svg>`;
}

const COMMON = {
  cz: { name: 'Jméno', age: 'Věk', dear: 'Milý Ježíšku,', sign: 'Podpis', date: 'Datum', ed: 'GOTHIC DELUXE EDICE' },
  en: { name: 'Name', age: 'Age', dear: 'Dear Santa,', sign: 'Signature', date: 'Date', ed: 'GOTHIC DELUXE EDITION' },
};

// ── 10 návrhů ──
const D = [
  { id: 'chramovy-reaktor', dark: true, bg: '#05070d', bg2: '#0c1a2a', ink: '#e8f6ff', m1: 'chrome', m2: 'cyan', shape: 'arch', mk: 'gem', head: "'Jacquard 24'", sub: "'Michroma'", ts: 44, top: 98,
    t: ['Chrámový reaktor přání', 'The Cathedral Reactor of Wishes'],
    s: ['Rozeta z ledu a světla pohání Ježíškovy sáně. Každé přání = 1 000 megawattů radosti.', 'A rose window of ice and light powers Santa’s sleigh. Every wish = 1,000 megawatts of joy.'],
    w: ['Palivové tyče přání', 'Wish fuel rods'], v: ['Protokol dobra — letos jsem', 'Kindness protocol — this year I'],
    vs: [['dobil(a) někomu baterku úsměvem', 'zchladil(a) hádku', 'sdílel(a) energii', 'zářil(a) i ve tmě'], ['recharged someone with a smile', 'cooled down an argument', 'shared my energy', 'shone even in the dark']],
    deco: (g1, g2) => rose(105, 50, 38, g1, g2, .5, true) + chain(14, 14, 66, 44, 10, 3.2, g1) + chain(196, 14, 144, 44, 10, 3.2, g1) + circuits(3, 26, g2, [10, 100, 200, 288]) + hud(105, 50, 44, g2, g1) },
  { id: 'retezy-z-cukrovych-hulek', dark: false, bg: '#fff5f6', bg2: '#ffe3e8', ink: '#4a0d18', m1: 'rose', m2: 'chrome', shape: 'octa', mk: 'link', head: "'Pirata One'", sub: "'Syncopate'", ts: 52, top: 70, candy: true,
    t: ['Řetězy z cukrových hůlek', 'Candy-Cane Chains'],
    s: ['Přání jsou tak silná, že by uletěla. Proto je poutáme sladkými řetězy, dokud nedorazí Ježíšek.', 'These wishes are so strong they would fly away, so we chain them with candy canes until Santa arrives.'],
    w: ['Připoutaná přání', 'Chained-down wishes'], v: ['Sladké sliby', 'Sweet vows'],
    vs: [['podělím se o cukroví', 'nebudu mlsat tajně', 'udělám někomu radost', 'pomůžu s pečením'], ['share my sweets', 'no secret snacking', 'make someone happy', 'help with the baking']],
    deco: (g1, g2) => chain(10, 30, 200, 30, 6, 4.4, g1, .9, true) + chain(12, 32, 12, 285, 0, 4.4, g1, .9, true) + chain(198, 32, 198, 285, 0, 4.4, g1, .9, true) + chain(12, 285, 198, 285, -4, 4.4, g1, .9, true) +
      `<g opacity=".22">${mandala(170, 230, 46, 4, g1, g2, .4)}${mandala(40, 120, 30, 9, g1, g2, .4)}</g>` + mandala(105, 30, 16, 5, g1, '#d4142f', .45) },
  { id: 'snezna-katedrala', dark: false, bg: '#f2f7fc', bg2: '#dfeaf6', ink: '#16243a', m1: 'chrome', m2: 'holo', shape: 'arch', mk: 'snow', head: "'Cinzel Decorative'", sub: "'Megrim'", ts: 36, top: 104,
    t: ['Sněhová katedrála', 'The Snowflake Cathedral'],
    s: ['Postavena z miliardy vloček, z nichž žádná není stejná. Přesně jako tvoje přání.', 'Built from a billion snowflakes and no two alike. Exactly like your wishes.'],
    w: ['Vločky v oknech', 'Flakes in the windows'], v: ['Mrazivě hodná rozhodnutí', 'Frostily nice choices'],
    vs: [['zahřál(a) jsem někoho objetím', 'byl(a) jsem trpělivý(á)', 'nakrmil(a) ptáčky', 'postavil(a) sněhuláka pro radost'], ['warmed someone with a hug', 'stayed patient', 'fed the birds', 'built a snowman for joy']],
    deco: (g1, g2) => snowflake(105, 54, 36, g2, .9) + snowflake(105, 54, 24, g1, .5) + `<path d="M40,96 V64 C40,40 70,30 105,22 C140,30 170,40 170,64 V96" fill="none" stroke="${g1}" stroke-width=".5"/>` +
      [30, 180].map((x) => snowflake(x, 120, 9, g2, .5) + snowflake(x, 200, 7, g1, .4)).join('') + `<g opacity=".35">${Array.from({ length: 18 }, (_, i) => snowflake(20 + (i * 47) % 170, 130 + (i * 61) % 150, 2 + (i % 3), g2, .3)).join('')}</g>` },
  { id: 'kyber-serafin', dark: true, bg: '#0a0a0f', bg2: '#1a1626', ink: '#f6f1e6', m1: 'gold', m2: 'chrome', shape: 'hud', mk: 'rune', head: "'Jacquarda Bastarda 9'", sub: "'Chakra Petch'", ts: 32, top: 98,
    t: ['Kybernetický serafín', 'The Cyber Seraph'],
    s: ['Strážný anděl verze 2.0 hlídá tvá přání. Firmware: laskavost. Baterie: nekonečná.', 'Guardian angel version 2.0 protects your wishes. Firmware: kindness. Battery: infinite.'],
    w: ['Přání v paměti anděla', 'Wishes in angel memory'], v: ['Aktualizace duše — letos jsem', 'Soul update — this year I'],
    vs: [['ochránil(a) slabšího', 'odpustil(a) chybu', 'pomohl(a) bez odměny', 'byl(a) světlem pro ostatní'], ['protected someone smaller', 'forgave a mistake', 'helped for free', 'was a light for others']],
    deco: (g1, g2) => wings(105, 56, 46, g1, g2) + hud(105, 52, 19, g2, g1) + `<circle cx="105" cy="52" r="9" fill="url(#core)" opacity=".6"/><ellipse cx="105" cy="26" rx="16" ry="3.4" fill="none" stroke="${g1}" stroke-width="1" filter="url(#glow)"/>` + circuits(11, 18, g2, [8, 110, 202, 290]) },
  { id: 'pernikova-pevnost', dark: true, bg: '#1a0e08', bg2: '#2e1a10', ink: '#fff2e4', m1: 'copper', m2: 'gold', shape: 'castle', mk: 'button', head: "'New Rocker'", sub: "'Tektur'", ts: 36, top: 78,
    t: ['Gotická perníková pevnost', 'The Gothic Gingerbread Fortress'],
    s: ['Hradby z perníku, okna z karamelu, padací most na řetězech z cukroví. Vstup jen s dobrým srdcem.', 'Walls of gingerbread, caramel windows, a drawbridge on candy chains. Entry with a good heart only.'],
    w: ['Poklady ve sklepení', 'Treasure in the vault'], v: ['Rytířské skutky', 'Knightly deeds'],
    vs: [['bránil(a) jsem kamaráda', 'pomohl(a) jsem péct', 'rozdělil(a) jsem se o mlsky', 'uklidil(a) svůj hrad'], ['defended a friend', 'helped with baking', 'shared my treats', 'tidied my castle']],
    deco: (g1, g2) => scallops(26, '#fff6ea', 21) + scallops(281, '#fff6ea', 21) + chain(30, 60, 70, 40, 2, 3.2, g1) + chain(180, 60, 140, 40, 2, 3.2, g1) +
      `<path d="M70,40 H140 V62 Q105,48 70,62Z" fill="none" stroke="${g2}" stroke-width=".8"/><path d="M90,62 V46 Q105,36 120,46 V62" fill="none" stroke="${g1}" stroke-width=".7"/>` + [30, 180].map((x) => `<path d="M${x - 7},70 V44 L${x},34 L${x + 7},44 V70" fill="none" stroke="${g2}" stroke-width=".7"/>`).join('') },
  { id: 'mandala-devitti-sobu', dark: true, bg: '#03130e', bg2: '#082a1f', ink: '#ecfff6', m1: 'emerald', m2: 'gold', shape: 'rose', mk: 'antler', head: "'Grenze Gotisch'", sub: "'Unbounded'", ts: 33, top: 104,
    t: ['Mandala devíti sobů', 'The Mandala of Nine Reindeer'],
    s: ['Devět párů parohů se točí jako kompas. Ať ukazuje kamkoliv, vždy najde cestu k tvému domu.', 'Nine sets of antlers spin like a compass. Wherever it points, it always finds your home.'],
    w: ['Přání na parozích', 'Wishes on the antlers'], v: ['Sobí ctnosti', 'Reindeer virtues'],
    vs: [['táhl(a) jsem za jeden provaz', 'byl(a) jsem rychlý(á) v pomoci', 'svítil(a) jsem jako Rudolf', 'nikdy jsem nezabloudil(a) od pravdy'], ['pulled together with my team', 'was quick to help', 'shone like a red nose', 'never strayed from the truth']],
    deco: (g1, g2) => antlers(105, 56, 44, g1, g2) + mandala(105, 56, 20, 21, g2, g1, .35) + `<g opacity=".18">${mandala(105, 200, 90, 6, g1, g2, .5)}</g>` },
  { id: 'holograficky-relikviar', dark: false, bg: '#fbfbff', bg2: '#eef0ff', ink: '#2a2340', m1: 'holo', m2: 'chrome', shape: 'hex', mk: 'holo', head: "'Cinzel Decorative'", sub: "'Michroma'", ts: 34, top: 92,
    t: ['Holografický relikviář', 'The Holographic Reliquary'],
    s: ['Tvoje přání se ukládá do posvátné schránky z budoucnosti. Otevřít ji smí jen Ježíšek a jen o Vánocích.', 'Your wish is sealed in a sacred casket from the future. Only Santa may open it, and only at Christmas.'],
    w: ['Uložené relikvie', 'Sealed relics'], v: ['Duhové sliby', 'Rainbow promises'],
    vs: [['budu laskavý(á) ke všem barvám lidí', 'zkusím něco nového', 'budu se smát nahlas', 'daruji jednu svou věc'], ['be kind to people of every colour', 'try something new', 'laugh out loud', 'give one of my things away']],
    deco: (g1, g2) => `<path d="M70,78 V44 Q70,24 105,18 Q140,24 140,44 V78Z" fill="url(#m-holo)" opacity=".28"/><path d="M70,78 V44 Q70,24 105,18 Q140,24 140,44 V78Z M70,48 H140 M80,78 V54 M130,78 V54" fill="none" stroke="${g2}" stroke-width=".6"/>` + mandala(105, 52, 14, 33, g1, g2, .35) + [[60, 30], [150, 30], [40, 250], [170, 250]].map(([x, y]) => mandala(x, y, 10, x + y, g1, g2, .3)).join('') },
  { id: 'hodinovy-stroj-hvezdy', dark: true, bg: '#0d0b08', bg2: '#1f1910', ink: '#fbf3df', m1: 'brass', m2: 'gun', shape: 'octa', mk: 'gear', head: "'Pirata One'", sub: "'Tektur'", ts: 42, top: 94,
    t: ['Hodinový stroj Betlémské hvězdy', 'The Clockwork Star of Bethlehem'],
    s: ['24 ozubených kol odpočítává hodiny do Štědrého večera. Každý dobrý skutek je posune o jeden zub.', '24 gears count the hours to Christmas Eve. Every good deed turns them one tooth forward.'],
    w: ['Přání v převodech', 'Wishes in the gears'], v: ['Natáhl(a) jsem hodiny tím, že jsem', 'I wound the clock by'],
    vs: [['byl(a) přesný(á) a spolehlivý(á)', 'pomohl(a) s domácí prací', 'počkal(a) na svou řadu', 'opravil(a) něco rozbitého'], ['being on time and reliable', 'helping with chores', 'waiting for my turn', 'fixing something broken']],
    deco: (g1, g2) => clockface(105, 52, 30, g1, g2) + gear(62, 34, 16, 14, g2, .6, 8) + gear(150, 36, 13, 12, g2, .6, 3) + gear(44, 70, 9, 9, g1, .5) + gear(168, 70, 10, 10, g1, .5) + chain(105, 84, 105, 96, 0, 2.6, g1) + `<path d="M105,96 l3,4 -3,4 -3,-4z" fill="${g1}"/>` + `<g opacity=".16">${gear(30, 250, 26, 18, g1, .6)}${gear(180, 200, 34, 22, g2, .6)}</g>` },
  { id: 'neonovy-choral', dark: true, bg: '#07020c', bg2: '#170824', ink: '#fdf1ff', m1: 'magenta', m2: 'cyan', shape: 'ogee', mk: 'bulb', head: "'Jacquard 24'", sub: "'Monoton'", ts: 50, top: 84, neon: true,
    t: ['Neonový chorál', 'The Neon Choir'],
    s: ['Andělé si letos vyměnili trubky za syntezátory. Zpívají tvoje přání tak nahlas, že je slyšet až na severní pól.', 'This year the angels swapped trumpets for synthesizers. They sing your wishes loud enough to reach the North Pole.'],
    w: ['Playlist mých přání', 'My wish playlist'], v: ['Remix dobra — letos jsem', 'Kindness remix — this year I'],
    vs: [['zazpíval(a) někomu pro radost', 'tančil(a) i když se to nehodilo', 'zesílil(a) tichého kamaráda', 'ztlumil(a) zlost'], ['sang to make someone happy', 'danced when it was silly', 'turned up a quiet friend', 'turned down my anger']],
    deco: (g1, g2) => bulbs(10, 18, 200, 18, 16, ['#ff4fc3', '#22d3ee', '#ffe066', '#a78bfa']) + rose(105, 52, 22, g2, g1, .6) + `<g filter="url(#glow)">${petals(12, 24, 12, 3, g1, .7)}</g>`.replace('<g filter', '<g transform="translate(105,52)" filter') +
      bulbs(10, 280, 200, 280, -14, ['#22d3ee', '#ff4fc3', '#a78bfa']) + `<g opacity=".25">${mandala(105, 190, 80, 12, g1, g2, .45)}</g>` },
  { id: 'protokol-ledovy-trun', dark: false, bg: '#eef3fb', bg2: '#d9e5f7', ink: '#0f1d3d', m1: 'cobalt', m2: 'chrome', shape: 'hud', mk: 'crystal', head: "'Grenze Gotisch'", sub: "'Syncopate'", ts: 42, top: 96,
    t: ['Protokol: Ledový trůn', 'Protocol: The Ice Throne'],
    s: ['Sněhová královna předává vládu nad zimou tobě. Podmínka: jeden dobrý skutek denně a hodně kakaa.', 'The Snow Queen hands winter over to you. Terms: one good deed a day and plenty of cocoa.'],
    w: ['Královské dekrety (přání)', 'Royal decrees (wishes)'], v: ['Přísaha vládce zimy', 'Oath of the winter ruler'],
    vs: [['budu vládnout laskavě', 'rozpustím každou zlost', 'pozvu všechny na kakao', 'ochráním sněhuláky'], ['rule with kindness', 'melt every grudge', 'invite everyone for cocoa', 'protect all snowmen']],
    deco: (g1, g2) => spires(84, g1, g2, 11) + `<path d="M84,84 V58 Q105,40 126,58 V84" fill="none" stroke="${g1}" stroke-width="1"/>` + crystals(105, 40, 1.2, g1) + crystals(70, 84, .8, g2) + crystals(140, 84, .8, g2) + hud(105, 60, 30, g2, g1) },
];

// ── skládací přání: A4 na šířku, přeložené na A5 ──
// strana 1 (venku): zadní obálka | přední obálka   strana 2 (uvnitř): levá | pravá
// panely se kreslí v souřadnicích A4 na výšku (210×297) a zmenší se na A5 (×0.7071)
const T2 = {
  cz: { name: 'Jméno', age: 'Věk', dear: 'Milý Ježíšku,', sign: 'Podpis', date: 'Datum', draw: 'Nakresli své největší přání', head: 'Přání Ježíškovi', ed: 'GOTHIC DELUXE', pen: 'Psáno bílou tužkou na černém papíře', made: 'Vyrobeno s kouzlem · Wishpost 2026', open: 'Otevři mě' },
  en: { name: 'Name', age: 'Age', dear: 'Dear Santa,', sign: 'Signature', date: 'Date', draw: 'Draw your greatest wish', head: 'Letter to Santa', ed: 'GOTHIC DELUXE', pen: 'Written in white pen on black paper', made: 'Made with magic · Wishpost 2026', open: 'Open me' },
};
const shell = (d, cls, inner) => `<div class="pg ${cls}" style="--m1:${cssMetal(d.m1)};--m2:${cssMetal(d.m2)};--c1:${METALS[d.m1][1]};--c2:${METALS[d.m2][1]};--cd:${METALS[d.m1][4]};--head:${d.head};--sub:${d.sub};--ts:${d.ts}px">${inner}</div>`;
const svgOpen = (d) => `<svg class="deco" viewBox="0 0 210 297" preserveAspectRatio="none"><defs>${defs([d.m1, d.m2, 'chrome', 'holo'])}</defs>`;
function dust(seed, n, g, box = [8, 8, 202, 289]) { const R = rng(seed); let o = ''; for (let i = 0; i < n; i++) { const x = box[0] + R() * (box[2] - box[0]), y = box[1] + R() * (box[3] - box[1]), r = .25 + R() * .7; o += R() < .25 ? `<path d="M${f(x)},${f(y - r * 3)} L${f(x + r * .6)},${f(y)} L${f(x)},${f(y + r * 3)} L${f(x - r * .6)},${f(y)}Z M${f(x - r * 3)},${f(y)} L${f(x)},${f(y + r * .6)} L${f(x + r * 3)},${f(y)} L${f(x)},${f(y - r * .6)}Z" fill="${g}"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${g}"/>`; } return o; }

function front(d, i, lang) {
  const g1 = `url(#m-${d.m1})`, g2 = `url(#m-${d.m2})`, no = String(i + 1).padStart(2, '0'), L = lang === 'cz' ? 0 : 1;
  const my = 200;
  const deco = `${svgOpen(d)}<g filter="url(#shine)">
    <path d="${frame(d.shape, 4.5)}" fill="none" stroke="${g1}" stroke-width="2.8"/>
    <path d="${frame(d.shape, 8)}" fill="none" stroke="${g2}" stroke-width=".7"/>
    <path d="${frame(d.shape, 9.6)}" fill="none" stroke="${g1}" stroke-width=".3" stroke-dasharray="1.2 1.2"/>
    <path d="${frame(d.shape, 11.4)}" fill="none" stroke="${g2}" stroke-width=".25"/>
    ${d.deco(g1, g2)}
    ${hud(105, my, 52, g2, g1)}${mandala(105, my, 44, i * 13 + 7, g1, g2, .45)}${rose(105, my, 24, g2, g1, .5)}
    ${chain(16, 250, 60, my + 12, -4, 3, g1, .55, !!d.candy)}${chain(194, 250, 150, my + 12, -4, 3, g1, .55, !!d.candy)}
    ${[[22, 150], [188, 150]].map(([x, y], k) => mandala(x, y, 9, i * 5 + k, g2, g1, .3)).join('')}
    ${dust(i * 31 + 3, 70, g1)}</g>
    <circle cx="105" cy="${my}" r="15" fill="#000"/><circle cx="105" cy="${my}" r="15" fill="none" stroke="${g1}" stroke-width="1.2"/>
    <text x="105" y="${my + 5.2}" text-anchor="middle" font-family="Tektur" font-weight="700" font-size="15" fill="${g1}">${no}</text>
    <text x="105" y="${my - 7.5}" text-anchor="middle" font-family="Michroma" font-size="2.6" letter-spacing=".6" fill="${g2}">Nº</text></svg>`;
  return shell(d, 'front', `${deco}<div class="ftitle" style="top:${d.top}mm"><h1>${T2[lang].head}</h1></div><div class="fname"><p class="nm">${d.t[L]}</p><p class="ed">${T2[lang].ed} · ${no}/10</p></div><p class="micro">${(T2[lang].ed + ' · ' + d.t[1].toUpperCase() + ' · DESIGN ' + no + '/10 · WISHPOST 2026 · ').repeat(5)}</p>`);
}
function back(d, i, lang) {
  const g1 = `url(#m-${d.m1})`, g2 = `url(#m-${d.m2})`, no = String(i + 1).padStart(2, '0'), L = lang === 'cz' ? 0 : 1;
  const deco = `${svgOpen(d)}<g filter="url(#shine)"><path d="${frame('octa', 6)}" fill="none" stroke="${g1}" stroke-width="1.2"/><path d="${frame('octa', 9)}" fill="none" stroke="${g2}" stroke-width=".3"/>
    ${mandala(105, 118, 40, i * 7 + 2, g1, g2, .4)}${rose(105, 118, 22, g2, g1, .45)}${chain(60, 60, 105, 78, 8, 2.6, g1, .5, !!d.candy)}${chain(150, 60, 105, 78, 8, 2.6, g1, .5, !!d.candy)}${dust(i * 11 + 5, 40, g2)}</g></svg>`;
  return shell(d, 'back', `${deco}<div class="bk"><p class="logo">Wishpost</p><p class="ed">${T2[lang].ed} · DESIGN ${no}/10</p><p class="bt">${d.t[L]}</p><p class="desc">${d.s[L]}</p><p class="pen">${T2[lang].pen}</p><p class="made">${T2[lang].made}</p></div>`);
}
function topOrn(d, g1, g2, k) {
  return `${mandala(105, 21, 11, k, g1, g2, .35)}${chain(14, 13, 93, 21, 7, 2.4, g1, .45, !!d.candy)}${chain(196, 13, 117, 21, 7, 2.4, g1, .45, !!d.candy)}`;
}
function inside(d, i, lang, side) {
  const g1 = `url(#m-${d.m1})`, g2 = `url(#m-${d.m2})`, C = T2[lang], L = lang === 'cz' ? 0 : 1, no = String(i + 1).padStart(2, '0');
  const deco = `${svgOpen(d)}<g filter="url(#shine)"><path d="${frame('octa', 5)}" fill="none" stroke="${g1}" stroke-width="1.6"/><path d="${frame('octa', 8)}" fill="none" stroke="${g2}" stroke-width=".35"/>${topOrn(d, g1, g2, i * 3 + (side === 'L' ? 1 : 2))}
    ${[[12, 285], [198, 285]].map(([x, y], k) => mandala(x, y, 5.5, i + k, g2, g1, .25)).join('')}${dust(i * 17 + (side === 'L' ? 1 : 9), 16, g2, [12, 40, 198, 60])}</g></svg>`;
  const mk = (n) => marker(d.mk, `url(#mk-${d.m1})`, n).replace('<svg class="mk" viewBox="0 0 16 16">', `<svg class="mk" viewBox="0 0 16 16"><defs><linearGradient id="mk-${d.m1}" x1="0" y1="0" x2="1" y2="1">${METALS[d.m1].map((c, k) => `<stop offset="${(k / 5).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient><filter id="glow"><feGaussianBlur stdDeviation=".6"/></filter></defs>`);
  let body;
  if (side === 'L') body = `<div class="fl"><div><label>${C.name}</label><span class="ln"></span></div><div class="s"><label>${C.age}</label><span class="ln"></span></div></div>
      <h3>${C.dear}</h3><div class="ruled"></div>
      <h3>${d.v[L]}</h3><div class="vows">${d.vs[L].map((x) => `<div class="vw"><span class="bx"></span>${x}</div>`).join('')}</div>`;
  else body = `<h3>${d.w[L]}</h3><div class="wl">${[1, 2, 3, 4, 5].map((n) => `<div class="w">${mk(n)}<span class="ln"></span></div>`).join('')}</div>
      <h3>${C.draw}</h3><div class="drawbox"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><defs>${defs([d.m1])}</defs><path d="M2,98 V30 C2,12 30,4 50,2 C70,4 98,12 98,30 V98Z" fill="none" stroke="url(#m-${d.m1})" stroke-width="1.4" vector-effect="non-scaling-stroke"/><path d="M5,95 V31 C5,15 31,8 50,6 C69,8 95,15 95,31 V95Z" fill="none" stroke="#ffffff55" stroke-width=".6" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/></svg></div>
      <div class="ft"><div class="sg"><span class="ln"></span><label>${C.sign}</label></div><div class="sg s"><span class="ln"></span><label>${C.date}</label></div></div>
      <div class="seal"><svg viewBox="-50 -50 100 100"><defs>${defs([d.m1])}</defs><circle r="48" fill="url(#m-${d.m1})"/><circle r="40" fill="none" stroke="${METALS[d.m1][0]}" stroke-width="1.2" stroke-dasharray="3 2"/>${petals(12, 22, 10, 3, METALS[d.m1][0], .9)}<text y="-6" text-anchor="middle" font-size="9" font-family="Tektur" font-weight="700" fill="${METALS[d.m1][0]}" letter-spacing="1">GOTHIC</text><text y="14" text-anchor="middle" font-size="20" font-family="Tektur" font-weight="700" fill="${METALS[d.m1][0]}">${no}/10</text></svg></div>`;
  return shell(d, 'in in' + side, `${deco}<div class="content">${body}</div>`);
}

const CSS = `@page{size:A4 landscape;margin:0}*{box-sizing:border-box;margin:0;padding:0}body{-webkit-print-color-adjust:exact;print-color-adjust:exact;background:#333}
.sheet{width:297mm;height:210mm;display:flex;break-after:page;background:#000;position:relative}
.sheet::after{content:'';position:absolute;left:148.5mm;top:0;bottom:0;border-left:.2mm dashed #ffffff22}
.slot{width:148.5mm;height:210mm;overflow:hidden;position:relative}
.slot>.pg{transform:scale(.70711);transform-origin:0 0}
.pg{width:210mm;height:297mm;position:relative;overflow:hidden;background:#000;color:#f6f4ff;font-family:'Chakra Petch',sans-serif}
.deco{position:absolute;inset:0;width:100%;height:100%}
h1{font-family:var(--head),serif;font-size:calc(var(--ts) * 1.18);line-height:.98;text-align:center;background:var(--m1);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 4px color-mix(in srgb,var(--c1) 70%,transparent)) drop-shadow(0 0 12px color-mix(in srgb,var(--c2) 45%,transparent))}
.ftitle{position:absolute;left:14mm;right:14mm;display:flex;flex-direction:column;align-items:center;padding:4mm 0;background:radial-gradient(closest-side,#000 55%,#0000)}
.ftitle h1{font-size:calc(var(--ts) * 1.55)}
h1,.nm,.bk .bt,.bk .logo{padding:.28em .1em .12em}
.fname{position:absolute;left:18mm;right:18mm;top:256mm;display:flex;flex-direction:column;align-items:center;gap:2.4mm;text-align:center;background:radial-gradient(closest-side,#000 60%,#0000)}
.nm{font-family:var(--head),serif;font-size:27px;line-height:1;background:var(--m2);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 4px color-mix(in srgb,var(--c2) 70%,transparent))}
.bk .desc{font-size:12px;line-height:1.5;color:#eeeaff;max-width:130mm}
.sub{font-family:var(--sub),sans-serif;text-align:center;font-size:11px;letter-spacing:.06em;line-height:1.5;max-width:150mm;color:#eeeaff}
.ed{font-family:'Michroma';font-size:8px;letter-spacing:.3em;color:var(--c1);text-shadow:0 0 6px var(--c2)}
.micro{position:absolute;left:16mm;right:16mm;bottom:6.5mm;font-family:'Tektur';font-size:4.6px;letter-spacing:.12em;white-space:nowrap;overflow:hidden;color:var(--c1);opacity:.8}
.bk{position:absolute;left:20mm;right:20mm;top:166mm;text-align:center;display:flex;flex-direction:column;align-items:center;gap:3mm}
.bk .logo{font-family:'Jacquard 24';font-size:46px;background:var(--m1);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 6px color-mix(in srgb,var(--c1) 60%,transparent))}
.bk .bt{font-family:var(--head);font-size:24px;background:var(--m2);-webkit-background-clip:text;background-clip:text;color:transparent}
.bk .pen,.bk .made{font-size:11px;color:#d9d5ea;letter-spacing:.04em}.bk .made{font-family:'Michroma';font-size:7px;letter-spacing:.25em;color:var(--c1);margin-top:6mm}
.content{position:absolute;inset:0;padding:40mm 20mm 20mm;display:flex;flex-direction:column;gap:3mm}
label{font-family:'Michroma';font-size:10px;letter-spacing:.16em;text-transform:uppercase;white-space:nowrap;color:var(--c1)}
.fl{display:flex;gap:8mm}.fl>div{flex:1;display:flex;align-items:flex-end;gap:3mm}.fl .s{flex:.35}
.ln{display:block;flex:1;min-height:11mm;border-bottom:.45mm solid #ffffff7a}
h3{font-family:var(--head),serif;font-size:30px;line-height:1.05;margin-top:2mm;color:var(--c1);text-shadow:0 0 2px #fff,0 0 8px var(--c2),0 0 16px color-mix(in srgb,var(--c2) 60%,transparent);align-self:flex-start}
.ruled{flex:1;min-height:40mm;background:repeating-linear-gradient(transparent 0 calc(11mm - .45mm),#ffffff7a calc(11mm - .45mm) 11mm)}
.vows{display:grid;grid-template-columns:1fr 1fr;gap:3mm 6mm;font-size:15px;font-weight:600;color:#f3f0ff}
.vw{display:flex;gap:3mm;align-items:center}.bx{width:5.4mm;height:5.4mm;flex:none;transform:rotate(45deg) scale(.8);border:.6mm solid var(--c1);box-shadow:0 0 6px var(--c2)}
.wl{display:flex;flex-direction:column}.w{display:flex;align-items:flex-end;gap:3mm}.mk{width:9mm;height:9mm;flex:none;margin-bottom:.8mm;filter:drop-shadow(0 0 3px var(--c2))}
.drawbox{flex:1;position:relative;min-height:50mm;margin:1mm 4mm 0}.drawbox svg{position:absolute;inset:0;width:100%;height:100%}
.ft{display:flex;gap:6mm;padding-right:38mm}.sg{flex:1;display:flex;flex-direction:column;gap:1mm}.sg.s{flex:.55}
.seal{position:absolute;right:16mm;bottom:15mm;width:34mm;height:34mm;filter:drop-shadow(0 0 4mm color-mix(in srgb,var(--c2) 55%,transparent));transform:rotate(-10deg)}.seal svg{width:100%;height:100%}`;

const FONTS = 'family=Jacquard+24&family=Jacquarda+Bastarda+9&family=Pirata+One&family=Grenze+Gotisch:wght@700;800&family=New+Rocker&family=Cinzel+Decorative:wght@700;900&family=Michroma&family=Syncopate:wght@400;700&family=Megrim&family=Chakra+Petch:wght@500;600;700&family=Tektur:wght@500;700&family=Unbounded:wght@500;700&family=Monoton';

module.exports = { D, front, back, inside, CSS, FONTS };
if (require.main === module) (async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1123, height: 794 }, deviceScaleFactor: 2 });
  const meta = [];
  for (const [i, d] of D.entries()) {
    meta.push({ no: i + 1, id: d.id, m1: d.m1, m2: d.m2, c1: METALS[d.m1][1], c2: METALS[d.m2][1], t: { cz: d.t[0], en: d.t[1] }, s: { cz: d.s[0], en: d.s[1] } });
    if (ONLY && d.id !== ONLY && String(i + 1) !== ONLY) continue;
    for (const lang of ['cz', 'en']) {
      const html = `<div class="sheet"><div class="slot" id="s-back">${back(d, i, lang)}</div><div class="slot" id="s-front">${front(d, i, lang)}</div></div>
        <div class="sheet"><div class="slot" id="s-inL">${inside(d, i, lang, 'L')}</div><div class="slot" id="s-inR">${inside(d, i, lang, 'R')}</div></div>`;
      await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${FONTS}&display=block"><style>${CSS}</style></head><body>${html}</body></html>`, { waitUntil: 'networkidle' });
      await pg.evaluate(() => document.fonts.ready);
      const no = String(i + 1).padStart(2, '0');
      const over = await pg.evaluate(() => [...document.querySelectorAll('.content')].map((c) => c.scrollHeight - c.clientHeight));
      if (over.some((o) => o > 2)) console.log('PŘETÉKÁ', d.id, lang, over);
      await pg.pdf({ path: path.join(OUT, `Gothic-Deluxe-${no}-${d.id}-${lang}.pdf`), width: '297mm', height: '210mm', printBackground: true });
      for (const k of ['front', 'back', 'inL', 'inR']) await (await pg.$('#s-' + k)).screenshot({ path: path.join(PREV, `gothic-${no}-${k}-${lang}.png`) });
      const sh = await pg.$$('.sheet');
      await sh[0].screenshot({ path: path.join(PREV, `gothic-${no}-venku-${lang}.png`) });
      await sh[1].screenshot({ path: path.join(PREV, `gothic-${no}-uvnitr-${lang}.png`) });
    }
  }
  fs.writeFileSync(path.join(OUT, 'gothic.json'), JSON.stringify(meta, null, 1));
  await b.close();
  console.log('hotovo');
})();
