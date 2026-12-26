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
};
export function icon(name) {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
  for (const [k, v] of Object.entries({ d: PATHS[name], fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })) p.setAttribute(k, v);
  svg.append(p);
  return svg;
}
export const tile = name => h('span.ico.' + name, null, icon(name));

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
