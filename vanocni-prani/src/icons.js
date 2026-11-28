// Jednoduché SVG ikony (barva přes currentColor)
const s = (body, vb = '0 0 64 64') =>
  `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

const starPath = 'M32 5l8.2 17.4 19 2.3-14 13.1 3.7 18.8L32 47.3 15.1 56.6l3.7-18.8-14-13.1 19-2.3z';

module.exports = {
  star: s(`<path d="${starPath}"/>`),
  starFill: s(`<path d="${starPath}" fill="currentColor"/>`),
  snowflake: s(`<path d="M32 4v56M8 18l48 28M8 46l48-28"/><path d="M26 8l6 6 6-6M26 56l6-6 6 6M9 26l8-2-2-8M55 38l-8 2 2 8M9 38l8 2-2 8M55 26l-8-2 2-8"/>`),
  tree: s(`<path d="M32 4l12 16h-6l12 15h-7l13 16H8l13-16h-7l12-15h-6z"/><path d="M28 51v9h8v-9"/>`),
  gift: s(`<rect x="8" y="24" width="48" height="34" rx="3"/><rect x="5" y="16" width="54" height="10" rx="2"/><path d="M32 16v42M32 16c-4-10-16-12-16-4 0 4 8 4 16 4zM32 16c4-10 16-12 16-4 0 4-8 4-16 4z"/>`),
  heart: s(`<path d="M32 56S6 40 6 22c0-8 6-14 13-14 6 0 10 4 13 9 3-5 7-9 13-9 7 0 13 6 13 14 0 18-26 34-26 34z"/>`),
  moon: s(`<path d="M44 8a26 26 0 1 0 12 36A22 22 0 0 1 44 8z"/>`),
  rocket: s(`<path d="M32 4c10 8 14 20 12 34H20C18 24 22 12 32 4z"/><circle cx="32" cy="22" r="5"/><path d="M20 30l-9 10v8l9-5M44 30l9 10v8l-9-5M26 44l-2 12 8-6 8 6-2-12"/>`),
  planet: s(`<circle cx="32" cy="32" r="16"/><ellipse cx="32" cy="32" rx="29" ry="9" transform="rotate(-20 32 32)"/>`),
  crown: s(`<path d="M8 48l-2-30 14 12 12-20 12 20 14-12-2 30z"/><path d="M8 56h48"/><circle cx="32" cy="38" r="3"/>`),
  flask: s(`<path d="M24 6h16M27 6v16L10 52c-2 5 1 8 6 8h32c5 0 8-3 6-8L37 22V6"/><path d="M16 42h32"/><circle cx="28" cy="50" r="2"/><circle cx="38" cy="47" r="3"/>`),
  train: s(`<rect x="12" y="8" width="40" height="38" rx="6"/><rect x="18" y="14" width="28" height="12" rx="2"/><circle cx="22" cy="36" r="3"/><circle cx="42" cy="36" r="3"/><path d="M18 46l-6 12M46 46l6 12M16 54h32"/>`),
  wave: s(`<path d="M4 26c7-7 14-7 21 0s14 7 21 0 11-6 14-4M4 40c7-7 14-7 21 0s14 7 21 0 11-6 14-4"/>`),
  shell: s(`<path d="M32 56L8 28C12 12 52 12 56 28z"/><path d="M32 56L20 18M32 56V14M32 56l12-38"/>`),
  bottle: s(`<path d="M26 4h12v10l6 8v34a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4V22l6-8z"/><path d="M24 34h16M24 42h12"/>`),
  gingerbread: s(`<circle cx="32" cy="14" r="9"/><path d="M24 22l-14 8 4 6 10-4v8l-8 16 7 4 9-14 9 14 7-4-8-16v-8l10 4 4-6-14-8z"/><circle cx="29" cy="13" r="1" fill="currentColor"/><circle cx="35" cy="13" r="1" fill="currentColor"/><circle cx="32" cy="30" r="1.5" fill="currentColor"/><circle cx="32" cy="37" r="1.5" fill="currentColor"/>`),
  magnifier: s(`<circle cx="26" cy="26" r="17"/><path d="M38 38l20 20"/><path d="M18 22a9 9 0 0 1 8-6"/>`),
  bolt: s(`<path d="M36 4L12 36h16l-4 24 26-34H34z"/>`),
  play: s(`<rect x="6" y="12" width="52" height="40" rx="10"/><path d="M27 23v18l15-9z" fill="currentColor"/>`),
  bell: s(`<path d="M32 6a4 4 0 0 1 4 4c10 2 14 10 14 20v12l6 6H8l6-6V30c0-10 4-18 14-20a4 4 0 0 1 4-4z"/><path d="M26 52a6 6 0 0 0 12 0"/>`),
  envelope: s(`<rect x="6" y="14" width="52" height="38" rx="3"/><path d="M6 16l26 20 26-20"/>`),
  dino: s(`<path d="M46 10c6 0 10 4 10 9s-4 7-9 7h-3v10c0 9-6 16-16 16H18l-4 8M26 52l-2 8M44 22c-10 0-12 8-20 10S6 34 4 40c6 0 12-1 16-2"/><circle cx="49" cy="16" r="1.5" fill="currentColor"/><path d="M36 14l-3-5M30 18l-4-4M24 24l-5-3"/>`),
  unicorn: s(`<path d="M40 4l-6 18"/><path d="M34 22c8 0 14 6 16 14l4 12-8 2-6-8c-2 6-6 10-12 12l-2 8H14l2-12C10 42 10 28 18 22c4-3 10-2 16 0z"/><circle cx="38" cy="30" r="1.5" fill="currentColor"/><path d="M22 22c-4-4-10-4-12 0M20 28c-5-2-10 0-11 4"/>`),
  angel: s(`<circle cx="32" cy="16" r="7"/><ellipse cx="32" cy="6" rx="8" ry="2.5"/><path d="M24 26h16l8 30H16z"/><path d="M24 30C14 22 6 26 6 36c6 0 12-2 18-4M40 30c10-8 18-4 18 6-6 0-12-2-18-4"/>`),
  ornament: s(`<circle cx="32" cy="38" r="20"/><rect x="27" y="10" width="10" height="8" rx="2"/><path d="M32 4v6M14 32c10 6 26 6 36 0M14 44c10-6 26-6 36 0"/>`),
  // Ikony hraček pro nejmenší
  teddy: s(`<circle cx="32" cy="22" r="12"/><circle cx="20" cy="12" r="5"/><circle cx="44" cy="12" r="5"/><ellipse cx="32" cy="46" rx="14" ry="13"/><circle cx="28" cy="20" r="1.5" fill="currentColor"/><circle cx="36" cy="20" r="1.5" fill="currentColor"/><path d="M29 26q3 3 6 0"/>`),
  car: s(`<path d="M6 40V32l8-2 8-10h18l10 10 8 2v8z"/><circle cx="18" cy="42" r="6"/><circle cx="46" cy="42" r="6"/><path d="M24 22v8M24 30h22"/>`),
  ball: s(`<circle cx="32" cy="32" r="24"/><path d="M32 8c-10 10-10 38 0 48M32 8c10 10 10 38 0 48M8 32h48"/>`),
  book: s(`<path d="M32 14C24 8 12 8 6 10v40c6-2 18-2 26 4 8-6 20-6 26-4V10c-6-2-18-2-26 4zM32 14v40"/>`),
  blocks: s(`<rect x="8" y="32" width="22" height="22"/><rect x="34" y="32" width="22" height="22"/><rect x="21" y="10" width="22" height="22"/><path d="M15 38l4 10 4-10M40 38h6a3 3 0 0 1 0 6h-6v6h8"/>`),
  doll: s(`<circle cx="32" cy="16" r="10"/><path d="M22 14c0-8 20-8 20 0M24 26l-12 30h40L40 26z"/><circle cx="28" cy="16" r="1.5" fill="currentColor"/><circle cx="36" cy="16" r="1.5" fill="currentColor"/>`),
  drum: s(`<ellipse cx="32" cy="22" rx="22" ry="8"/><path d="M10 22v22c0 4 10 8 22 8s22-4 22-8V22M10 28l22 24 22-24"/><path d="M20 4l10 14M44 4L34 18"/>`),
  puzzle: s(`<path d="M10 10h16a6 6 0 1 1 12 0h16v16a6 6 0 1 1 0 12v16H38a6 6 0 1 0-12 0H10V38a6 6 0 1 0 0-12z"/>`),
};
