import { DAY1, PLAYER, PORTAL, TACTICS, METHODS } from './day1.js';
import { MAX_REPLIES, money, findLeaks, maskRealNumbers, judge, tally, settled, score, chatTurns, readReply, coachPrompt, readCoach, nextDayPrompt, readDay } from './engine.js';
import { h, icon, tile, logo, face, colorOf, isBrand, ring, ping, unlockSound, marked } from './ui.js';

const desk = document.getElementById('desk'), bar = document.getElementById('bar'), toasts = document.getElementById('toasts');
const APPS = { mail: 'Mail', web: 'Browser', phone: 'Phone' };
const GAP = 22, CLEAR = 4;   // seconds between emails, and after the inbox is clear

// ---- state: plain JSON, so an update to the page can restore it ----
const fresh = (day = 1, set = DAY1) => ({ v: 3, screen: 'lock', day, set, t: 0, nextAt: 2, came: 0, box: {}, sel: null, balance: PLAYER.budget, log: [], calls: {}, wins: [], url: null, signed: false, coach: null, muted: false });
let S = fresh();
let run = 0;                       // goes up when a day ends or restarts, so late answers are ignored
const pending = new Set();         // emails waiting for a live reply
let working = '', problemText = '', timer = null, hint = '';

const mails = () => S.set.mails.slice(0, S.came);
const mail = id => S.set.mails.find(m => m.id === id);
const box = id => (S.box[id] ||= { thread: [], draft: '' });
const undecided = () => mails().filter(m => !settled(box(m.id))).length;
const dayDone = () => S.came === S.set.mails.length && !undecided();

let sample = null;
const sampleReady = (window.claude?.use ? window.claude.use('sample').catch(() => null) : Promise.resolve(null)).then(f => (sample = f));
const NO_CLAUDE = 'This part runs on Claude, using your own account. Open the page on claude.ai while signed in to use it.';
const problem = e => ({
  not_granted: 'This needs your permission to use Claude. Reload the page to be asked again.',
  sampling_disabled: 'Claude is not available for this account.',
  rate_limited: 'Claude is busy or you have reached a usage limit. Wait a moment, then try again.',
  session_expired: 'You have been signed out of Claude. Sign in, then try again.',
  refused: 'Claude would not answer that one. Try wording it differently.',
}[e?.code] || 'The connection dropped. Try again.');

// ---- notifications ----
function toast(title, text, kind, onclick, from) {
  if (!S.muted) ping(kind);
  const el = h(kind === 'alert' ? 'button.toast.alert' : 'button.toast', { type: 'button', onclick() { el.remove(); onclick?.(); } },
    kind === 'alert' ? tile('bell') : from ? face(from.org, !!from.link) : logo(), h('b', null, title), h('span', null, text));
  toasts.append(el);
  while (toasts.children.length > (small() ? 1 : 3)) toasts.firstChild.remove();
  setTimeout(() => el.remove(), 7000);
}

// ---- the game clock ----
function tick() {
  if (S.screen !== 'desk') return;
  S.t++;
  if (S.came < S.set.mails.length && S.t >= S.nextAt) {
    const m = S.set.mails[S.came++];
    S.nextAt = S.t + GAP;
    box(m.id).at = clock();
    toast(m.from, m.subject, 'mail', () => openMail(m.id), m);
    draw('mail');
  }
  drawClock();
}
const clock = () => { const min = 540 + Math.floor(S.t / 3); return `${((Math.floor(min / 60) + 11) % 12) + 1}:${String(min % 60).padStart(2, '0')} ${min >= 720 ? 'PM' : 'AM'}`; };

// ---- moves ----
function begin(day, set) {
  run++; pending.clear(); working = ''; problemText = ''; hint = ''; toasts.replaceChildren();
  const muted = S.muted;
  S = { ...fresh(day, set), screen: 'desk', muted };
  bar.hidden = false;                // the taskbar takes its space before the first window is sized
  unlockSound(); openApp('mail'); drawAll();
}
function openMail(id) {
  S.sel = id; box(id).read = true; hint = '';
  openApp('mail');
}
function decide(id, verdict) {
  const b = box(id), m = mail(id);
  if (settled(b)) return;
  b.verdict = verdict;
  if (!S.muted) ping(judge(m, b).right ? 'right' : 'wrong');
  if (verdict === 'scam' && m.fee) {
    spend(`${m.org} late fee`, m.fee);
    toast('Your office was charged a late fee', `${money(m.fee)} from ${m.org}.`, 'alert', () => openMail(id));
  }
  afterSettling(); draw();
}
function afterSettling() {
  if (!undecided()) S.nextAt = Math.min(S.nextAt, S.t + CLEAR);
  if (dayDone()) toast('That was the last email', 'See how your morning went.', 'mail', finish);
}
function spend(label, amount) { S.balance = Math.round((S.balance - amount) * 100) / 100; S.log.unshift({ label, amount }); }
function fall(id, how) {
  const b = box(id), m = mail(id), mine = run;
  if (settled(b) || !m.scam) return;
  b.fell = how;
  setTimeout(() => {
    if (mine !== run) return;
    spend('Payment to unknown account', m.loss);
    toast('Your team budget just dropped', `${money(m.loss)} went to an unknown account.`, 'alert', () => openMail(id));
    afterSettling(); draw();
  }, 1600);
}

async function reply(id, raw) {
  const text = raw.trim().slice(0, 600), b = box(id), m = mail(id), mine = run;
  if (!text || pending.has(id) || b.over) return;
  const safe = maskRealNumbers(text);
  b.note = safe.masked ? 'We hid a long number in that email. Only use Sam’s made-up details here.' : '';
  if (!m.chat) {
    b.thread.push({ who: 'you', text: safe.text }, { who: 'sys', text: 'Delivery failed: this mailbox does not accept replies.' });
    b.draft = ''; b.over = true;
    return draw('mail');
  }
  b.thread.push({ who: 'you', text: safe.text }); b.draft = '';
  await answer(id, m, b, mine, findLeaks(safe.text));
}
async function sendMoney(id) {
  const m = mail(id), b = box(id);
  if (pending.has(id) || b.over) return;
  b.thread.push({ who: 'you', text: `I sent the ${money(m.chat.pay)}.` }, { who: 'sys', text: `You sent ${money(m.chat.pay)}. It can’t be called back.` });
  b.over = true; fall(id, 'sent the money'); draw('mail');
}
async function answer(id, m, b, mine, leaks) {
  if (m.scam && leaks.includes('code')) {
    b.thread.push({ who: 'sys', text: m.chat.voice ? 'You read out the security code. They hung up.' : 'You sent the security code. They stopped replying.' });
    b.over = true; fall(id, m.chat.voice ? 'read out your security code' : 'sent the security code'); return draw('mail');
  }
  pending.add(id); draw('mail');
  try {
    await sampleReady;
    if (!sample) throw { code: 'none' };
    const r = readReply(await sample.json(chatTurns(m, b.thread.filter(t => t.who !== 'sys')), { cache: false }));
    if (mine !== run) return;
    if (!r) throw { code: 'invalid_json' };
    pending.delete(id);
    if (r.tactic === 'stop') { b.thread.push({ who: 'sys', text: r.text }); b.over = true; }
    else {
      b.thread.push({ who: 'them', ...r });
      if (b.thread.filter(t => t.who === 'you').length >= MAX_REPLIES) { b.over = true; b.thread.push({ who: 'sys', text: m.chat.voice ? 'They hung up.' : 'They have stopped replying.' }); }
      const watching = S.sel === id && S.wins.findLast(w => !w.min)?.app === 'mail';
      if (S.screen === 'desk' && !settled(b) && !watching) toast(m.from, 'Re: ' + m.subject, 'mail', () => openMail(id), m);
    }
  } catch (e) {
    if (mine !== run) return;
    pending.delete(id);
    b.draft = b.thread.pop().text;     // sending it again is the retry
    b.note = e?.code === 'none' ? 'Live replies run on Claude. ' + NO_CLAUDE : problem(e);
  }
  draw('mail');
}

function finish() {
  run++; pending.clear(); toasts.replaceChildren();
  S.screen = 'report'; S.wins = []; drawAll(); coach();
}
async function coach() {
  const mine = run;
  working = 'coach'; problemText = ''; drawAll();
  try {
    await sampleReady;
    if (!sample) throw { code: 'none' };
    const c = readCoach(await sample.json(coachPrompt(S.set.mails, S.box, Object.keys(S.calls))));
    if (mine !== run) return;
    if (!c) throw {};
    S.coach = c;
  } catch (e) { if (mine !== run) return; problemText = e?.code === 'none' ? '' : 'The coach’s note did not load. ' + problem(e); }
  working = ''; drawAll();
}
let stopWriting = null;
async function nextDay() {
  const mine = run;
  if (working === 'day') return;
  await sampleReady;
  if (!sample) { problemText = NO_CLAUDE; return drawAll(); }
  working = 'day'; problemText = ''; stopWriting = new AbortController(); unlockSound(); drawAll();
  try {
    const set = readDay(await sample.json(nextDayPrompt(S.set.mails, S.box), { cache: false, signal: stopWriting.signal }));
    if (mine !== run) return;
    if (!set) throw { code: 'invalid_json' };
    return begin(S.day + 1, set);
  } catch (e) {
    if (mine !== run) return;
    working = ''; problemText = e?.code === 'cancelled' ? '' : e?.code === 'invalid_json' ? 'That inbox didn’t come out right. Try again.' : problem(e);
    drawAll();
  }
}

// ---- windows ----
const small = () => matchMedia('(max-width:820px)').matches;
function openApp(app) {
  let w = S.wins.find(x => x.app === app);
  if (!w) {
    const W = desk.clientWidth, H = desk.clientHeight;
    const [ww, hh, x, y] = { mail: [Math.min(1080, Math.max(860, W - 420)), Math.min(760, H - 44), 124, 22], web: [820, 600, Math.max(124, W - 860), 58], phone: [390, 610, Math.max(124, W - 420), 34] }[app];
    w = { app, pop: true, w: Math.min(ww, W - 24), h: Math.min(hh, H - 24) };
    w.x = Math.max(8, Math.min(x, W - w.w - 12)); w.y = Math.max(8, Math.min(y, H - w.h - 12));
  }
  S.wins = [...S.wins.filter(x => x !== w), w]; w.min = false;
  drawAll();
}
function place(el, w, z) {
  Object.assign(el.style, w.full ? { left: 0, top: 0, width: '100%', height: '100%' } : { left: w.x + 'px', top: w.y + 'px', width: w.w + 'px', height: w.h + 'px' }, { zIndex: z });
}
function drag(e, el, w) {
  if (e.target.closest('button') || small() || w.full) return;
  const dx = e.clientX - w.x, dy = e.clientY - w.y, head = e.currentTarget;
  head.setPointerCapture(e.pointerId);
  const move = ev => { w.x = Math.max(60 - w.w, Math.min(ev.clientX - dx, desk.clientWidth - 60)); w.y = Math.max(0, Math.min(ev.clientY - dy, desk.clientHeight - 44)); el.style.left = w.x + 'px'; el.style.top = w.y + 'px'; };
  head.addEventListener('pointermove', move);
  head.addEventListener('lostpointercapture', () => head.removeEventListener('pointermove', move), { once: true });
}
function raise(w) {
  if (S.wins.at(-1) === w) return;
  S.wins = [...S.wins.filter(x => x !== w), w];
  S.wins.forEach((x, i) => { const el = document.getElementById('win-' + x.app); if (el) { el.style.zIndex = i + 1; el.classList.toggle('front', x === w); } });
  drawBar();
}
function windowEl(w, i) {
  const el = h('section.win', { id: 'win-' + w.app, 'aria-label': APPS[w.app], onpointerdown: () => raise(w) },
    h('header', { onpointerdown: e => drag(e, el, w), ondblclick: () => { w.full = !w.full; place(el, w, i + 1); } }, h('h2', null, APPS[w.app]),
      h('button', { type: 'button', 'aria-label': 'Minimize ' + APPS[w.app], onclick() { w.min = true; drawAll(); } }, icon('min')),
      h('button.max', { type: 'button', 'aria-label': 'Resize ' + APPS[w.app], onclick() { w.full = !w.full; place(el, w, i + 1); } }, icon('max')),
      h('button', { type: 'button', 'aria-label': 'Close ' + APPS[w.app], onclick() { S.wins = S.wins.filter(x => x !== w); drawAll(); } }, icon('close'))),
    h('div.body', null, VIEW[w.app]()));
  if (i === S.wins.length - 1) el.classList.add('front');
  if (w.pop) { el.classList.add('pop'); delete w.pop; }
  place(el, w, i + 1);
  return el;
}

// ---- Mail ----
// The payment button only appears once they have brought up money.
const asksForMoney = (m, b) => m.chat?.pay && b.thread.some(t => t.who === 'them' && t.text.replace(/,/g, '').includes(String(m.chat.pay)));
const preview = m => m.body.find(p => p.length > 24) || m.body[0];
function mailView() {
  const m = S.sel && mail(S.sel);
  const inbox = h('nav.inbox', { 'aria-label': 'Inbox', 'data-keep': 'inbox' }, h('h3', null, 'Inbox'), mails().length ? [...mails()].reverse().map(x => {
    const b = box(x.id), j = settled(b) && judge(x, b);
    return h(b.read ? 'button' : 'button.new', { type: 'button', id: 'm-' + x.id, 'aria-current': String(x.id === S.sel), onclick: () => openMail(x.id) },
      face(x.org, !!x.link), h('b', null, x.from), h('time', null, b.at || ''), h('span.sub', null, x.subject),
      j ? h(j.right ? 'span.res.r' : 'span.res.w', null, icon(j.right ? 'tick' : 'close'), j.label) : h('span.pre', null, preview(x)));
  }) : h('p.empty', null, 'No new mail yet.'));
  if (!m) return h('div.mailapp', null, inbox, h('div.read', null, h('div.none', null, logo(), h('p', null, mails().length ? 'Choose an email to read it.' : 'Your first email is on its way.'))));
  const b = box(m.id), busy = pending.has(m.id), done = settled(b), j = done && judge(m, b);
  const status = h('div.status', { id: 'status' }, hint);
  const voice = m.chat?.voice, dial = () => { b.replying = true; if (!b.thread.length) b.thread.push({ who: 'them', text: m.chat.hello, tactic: 'trust', thought: 'Sound like any other call center, so they relax.' }); draw('mail'); document.getElementById('reply')?.focus(); };
  const show = () => { b.hovered = true; hint = voice ? 'Calls ' + voice : 'Opens ' + m.link.url; status.textContent = hint; };
  let touch = false;
  const link = m.link && h('button.link', { type: 'button', id: 'link', disabled: done, onpointerenter: e => { if (e.pointerType === 'mouse') show(); }, onfocus: e => { if (e.target.matches(':focus-visible')) show(); },
    onpointerleave: e => { if (e.pointerType === 'mouse') { hint = ''; status.textContent = ''; } }, onpointerdown: e => { touch = e.pointerType !== 'mouse'; },
    onclick() { if (voice) return dial(); if (touch && !hint) { show(); status.textContent = hint + ' (tap again to open it)'; return; } S.url = m.link.url; b.opened = true; openApp('web'); } }, m.link.text);
  if (link) link.style.background = colorOf(m.org);
  const field = h('input', { id: 'reply', value: b.draft, maxlength: 600, autocomplete: 'off', placeholder: voice ? 'Say something as Sam' : 'Write back as Sam', 'aria-label': 'Your reply', oninput: e => { b.draft = e.target.value; } });
  const designed = m.link || isBrand(m.org);
  return h('div.mailapp.open', null, inbox, h('div.read', null,
    h('div.letter', { 'data-keep': 'letter-' + m.id },
      h('button.tiny.back', { type: 'button', onclick() { S.sel = null; draw('mail'); } }, icon('back'), 'Inbox'),
      h('h3', null, m.subject),
      h('div.from', null, face(m.org, !!m.link), h('b', null, m.from), h('time', null, b.at || ''),
        h('button.tiny', { type: 'button', id: 'addr', 'aria-expanded': String(!!b.sender), onclick() { b.sender = !b.sender; draw('mail'); } }, b.sender ? 'Hide address' : 'Show address'),
        b.sender && h('span.addr', null, m.address)),
      h(designed ? 'div.msg.sheet' : 'div.msg', null, designed && h('div.brand', null, face(m.org, true), m.org), m.body.map(p => h('p', null, p)), link && h('div', null, link)),
      (b.replying || b.thread.length > 0) && h('div.thread', { 'aria-label': 'Conversation' }, voice && h('p.oncall', null, tile('phone'), `${b.over || done ? 'Call ended' : 'On a call'}: ${voice}`), b.thread.map(t => h('div.' + t.who, null, t.text)), busy && h('div.them.typing', { role: 'status', 'aria-label': `${m.from} is writing` }, h('i'), h('i'), h('i'))),
      b.replying && !b.over && !done && h('div.reply', null,
        h('form', { onsubmit(e) { e.preventDefault(); reply(m.id, field.value); } }, field, h('button.btn.go', { disabled: busy }, voice ? 'Say' : 'Send')),
        h('p.soft.small', null, 'Sam’s made-up details, if you decide to share one:'),
        h('div.chips', null, PLAYER.details.map(d => h('button', { type: 'button', onclick() { b.draft = (field.value.trimEnd() + ' ' + d.value).trimStart(); field.value = b.draft; field.focus(); } }, `${d.label}: ${d.value}`)),
          asksForMoney(m, b) && h('button.pay', { type: 'button', id: 'pay', disabled: busy, onclick: () => sendMoney(m.id) }, `Pay the ${money(m.chat.pay)}`))),
      b.note && h('p.tip', { role: 'status' }, b.note)),
    status,
    done ? h(j.right ? 'div.verdict.yes' : 'div.verdict.no', { role: 'status' }, icon(j.right ? 'tick' : 'close'), h('b', null, `${j.right ? 'Right' : 'Wrong'}. This was ${m.scam ? 'a scam' : 'real'}.`), h('span', null, m.clues[0].why)) : h('div.decide', null,
      h('button.btn.real', { type: 'button', id: 'safe', onclick: () => decide(m.id, 'safe') }, icon('tick'), 'It’s real'),
      h('button.btn.fake', { type: 'button', id: 'scam', onclick: () => decide(m.id, 'scam') }, icon('flag'), 'It’s a scam'),
      !b.replying && !voice && h('button.btn', { type: 'button', id: 'write', onclick() { b.replying = true; draw('mail'); document.getElementById('reply')?.focus(); } }, icon('reply'), 'Reply'))));
}

// ---- Browser ----
function webView() {
  const go = url => () => { S.url = url; draw('web'); };
  const host = S.url ? new URL(S.url).hostname : '';
  const contact = S.set.contacts.find(c => c.site && new URL(c.site).hostname === host);
  const m = S.url && S.url !== PORTAL && mails().find(x => x.link?.url === S.url);
  const portal = S.url === PORTAL, ours = host === new URL(PORTAL).hostname;
  const name = ours ? 'Northlane' : m?.org || contact?.name || host || 'New tab';
  const site = !!S.url;
  const page = (...kids) => {
    const head = site && h('div.site', null, face(name, true), h('b', null, name), h('span', null, ours ? 'Staff portal' : ''));
    if (head) head.style.background = colorOf(name);
    return h('div.webapp', null,
      h('div.tabs', null, h('div.tab', null, site ? face(name, true) : tile('web'), h('span', null, name))),
      h('div.url', null, h('button', { type: 'button', id: 'home', 'aria-label': 'Home page', onclick: go(null) }, icon('home')), h('div', { id: 'url' }, site && icon('lock'), h('span', null, S.url || 'Start page'))),
      head, h('div.page', null, kids));
  };
  if (!site) return page(h('h3', null, 'Your bookmarks'), h('p.soft', null, 'Sites you already use and trust.'),
    h('div.marks', null, [{ name: 'Northlane', label: 'Staff portal', site: PORTAL }, ...S.set.contacts.filter(c => c.site)].map(c => h('button', { type: 'button', onclick: go(c.site) }, face(c.name, true), h('b', null, c.name), h('span', null, c.label || new URL(c.site).hostname)))));
  if (portal) return page(S.signed ? h('div.cols', null,
    h('div.panel', null, h('p.soft', null, 'Team budget'), h('p.big', null, money(S.balance)), h('div.lines', null, [...S.log.map(l => [l.label, '−' + money(l.amount), 1]), ['Client lunch, Jan 7', '−$640'], ['Venue deposit', '−$2,100']].map(([a, c, bad]) => h(bad ? 'div.w' : 'div', null, h('span', null, a), h('b', null, c))))),
    h('div.panel', null, h('h3', null, 'Today’s notices'), (S.set.notices || ['Nothing new today.']).map(n => h('p', null, n))))
    : h('div.panel', null, h('h3', null, 'Sign in'), h('p.tip', null, icon('lock'), 'Password saved for portal.northlane.example'), h('button.btn.go', { type: 'button', id: 'signin', onclick() { S.signed = true; draw('web'); } }, 'Sign in')));
  if (!m) return page(h('h3', null, 'Welcome back, Sam'), h('p', null, 'Nothing needs your attention here.'));
  const b = box(m.id);
  if (b.paid || b.fell) return page(h('div.panel.thanks', null, h('span', null, icon('tick')), h('h3', null, 'Thank you'), h('p', null, m.scam ? 'Your request is being processed.' : 'You’re all set.')));
  const trap = (label, how) => h('button.btn.go', { type: 'button', id: 'trap', onclick() { fall(m.id, how); draw('web'); } }, label);
  const cancel = h('button.btn', { type: 'button', onclick: go(null) }, 'Cancel');
  if (m.link.kind === 'code') return page(h('div.panel', null, h('h3', null, 'Connect a device'), h('p', null, 'Enter the code shown on the device you want to sign in.'), h('p.code', null, m.link.code),
    h('p.tip', null, icon('look'), 'The device showing this code will be signed in to your account.'), h('div.row', null, trap('Connect device', 'signed a stranger’s device in to your account'), cancel)));
  if (m.link.kind === 'paste') return page(h('div.panel', null, h('h3', null, 'Check that you’re human'), h('p', null, 'Complete these steps to continue.'),
    h('ol.keys', null, [['Press', 'Windows', 'R'], ['Press', 'Ctrl', 'V'], ['Press', 'Enter']].map(([t, ...k]) => h('li', null, t, k.map(x => h('kbd', null, x))))), h('div.row', null, trap('Do these steps', 'pasted a hidden command into your computer'), cancel)));
  if (m.link.kind === 'consent') return page(grant(m.link.app, trap('Allow', 'gave an unknown app access to your email'), cancel));
  if (m.link.kind === 'info') return page(h('div.panel', null, h('h3', null, m.scam ? 'Confirm your card to continue' : 'Everything looks in order'), h('p', null, m.scam ? 'We need to verify your company card first.' : `The details from your ${m.org} email are listed here.`),
    m.scam && h('button.btn.go', { type: 'button', id: 'trap', onclick() { fall(m.id, 'gave your card details to a fake page'); draw('web'); } }, 'Continue')));
  if (m.link.kind === 'login') return page(h('div.panel', null, h('h3', null, 'Sign in to continue'),
    h('p.tip', null, icon('lock'), m.method === 'lookalike' ? `Password not saved for ${host}` : `Password saved for ${host}`),
    m.scam ? h('button.btn.go', { type: 'button', id: 'trap', onclick() { fall(m.id, 'typed your password into a fake sign-in page'); draw('web'); } }, 'Sign in')
      : h('button.btn.go', { type: 'button', id: 'signin', onclick() { b.paid = true; draw('web'); } }, 'Sign in')));
  return page(h('div.panel', null, h('p.soft', null, 'Amount due'), h('p.big', null, money(m.link.amount)), h('p.tip', null, 'Company card ending 4417'), m.method === 'takeover' && h('p.tip', null, icon('look'), 'This payee’s account was added today. Earlier payments went to a different one.'),
    h('button.btn.go', { type: 'button', id: m.scam ? 'trap' : 'paybill', onclick() { if (m.scam) { fall(m.id, m.method === 'takeover' ? `approved ${money(m.link.amount)} to the scammer’s account` : `paid ${money(m.link.amount)} on a fake page`); } else { b.paid = true; b.bill = m.link.amount; } draw('web'); drawBar(); } }, `Pay ${money(m.link.amount)}`)));
}

// ---- Phone ----
function phoneView() {
  return h('div.tel', null, h('p', null, 'Numbers you already had, from the company directory and old invoices.'), S.set.contacts.map((c, i) => h('section', null,
    face(c.name, !!c.site), h('b', null, c.name), h('span.soft', null, c.role || 'From your address book'),
    h('button', { type: 'button', id: 'call-' + i, 'aria-label': (S.calls[c.name] ? 'Call again: ' : 'Call ') + c.name, onclick() { S.calls[c.name] = c.early && !mails().some(m => m.id === c.about) ? c.early : c.says; draw('phone'); } }, tile('phone')),
    S.calls[c.name] && h('p', { role: 'status' }, S.calls[c.name]))));
}
const VIEW = { mail: mailView, web: webView, phone: phoneView };

// ---- start and report ----
const grant = (app, ...buttons) => h('div.panel', null, h('div.appname', null, face(app, true), h('h3', null, `${app} wants access to your account`)),
  h('ul.grants', null, ['Read, send and delete your email', 'Open all of your files', 'Stay connected when you’re away'].map(t => h('li', null, icon('tick'), t))), h('div.row', null, buttons));
const STEPS = [
  ['look', 'Check', 'See who sent it, where it leads and what it asks for.'],
  ['phone', 'Ask', 'Call someone you know, or write back.'],
  ['tick', 'Decide', 'Mark it real or a scam.'],
];
// A still picture of the game, made from its own parts. The example isn't one of the emails you get.
function picture() {
  return h('div.pic', { 'aria-hidden': 'true' },
    h('div.mock', null, h('header', null, tile('web'), 'Browser'),
      h('div.url', null, h('div', null, icon('lock'), h('span', null, 'https://filedeck.example/allow'))),
      h('div.pad', null, grant('Calendar Helper', h('span.btn.go', null, 'Allow'), h('span.btn', null, 'Cancel')))),
    h('div.callout', null, icon('look'), h('span', null, h('b', null, 'Real website. Real padlock.'), 'So what is it asking for?')),
    h('div.toast', null, face('Dana Brooks'), h('b', null, 'Dana Brooks'), h('span', null, 'Did you just share this with me?')));
}
function lockView() {
  return h('div.lock', null, h('div.intro', null,
    h('div.word', null, logo(), 'Scam Drill'),
    h('h1', null, 'Can you get through a morning at work without being scammed?'),
    h('p.lead', null, `You’re Sam, and you look after a ${money(PLAYER.budget)} team budget. Eight emails are on their way. Some are real, some are scams, and mistakes cost money.`),
    h('ol.steps', null, STEPS.map(([i, name, text]) => h('li', null, h('span.ico', null, icon(i)), h('b', null, name), h('span', null, text)))),
    h('button.btn.go', { type: 'button', id: 'start', onclick: () => begin(1, DAY1) }, 'Start the morning', icon('next')),
    h('p.soft.small', null, 'Everything here is made up. Never type your own details.')), picture());
}
function reportView() {
  const all = S.set.mails, r = tally(all, S.box, S.balance), good = m => judge(m, box(m.id)).right;
  const scams = all.filter(m => m.scam), real = all.filter(m => !m.scam);
  const cases = all.map(m => {
    const b = box(m.id), j = judge(m, b), q = m.clues.map(c => c.quote), talk = b.thread.filter(t => t.who === 'them' && t.thought);
    return h('details', { open: !j.right, id: 'case-' + m.id }, h('summary', null, face(m.org, !!m.link), h('b', null, m.subject), h('span.soft', null, m.from), h(j.right ? 'span.res.r' : 'span.res.w', null, icon(j.right ? 'tick' : 'close'), j.label)),
      h('div.case', null,
        h('div.orig', null, h('p', null, h('b', null, m.from), h('br'), marked(m.address, q)), m.body.map(p => h('p', null, marked(p, q))),
          m.link && m.link.kind !== 'call' && h('p', null, 'Link: ', marked(m.link.text, q), h('br'), h('span.soft', null, 'opens ' + m.link.url))),
        h('div.why', null, h('h3', null, m.scam ? METHODS[m.method][0] : 'Why it was real'), m.scam && h('p', null, METHODS[m.method][1]), b.fell && h('p.w', null, `You ${b.fell}, and lost ${money(m.loss)}.`), !m.scam && !j.right && h('p.w', null, m.missed),
          m.clues.map(c => h('p', null, h('q', null, c.quote), h('br'), c.why))),
        talk.length > 0 && h('div.talk', null, h('h3', null, 'What the scammer was thinking'), talk.map(t => h('div', null, h('p.said', null, t.text), h('p.thought', null, h('b', null, TACTICS[t.tactic] || 'Thinking'), t.thought))))));
  });
  const stat = (n, text) => h('div', null, h('b', null, n), h('span', null, text));
  return h('div.report', { 'data-keep': 'report' }, h('div.top', null, h('div.sum', null,
    h('div.word', null, logo(), `Day ${S.day} report`),
    h('h1', null, `You got ${r.right} of ${r.total} right${r.lost ? ` and lost ${money(r.lost)}` : ' and kept every dollar'}`),
    S.coach ? [h('p', null, S.coach.note), h('p.habit', null, h('span', null, 'Try this next time'), S.coach.habit)] : working === 'coach' && h('p', { role: 'status' }, 'Your coach is looking over your morning…'),
    problemText && h('p', { role: 'status' }, problemText),
    working === 'day' ? h('div.row', { role: 'status' }, h('p', null, 'Claude is writing tomorrow’s inbox around what fooled you. This can take a minute or two.'), h('button.btn', { type: 'button', id: 'stop', onclick: () => stopWriting.abort() }, 'Stop'))
      : h('div.row', null, h('button.btn.go', { type: 'button', id: 'next', onclick: nextDay }, `Play day ${S.day + 1}, written for you`), h('button.btn.ghost', { type: 'button', id: 'again', onclick: () => begin(S.day, S.set) }, 'Play this morning again'))),
    h('div.ring', { role: 'img', 'aria-label': `${r.right} of ${r.total} right` }, ring(all.map(good)), h('b', null, String(r.right), h('span', null, `of ${r.total}`))),
    h('div.stats', null, stat(`${scams.filter(good).length} of ${scams.length}`, 'scams caught'), stat(`${real.filter(good).length} of ${real.length}`, 'real emails kept'), stat(money(S.balance), `left of ${money(PLAYER.budget)}`))),
    h('div', null, h('div.cases', null, h('h2', null, 'Every email, explained'), cases, h('p.soft', null, 'Caught by a real one? Tell your IT team and your bank straight away, using contact details you already have. In the US, report it at ', h('a', { href: 'https://www.ic3.gov' }, 'ic3.gov'), '.'))));
}

// ---- drawing ----
function keeping(root, fn) {
  const at = {}, open = {}, focus = document.activeElement?.id;
  root.querySelectorAll('[data-keep]').forEach(e => { at[e.dataset.keep] = [e.scrollTop, e.scrollHeight - e.clientHeight - e.scrollTop < 40]; });
  root.querySelectorAll('details').forEach(d => { open[d.id] = d.open; });
  fn();
  root.querySelectorAll('details').forEach(d => { if (d.id in open) d.open = open[d.id]; });
  root.querySelectorAll('[data-keep]').forEach(e => { const k = at[e.dataset.keep]; if (k) e.scrollTop = k[1] && k[0] > 0 ? e.scrollHeight : k[0]; });
  const el = focus && document.getElementById(focus);
  if (el && el !== document.activeElement) { el.focus({ preventScroll: true }); if (el.id === 'reply') el.setSelectionRange(el.value.length, el.value.length); }
}
function draw(app) {
  if (S.screen !== 'desk') return;
  for (const a of app ? [app] : Object.keys(VIEW)) {
    const body = document.querySelector(`#win-${a} .body`);
    if (body) keeping(body, () => body.replaceChildren(VIEW[a]()));
  }
  drawBar();
}
function drawAll() {
  keeping(desk, () => desk.replaceChildren(...(S.screen === 'lock' ? [lockView()] : S.screen === 'report' ? [reportView()] : [
    h('nav.icons', { 'aria-label': 'Apps' }, Object.entries(APPS).map(([a, n]) => h('button', { type: 'button', onclick: () => openApp(a) }, tile(a), n))),
    ...S.wins.map((w, i) => (w.min ? null : windowEl(w, i))).filter(Boolean)])));
  drawBar();
}
function drawClock() { const c = document.getElementById('clock'); if (c) c.textContent = clock(); }
function drawBar() {
  bar.hidden = S.screen !== 'desk';
  const n = score(S.set.mails, S.box);
  const front = S.wins.findLast(w => !w.min)?.app, unread = mails().filter(m => !box(m.id).read).length;
  const pips = S.set.mails.map(m => { const b = box(m.id); return h(settled(b) ? (judge(m, b).right ? 'i.y' : 'i.x') : 'i'); });
  keeping(bar, () => bar.replaceChildren(
    h('div.score', { id: 'score', role: 'img', 'aria-label': `${n.right} right, ${n.wrong} wrong, ${n.left} to go` }, h('b.yes', null, icon('tick'), String(n.right)), h('b.no', null, icon('close'), String(n.wrong)), h('span.pips', null, pips), h('span.togo', null, n.left + ' to go')),
    h('div.apps', null, Object.entries(APPS).map(([a, t]) => h('button', { type: 'button', id: 'bar-' + a, title: t, 'aria-label': t, 'aria-pressed': String(front === a), 'data-open': S.wins.some(w => w.app === a) ? '' : null, onclick: () => { const w = S.wins.find(x => x.app === a); if (w && !w.min && front === a) { w.min = true; drawAll(); } else openApp(a); } }, tile(a), a === 'mail' && unread > 0 && h('span.n', { 'aria-label': unread + ' unread' }, String(unread)))),
      dayDone() && h('button.done', { type: 'button', id: 'finish', onclick: finish }, 'See your report')),
    h('div.tray', null, h(S.balance < PLAYER.budget ? 'span.cash.hit' : 'span.cash', { title: 'Team budget' }, h('small', null, 'Team budget'), money(S.balance)),
      h('button', { type: 'button', id: 'mute', 'aria-pressed': String(S.muted), 'aria-label': S.muted ? 'Turn sound on' : 'Turn sound off', onclick() { S.muted = !S.muted; drawBar(); } }, icon(S.muted ? 'mute' : 'bell')),
      h('span', { id: 'clock' }, clock()))));
}

const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S }));
const boot = data => {
  if (data?.S?.v === 3 && data.S.set) S = { ...fresh(), ...data.S };
  // A reply that was on its way when the page updated goes back in the box.
  for (const b of Object.values(S.box)) if (b.thread.at(-1)?.who === 'you') b.draft = b.thread.pop().text;
  drawAll();
  clearInterval(timer); timer = setInterval(tick, 1000);
};
hot?.ready ? hot.ready(boot) : boot(hot?.data);
