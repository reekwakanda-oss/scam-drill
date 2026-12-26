// h('p.fine', {onclick}, 'text', child): everything goes in as text, never as markup.
export function h(spec, props, ...kids) {
  const [tag, ...cls] = spec.split('.');
  const el = document.createElement(tag);
  if (cls.length) el.className = cls.join(' ');
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(Infinity).filter(k => k != null && k !== false));
  return el;
}

const PATHS = {
  mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
  web: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  phone: 'M6 3h4l2 5-3 2c1 2 3 4 5 5l2-3 5 2v4c0 2-1 3-3 3C10 21 3 14 3 6c0-2 1-3 3-3z',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  min: 'M6 12h12', max: 'M6 6h12v12H6z', close: 'M6 6l12 12M18 6L6 18',
  look: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L21 21', tick: 'M4 12.5l5 5L20 6.5',
  mute: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM3 3l18 18',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', back: 'M14 6l-6 6 6 6', reply: 'M10 7l-6 5 6 5v-3.5c5 0 8 1 10 4 0-6-4-8.5-10-8.5z',
  flag: 'M6 21V4h11l-2 4 2 4H6', next: 'M9 6l6 6-6 6',
};
export function icon(name) {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
  for (const [k, v] of Object.entries({ d: PATHS[name], fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })) p.setAttribute(k, v);
  svg.append(p);
  return svg;
}
// Fixed drawings only: nothing from a player, an email or the model ever goes through here.
const art = markup => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${markup}</svg>`; return t.content.firstChild; };
const APP_ART = {
  mail: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h13A2.5 2.5 0 0 1 21 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5z" fill="#fff"/><path d="M3.6 6.4 10.7 12.3a2 2 0 0 0 2.6 0L20.4 6.4" fill="none" stroke="#1f6feb" stroke-width="1.7" stroke-linecap="round"/>',
  web: '<circle cx="12" cy="12" r="9" fill="#fff"/><path d="M16.8 7.2 13.7 13.7 7.2 16.8 10.3 10.3z" fill="#0b86ad"/><path d="M10.3 10.3 13.7 13.7 7.2 16.8z" fill="#7fd0e6"/>',
  phone: '<path d="M6.2 3.5h2.7c.6 0 1.1.4 1.3 1l1 3c.2.5 0 1.1-.4 1.5L9.3 10.3c1 2 2.5 3.5 4.5 4.5l1.3-1.5c.4-.4 1-.6 1.5-.4l3 1c.6.2 1 .7 1 1.3v2.7c0 1.5-1.2 2.6-2.7 2.5C9.9 19.9 4.1 14.1 3.6 6.2c-.1-1.5 1.1-2.7 2.6-2.7z" fill="#fff"/>',
};
export const tile = name => h('span.ico.' + name, null, APP_ART[name] ? art(APP_ART[name]) : icon(name));
// The game's mark: a fish hook.
export const logo = () => h('span.logo', { 'aria-hidden': 'true' }, art('<g fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="15.5" cy="4.6" r="1.9"/><path d="M15.5 6.5v8.6a4.7 4.7 0 0 1-9.4 0v-4.3l3.3 3.1"/></g>'));

// Company marks and initials. They follow the name an email claims, so a fake looks just like the real one.
const NORTH = ['#14284f', '<path d="M12 4l6.5 15.5L12 15.8l-6.5 3.7z" fill="#fff"/><path d="M12 4v11.8l-6.5 3.7z" fill="#8fb9ff"/>'];
const BRANDS = {
  Northlane: NORTH, 'Northlane IT': NORTH, 'Northlane HR': NORTH,
  Filedeck: ['#5b3fd6', '<path d="M4 8.5 12 4.5l8 4-8 4z" fill="#fff"/><path d="M4 12.3l8 4 8-4" fill="none" stroke="#fff" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/><path d="M4 16l8 4 8-4" fill="none" stroke="#b9a8ff" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/>'],
  'City Power': ['#0c7a5b', '<path d="M13.5 3 5.5 13.5H11L9.8 21l8.7-11.2h-5.7z" fill="#fff"/>'],
  'Marlow Hall': ['#8a2f4f', '<path d="M12 3.5 3.5 8.5h17z" fill="#fff"/><path d="M5.5 10.5v6.5M10 10.5v6.5M14 10.5v6.5M18.5 10.5v6.5" stroke="#fff" stroke-width="2.1"/><path d="M3.5 19.5h17" stroke="#ffc2d4" stroke-width="2.2" stroke-linecap="round"/>'],
  Billwell: ['#0b6fa4', '<path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2z" fill="#fff"/><path d="M9 8.5h6M9 12.5h6" stroke="#0b6fa4" stroke-width="1.8" stroke-linecap="round"/>'],
};
const HUES = ['#1f6feb', '#0b7f86', '#7a3fc4', '#b03a6b', '#2f7d3b', '#a35a10', '#44556f'];
export const colorOf = name => (Object.hasOwn(BRANDS, name) && BRANDS[name][0]) || HUES[[...String(name)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) % HUES.length];
export const isBrand = name => Object.hasOwn(BRANDS, name);
export function face(name, company) {
  const b = Object.hasOwn(BRANDS, name) && BRANDS[name], words = String(name).split(/\s+/).filter(Boolean);
  const el = h(b || company ? 'span.face.co' : 'span.face', { 'aria-hidden': 'true' }, b ? art(b[1]) : (words[0]?.[0] || '?') + (words.length > 1 && !company ? words.at(-1)[0] : ''));
  el.style.background = colorOf(name);
  return el;
}
// Score as a ring with one slice per email.
export function ring(marks) {
  const n = marks.length, r = 52, c = 2 * Math.PI * r, gap = 5, len = c / n - gap;
  const el = art(marks.map((ok, i) => `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${ok ? '#5ee0a0' : '#ff8b80'}" stroke-width="11" stroke-dasharray="${len} ${c - len}" stroke-dashoffset="${-(i * c / n + gap / 2)}" transform="rotate(-90 60 60)"/>`).join(''));
  el.setAttribute('viewBox', '0 0 120 120');
  return el;
}

// Two soft notes for mail, one low note for trouble. The first click on "Start" unlocks audio.
let audio;
export function unlockSound() { try { audio ||= new AudioContext(); audio.resume(); } catch { /* no audio here */ } }
export function ping(kind) {
  if (!audio) return;
  const notes = kind === 'alert' ? [[196, 0], [147, .16]] : kind === 'right' ? [[659, 0], [988, .09]] : kind === 'wrong' ? [[262, 0]] : [[784, 0], [1175, .11]];
  for (const [hz, at] of notes) {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at;
    o.type = 'sine'; o.frequency.value = hz;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + .45);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .5);
  }
}

// Text with each quote highlighted.
export function marked(text, quotes) {
  const out = [], low = text.toLowerCase(); let at = 0;
  for (const [i, n] of quotes.map(q => [low.indexOf(q.toLowerCase()), q.length]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0])) {
    if (i < at) continue;
    out.push(text.slice(at, i), h('mark', null, text.slice(i, i + n))); at = i + n;
  }
  return [...out, text.slice(at)];
}
