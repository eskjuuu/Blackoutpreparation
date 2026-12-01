// Propracované vánoční motivy (SVG, souřadnice v mm na stránce A4 210×297)
const ICONS = require('./icons');
const f = (n) => (+n).toFixed(2);
function rng(seed) { let s = (seed * 9301 + 49297) % 233280 || 7; return () => (s = s * 16807 % 2147483647) / 2147483647; }

const METAL = {
  gold: ['#7a5410', '#e8c25a', '#a8791f', '#fff0b0', '#8a6414', '#d9a83a'],
  silver: ['#2f3744', '#c4ccd6', '#5e6876', '#eef1f5', '#283040', '#9aa4b2'],
  rose: ['#8a4440', '#f0b8a8', '#b8706a', '#ffe2d8', '#97524b', '#dc9686'],
  copper: ['#7a3a16', '#efa06a', '#a85a2a', '#ffd0ad', '#86421a', '#d98250'],
};
const METAL_BRIGHT = {
  gold: ['#9a7218', '#ffe08a', '#d6a531', '#fffbe0', '#a8801e', '#ffd75e'],
  silver: ['#8a93a3', '#ffffff', '#c3cad4', '#ffffff', '#6f7886', '#f2f5f9'],
  rose: ['#b0605a', '#ffd6ca', '#e3958a', '#fff3ef', '#bd6c63', '#ffc2b3'],
  copper: ['#93471e', '#ffb67f', '#d26b33', '#ffe6d1', '#a3521f', '#ff9a5c'],
};
let DARK = false;
const THEME_METAL = {
  official: 'gold', pixel: 'silver', space: 'silver', secret: 'copper', potion: 'rose', unicorn: 'rose', dino: 'gold', ticket: 'gold',
  globe: 'silver', blueprint: 'silver', comic: 'gold', creator: 'silver', kindness: 'rose', night: 'gold', ginger: 'copper', detective: 'copper',
  ocean: 'silver', royal: 'gold', vintage: 'gold', toddler: 'gold', pirate: 'copper', passport: 'gold', news: 'silver', phone: 'silver', minimal: 'rose',
};
const cssMetal = (k) => `linear-gradient(115deg,${(DARK ? METAL_BRIGHT : METAL)[k].map((c, i) => `${c} ${Math.round(i / 5 * 100)}%`).join(',')})`;

function mix(a, b, t) {
  const x6 = (h) => h.length === 4 ? '#' + [...h.slice(1)].map((c) => c + c).join('') : h; a = x6(a); b = x6(b);
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

function defs(metal, colors) {
  const m = (DARK ? METAL_BRIGHT : METAL)[metal];
  let d = `<linearGradient id="mt" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="40" y2="26" spreadMethod="reflect">${m.map((c, i) => `<stop offset="${(i / 5).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>
  <linearGradient id="mtv" x1="0" y1="0" x2="1" y2="1">${m.map((c, i) => `<stop offset="${(i / 5).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>
  <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f8a52"/><stop offset=".55" stop-color="#14532d"/><stop offset="1" stop-color="#0b3a1f"/></linearGradient>
  <radialGradient id="berry" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ff8a8a"/><stop offset=".35" stop-color="#e3122d"/><stop offset="1" stop-color="#7a0614"/></radialGradient>
  <radialGradient id="glowS" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff7cc" stop-opacity=".9"/><stop offset="1" stop-color="#fff7cc" stop-opacity="0"/></radialGradient>
  <filter id="lglow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="1.1" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <radialGradient id="bkG"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
  <radialGradient id="bkB"><stop offset="0" stop-color="#8fd0ff" stop-opacity=".45"/><stop offset="1" stop-color="#8fd0ff" stop-opacity="0"/></radialGradient>
  <radialGradient id="bkR"><stop offset="0" stop-color="#ff8fa3" stop-opacity=".4"/><stop offset="1" stop-color="#ff8fa3" stop-opacity="0"/></radialGradient>
  <pattern id="cane" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="3" height="3" fill="#fff"/><rect width="1.4" height="3" fill="#d4142f"/></pattern>`;
  colors.forEach((c, i) => {
    d += `<radialGradient id="bb${i}" cx=".34" cy=".3" r=".78"><stop offset="0" stop-color="${mix(c, '#ffffff', .75)}"/><stop offset=".28" stop-color="${mix(c, '#ffffff', .2)}"/><stop offset=".7" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, '#000000', .55)}"/></radialGradient>`;
  });
  return `<defs>${d}</defs>`;
}

// větvička jehličí podél úsečky
function pine(x1, y1, x2, y2, seed, len = 4.2) {
  const R = rng(seed); const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  const cols = DARK ? ['#1f7a45', '#2e9a5a', '#47b873', '#7ad99a'] : ['#0e4a2a', '#1b6a3c', '#2c8a50', '#3fa565'];
  const paths = cols.map(() => '');
  let twig = `M${f(x1)},${f(y1)} L${f(x2)},${f(y2)}`;
  for (let s = 0; s < L; s += .55) {
    const px = x1 + ux * s, py = y1 + uy * s, k = 1 - s / L * .45;
    for (const side of [-1, 1]) {
      const a = Math.atan2(uy, ux) + side * (0.55 + R() * .5);
      const l = len * k * (.75 + R() * .5);
      const c = Math.floor(R() * cols.length);
      paths[c] += `M${f(px)},${f(py)} l${f(Math.cos(a) * l)},${f(Math.sin(a) * l)}`;
    }
  }
  return `<path d="${twig}" stroke="#5b3a1e" stroke-width=".7" fill="none"/>` + paths.map((p, i) => `<path d="${p}" stroke="${cols[i]}" stroke-width=".42" stroke-linecap="round" fill="none"/>`).join('');
}
// girlanda: shluky jehličí podél prověšené křivky
function garland(x1, y1, x2, y2, sag, seed) {
  const R = rng(seed); const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + sag;
  const P = (t) => [(1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t * t * x2, (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t * t * y2];
  let g = '';
  for (let t = 0; t < 1; t += .045) {
    const [ax, ay] = P(t), [bx, by] = P(Math.min(1, t + .06));
    const a = Math.atan2(by - ay, bx - ax) + (R() - .5) * .5, l = 8 + R() * 4;
    g += pine(ax, ay + (R() - .5) * 2, ax + Math.cos(a) * l, ay + Math.sin(a) * l + (R() - .5) * 2, seed * 31 + Math.round(t * 100));
  }
  return { svg: g, at: P };
}
function bauble(cx, cy, r, gi, style, hang = 0) {
  const top = cy - r;
  let b = hang ? `<line x1="${f(cx)}" y1="${f(top - hang)}" x2="${f(cx)}" y2="${f(top - 1.6)}" stroke="url(#mtv)" stroke-width=".35"/>` : '';
  b += `<rect x="${f(cx - r * .32)}" y="${f(top - 1.9)}" width="${f(r * .64)}" height="2.3" rx=".5" fill="url(#mtv)" stroke="#00000033" stroke-width=".15"/>`;
  b += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="url(#bb${gi})"/>`;
  if (style === 0) b += `<path d="M${f(cx - r * .98)},${f(cy - r * .1)} Q${f(cx)},${f(cy + r * .18)} ${f(cx + r * .98)},${f(cy - r * .1)} M${f(cx - r * .9)},${f(cy + r * .3)} Q${f(cx)},${f(cy + r * .6)} ${f(cx + r * .9)},${f(cy + r * .3)}" stroke="url(#mtv)" stroke-width="${f(r * .14)}" fill="none"/>`;
  if (style === 1) for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; b += `<circle cx="${f(cx + Math.cos(a) * r * .55)}" cy="${f(cy + Math.sin(a) * r * .35 + r * .1)}" r="${f(r * .09)}" fill="#ffffffcc"/>`; }
  if (style === 2) { const s = r * .45; b += `<g stroke="#ffffffcc" stroke-width="${f(r * .06)}" stroke-linecap="round">${[0, 60, 120].map((a) => `<line x1="${f(cx)}" y1="${f(cy + .1 * r - s)}" x2="${f(cx)}" y2="${f(cy + .1 * r + s)}" transform="rotate(${a} ${f(cx)} ${f(cy + .1 * r)})"/>`).join('')}</g>`; }
  b += `<ellipse cx="${f(cx - r * .38)}" cy="${f(cy - r * .42)}" rx="${f(r * .26)}" ry="${f(r * .15)}" transform="rotate(-35 ${f(cx - r * .38)} ${f(cy - r * .42)})" fill="#ffffff" opacity=".75"/>`;
  return b;
}
function holly(cx, cy, s = 1, rot = 0) {
  const leaf = 'M0,0 C2,-1 3.5,-3.2 3.2,-5 L4.6,-5.6 L4.2,-7.2 L5.8,-8.2 L5,-9.6 L6.4,-10.8 C4,-11.4 1,-9.6 -.4,-7.6 L-1.9,-8.4 L-1.6,-6.6 L-3.2,-6.2 L-2.3,-4.7 L-3.6,-3.7 L-2.1,-2.9 C-1.6,-1.5 -1,-.6 0,0Z';
  let g = '';
  [-58, 0, 58].forEach((a, i) => { g += `<g transform="rotate(${a + (i - 1) * 6})"><path d="${leaf}" fill="url(#leaf)" stroke="#0b3a1f" stroke-width=".2"/><path d="M0,0 C1.5,-3 2.8,-6.5 6,-10.6" stroke="#6fcf8f" stroke-width=".25" fill="none" opacity=".8"/></g>`; });
  [[-1.4, .9], [1.3, 1.1], [0, 2.4]].forEach(([x, y]) => { g += `<circle cx="${x}" cy="${y}" r="1.55" fill="url(#berry)"/><circle cx="${x - .5}" cy="${y - .5}" r=".42" fill="#fff" opacity=".85"/>`; });
  return `<g transform="translate(${f(cx)},${f(cy)}) rotate(${rot}) scale(${s})">${g}</g>`;
}
function star(cx, cy, r) {
  let g = `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 1.9)}" fill="url(#glowS)"/>`;
  const pt = (k, rr) => [cx + Math.cos(-Math.PI / 2 + k * Math.PI / 5) * rr, cy + Math.sin(-Math.PI / 2 + k * Math.PI / 5) * rr];
  for (let k = 0; k < 10; k++) {
    const a = pt(k, k % 2 ? r * .42 : r), b = pt(k + 1, (k + 1) % 2 ? r * .42 : r);
    g += `<path d="M${f(cx)},${f(cy)} L${f(a[0])},${f(a[1])} L${f(b[0])},${f(b[1])}Z" fill="${k % 2 ? '#f6d77a' : '#b8861f'}" stroke="#7a5410" stroke-width=".12"/>`;
  }
  return g;
}
function bow(cx, cy, s, col) {
  const dark = mix(col, '#000000', .35), light = mix(col, '#ffffff', .35);
  return `<g transform="translate(${f(cx)},${f(cy)}) scale(${s})">
    <path d="M0,0 C-3,-5 -9,-5 -8,-1 C-7.5,2 -3,1.5 0,0Z" fill="${col}" stroke="${dark}" stroke-width=".25"/><path d="M0,0 C3,-5 9,-5 8,-1 C7.5,2 3,1.5 0,0Z" fill="${col}" stroke="${dark}" stroke-width=".25"/>
    <path d="M-6.5,-2.2 C-4.5,-3.5 -2.5,-2.5 -1,-.6" stroke="${light}" stroke-width=".45" fill="none"/><path d="M6.5,-2.2 C4.5,-3.5 2.5,-2.5 1,-.6" stroke="${light}" stroke-width=".45" fill="none"/>
    <path d="M-.6,.5 L-3.6,8 L-2,7.2 L-1.2,8.8 L.6,.8Z M.6,.5 L3.4,7.6 L1.9,7 L1,8.6 L-.4,.8Z" fill="${col}" stroke="${dark}" stroke-width=".25"/>
    <ellipse cx="0" cy="0" rx="1.6" ry="1.3" fill="${dark}"/></g>`;
}
function cane(x, y, s, rot) {
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${rot}) scale(${s})"><path d="M0,14 V2 A3,3 0 0 1 6,2 V3" fill="none" stroke="#9a0f22" stroke-width="2.6" stroke-linecap="round"/><path d="M0,14 V2 A3,3 0 0 1 6,2 V3" fill="none" stroke="url(#cane)" stroke-width="2" stroke-linecap="round"/></g>`;
}
function filigree(x, y, sx, sy) {
  return `<g transform="translate(${x},${y}) scale(${sx},${sy})" fill="none" stroke="url(#mt)" stroke-linecap="round">
    <path d="M0,0 C6,0 10,2 12,6 C13.5,9 11,11 9,10 C7,9 8,6.5 10,7" stroke-width=".55"/>
    <path d="M0,0 C0,6 2,10 6,12 C9,13.5 11,11 10,9 C9,7 6.5,8 7,10" stroke-width=".55"/>
    <path d="M2.5,2.5 C8,4 4,8 2.5,2.5Z" stroke-width=".4" fill="url(#mt)"/>
    <circle cx="14.5" cy="2.2" r=".7" fill="url(#mt)" stroke="none"/><circle cx="2.2" cy="14.5" r=".7" fill="url(#mt)" stroke="none"/></g>`;
}
function medallion(cx, cy, r, iconName, ink) {
  const ic = (ICONS[iconName] || ICONS.star).replace('<svg ', `<svg x="${f(cx - r * .58)}" y="${f(cy - r * .58)}" width="${f(r * 1.16)}" height="${f(r * 1.16)}" `).replace('stroke="currentColor"', `stroke="${ink}"`).replaceAll('fill="currentColor"', `fill="${ink}"`);
  return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r + 1.4)}" fill="url(#mtv)"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="#fffdf6"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r - .9)}" fill="none" stroke="url(#mt)" stroke-width=".35" stroke-dasharray=".8 .6"/>${ic}`;
}

// celá dekorace stránky
function flake(cx, cy, r, op = 1) {
  let arm = `<line x1="0" y1="0" x2="0" y2="${f(-r)}"/>`;
  [.38, .6, .8].forEach((t, i) => { const l = r * (.3 - i * .07); arm += `<path d="M${f(-l)},${f(-r * t - l)} L0,${f(-r * t)} L${f(l)},${f(-r * t - l)}"/>`; });
  return `<g transform="translate(${f(cx)},${f(cy)})" stroke="url(#mtv)" stroke-width="${f(r * .07)}" stroke-linecap="round" fill="none" opacity="${op}">${Array.from({ length: 6 }, (_, i) => `<g transform="rotate(${i * 60})">${arm}</g>`).join('')}<circle r="${f(r * .14)}" fill="url(#mtv)"/></g>`;
}
function lights(x1, y1, x2, y2, sag, n, seed) {
  const R = rng(seed); const cx = (x1 + x2) / 2 + (y1 === y2 ? 0 : sag), cy = (y1 + y2) / 2 + (y1 === y2 ? sag : 0);
  const P = (t) => [(1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t * t * x2, (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t * t * y2];
  const cols = ['#ff3b5c', '#ffd23f', '#3bd16f', '#3fb7ff', '#ff8a3d', '#c77dff'];
  let g = `<path d="M${f(x1)},${f(y1)} Q${f(cx)},${f(cy)} ${f(x2)},${f(y2)}" stroke="#1d3b2a" stroke-width=".5" fill="none"/>`;
  for (let i = 1; i < n; i++) {
    const [x, y] = P(i / n), c = cols[(i + Math.floor(seed)) % cols.length], rot = (R() - .5) * 50;
    g += `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot + (y1 === y2 ? 0 : (x1 < 105 ? -90 : 90)))})"><rect x="-.55" y="-.2" width="1.1" height="1.2" rx=".2" fill="#2e4a38"/><ellipse cx="0" cy="2.4" rx="1.15" ry="1.75" fill="${c}" filter="url(#lglow)"/><ellipse cx="-.3" cy="2" rx=".35" ry=".6" fill="#fff" opacity=".85"/></g>`;
  }
  return g;
}
function decorate(theme, a, b, icons, seed) {
  const metal = THEME_METAL[theme] || 'gold';
  const R = rng(seed + 3);
  const cols = [a, b, METAL[metal][1], '#c8102e', '#1f6b4a'];
  let s = defs(metal, cols) + (DARK ? '<!--BG-->' : '');
  // kovový rám
  s += `<rect x="5.2" y="5.2" width="199.6" height="286.6" rx="3" fill="none" stroke="url(#mt)" stroke-width="1.5"/><rect x="7.4" y="7.4" width="195.2" height="282.2" rx="2" fill="none" stroke="url(#mt)" stroke-width=".3"/>`;
  s += filigree(8.6, 8.6, 1, 1) + filigree(201.4, 8.6, -1, 1) + filigree(8.6, 288.4, .62, -.62) + filigree(201.4, 288.4, -.62, -.62);
  // girlanda nahoře
  const G = garland(14, 13, 196, 13, 7, seed);
  s += G.svg;
  // ozdoby na bocích
  const spots = [.06, .15, .24, .76, .85, .94];
  spots.forEach((t, k) => {
    const [x, y] = G.at(t); const r = 3.2 + R() * 1.8, hang = 1.5 + R() * 4.5;
    s += bauble(x, y + hang + r + 1.5, r, k % 3 === 2 ? 2 : (k % 2), Math.floor(R() * 3), hang);
  });
  // mašle a cesmína na koncích
  s += holly(16, 14, 1.15, -20) + holly(194, 14, 1.15, 20) + bow(30, 15, .75, cols[3]) + bow(180, 15, .75, cols[3]);
  // medailon s motivem přání uprostřed
  const [mx, my] = G.at(.5);
  s += star(mx - 15, my + 1, 3.2) + star(mx + 15, my + 1, 3.2) + medallion(mx, my + 2, 8.5, icons[0], mix(a, '#000000', .25));
  // dole: cesmína + cukrová hůlka v levém rohu, třpytky
  s += holly(10.5, 290, .55, 200);
  for (let k = 0; k < 14; k++) { const x = 10 + R() * 190, y = 30 + R() * 250; if (x > 18 && x < 192) continue; s += `<path d="M${f(x)},${f(y - 1.4)} L${f(x + .3)},${f(y)} L${f(x)},${f(y + 1.4)} L${f(x - .3)},${f(y)}Z M${f(x - 1.4)},${f(y)} L${f(x)},${f(y + .3)} L${f(x + 1.4)},${f(y)} L${f(x)},${f(y - .3)}Z" fill="url(#mtv)"/>`; }
  if (DARK) {
    // zimní noc: rozmazaná světla, sníh, řetězy světýlek
    let bk = '';
    for (let k = 0; k < 22; k++) { const x = R() * 210, y = 20 + R() * 277; if (x > 14 && x < 196 && y > 34 && y < 282) continue; bk += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(3 + R() * 8)}" fill="url(#${['bkG', 'bkB', 'bkR'][k % 3]})"/>`; }
    for (let k = 0; k < 120; k++) { const x = R() * 210, y = R() * 297; bk += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(.2 + R() * .55)}" fill="#fff" opacity="${f(.35 + R() * .6)}"/>`; }
    s = s.replace('<!--BG-->', bk);
    s += lights(10, 6.3, 200, 6.3, 3.5, 26, seed) + lights(2.6, 34, 2.6, 270, 2.2, 24, seed + 1) + lights(207.4, 34, 207.4, 270, -2.2, 24, seed + 2);
    // bohatší výzdoba na černé: vločky po stranách, třpyt, girlanda dole
    s += [[4.2, 70, 3.2], [205.8, 96, 3.4], [4.2, 150, 2.6], [205.8, 190, 3], [4.2, 230, 3.4], [205.8, 252, 2.6]].map(([x, y, r]) => flake(x, y, r)).join('');
    for (let k = 0; k < 40; k++) { const x = R() * 210, y = R() * 297; if (x > 9 && x < 201 && y > 30 && y < 284) continue; const r = .25 + R() * .55; s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#fff" opacity="${f(.4 + R() * .6)}"/>`; }
    const B = garland(30, 292.5, 180, 292.5, -2.5, seed + 9);
    s += B.svg + star(105, 291, 2.8) + holly(28, 292, .7, 160) + holly(182, 292, .7, 200);
    [.2, .4, .6, .8].forEach((t, k) => { const [x, y] = B.at(t); s += bauble(x, y - 2.5, 2.2, k % 3, k % 3, 0); });
  }
  return { svg: s, metal };
}

module.exports = { decorate, cssMetal, METAL, THEME_METAL, METAL_BRIGHT, setDark: (v) => { DARK = v; } };
