import { DAY1, ROSA, TACTICS } from './day1.js';
import { MAX_REPLIES, money, findLeaks, maskRealNumbers, judge, tally, settled, score, chatTurns, readReply, coachPrompt, readCoach, nextDayPrompt, readDay, site } from './engine.js';
import { h, icon, tile, ping, unlockSound, marked } from './ui.js';

const desk = document.getElementById('desk'), bar = document.getElementById('bar'), toasts = document.getElementById('toasts');
const APPS = { mail: 'Mail', web: 'Browser', phone: 'Phone' };
const GAP = 22, CLEAR = 4;   // seconds between emails, and after the inbox is clear

// ---- state: plain JSON, so an update to the page can restore it ----
const fresh = (day = 1, set = DAY1) => ({ screen: 'lock', day, set, t: 0, nextAt: 2, came: 0, box: {}, sel: null, balance: ROSA.balance, log: [], calls: {}, wins: [], url: null, signed: false, coach: null, muted: false });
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
function toast(title, text, kind, onclick) {
  if (!S.muted) ping(kind);
  const el = h(kind === 'alert' ? 'button.toast.alert' : 'button.toast', { type: 'button', onclick() { el.remove(); onclick?.(); } },
    tile(kind === 'alert' ? 'bell' : kind), h('b', null, title), h('span', null, text));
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
    toast(m.from, m.subject, 'mail', () => openMail(m.id));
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
    toast('You were charged a late fee', `${money(m.fee)} from ${m.org}.`, 'alert', () => openMail(id));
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
    spend('Transfer to unknown account', m.loss);
    toast('Your balance just dropped', `${money(m.loss)} left your account.`, 'alert', () => openMail(id));
    afterSettling(); draw();
  }, 1600);
}

async function reply(id, raw) {
  const text = raw.trim().slice(0, 600), b = box(id), m = mail(id), mine = run;
  if (!text || pending.has(id) || b.over) return;
  const safe = maskRealNumbers(text);
  b.note = safe.masked ? 'We hid a long number in that email. Only use Rosa’s made-up details here.' : '';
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
    b.thread.push({ who: 'sys', text: 'You sent the security code. They stopped replying.' });
    b.over = true; fall(id, 'sent the security code'); return draw('mail');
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
      if (b.thread.filter(t => t.who === 'you').length >= MAX_REPLIES) { b.over = true; b.thread.push({ who: 'sys', text: 'They have stopped replying.' }); }
      if (S.screen === 'desk' && !settled(b)) toast(m.from, 'Re: ' + m.subject, 'mail', () => openMail(id));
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
    const [ww, hh, x, y] = { mail: [880, 620, 118, 24], web: [720, 560, Math.max(118, W - 770), 62], phone: [380, 560, Math.max(118, W - 410), 34] }[app];
    w = { app, w: Math.min(ww, W - 24), h: Math.min(hh, H - 24) };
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
  place(el, w, i + 1);
  return el;
}

// ---- Mail ----
// The payment button only appears once they have brought up money.
const asksForMoney = (m, b) => m.chat?.pay && b.thread.some(t => t.who === 'them' && t.text.replace(/,/g, '').includes(String(m.chat.pay)));
function mailView() {
  const m = S.sel && mail(S.sel);
  const inbox = h('nav.inbox', { 'aria-label': 'Inbox' }, mails().length ? [...mails()].reverse().map(x => h(box(x.id).read ? 'button' : 'button.new', {
    type: 'button', id: 'm-' + x.id, 'aria-current': String(x.id === S.sel), onclick: () => openMail(x.id) },
    h('b', null, x.from), h('span', null, x.subject), settled(box(x.id)) && h(judge(x, box(x.id)).right ? 'span.r' : 'span.w', null, judge(x, box(x.id)).label))) : h('p.empty', null, 'No new mail yet.'));
  if (!m) return h('div.mailapp', null, inbox, h('div.read', null, h('p.empty', null, 'Choose an email to read it.')));
  const b = box(m.id), busy = pending.has(m.id), done = settled(b), j = done && judge(m, b);
  const status = h('div.status', { id: 'status' }, hint);
  const show = () => { b.hovered = true; hint = 'Opens ' + m.link.url; status.textContent = hint; };
  let touch = false;
  const link = m.link && h('button.link', { type: 'button', id: 'link', disabled: done, onpointerenter: e => { if (e.pointerType === 'mouse') show(); }, onfocus: e => { if (e.target.matches(':focus-visible')) show(); },
    onpointerleave: e => { if (e.pointerType === 'mouse') { hint = ''; status.textContent = ''; } }, onpointerdown: e => { touch = e.pointerType !== 'mouse'; },
    onclick() { if (touch && !hint) { show(); status.textContent = hint + ' (tap the link again to open it)'; return; } S.url = m.link.url; b.opened = true; openApp('web'); } }, m.link.text);
  const field = h('input', { id: 'reply', value: b.draft, maxlength: 600, autocomplete: 'off', placeholder: 'Write back as Rosa', 'aria-label': 'Your reply', oninput: e => { b.draft = e.target.value; } });
  return h('div.mailapp.open', null, inbox, h('div.read', null,
    h('div.letter', { 'data-keep': 'letter-' + m.id },
      h('button.tiny.back', { type: 'button', onclick() { S.sel = null; draw('mail'); } }, 'Back to inbox'),
      h('h3', null, m.subject),
      h('div.from', null, h('b', null, m.from), h('button.tiny', { type: 'button', id: 'addr', 'aria-expanded': String(!!b.sender), onclick() { b.sender = !b.sender; draw('mail'); } }, b.sender ? 'Hide address' : 'Show address'),
        b.sender && h('span.addr', null, m.address)),
      m.body.map(p => h('p', null, p)), link && h('div', null, link),
      (b.replying || b.thread.length > 0) && h('div.thread', { 'aria-label': 'Conversation' }, b.thread.map(t => h('div.' + t.who, null, t.text)), busy && h('div.them.soft', null, `${m.from} is writing…`)),
      b.replying && !b.over && !done && h('div.reply', null,
        h('form', { onsubmit(e) { e.preventDefault(); reply(m.id, field.value); } }, field, h('button.btn.go', { disabled: busy }, 'Send')),
        h('p.soft.small', null, 'Rosa’s made-up details, if you decide to share one:'),
        h('div.chips', null, ROSA.details.map(d => h('button', { type: 'button', onclick() { b.draft = (field.value.trimEnd() + ' ' + d.value).trimStart(); field.value = b.draft; field.focus(); } }, `${d.label}: ${d.value}`)),
          asksForMoney(m, b) && h('button', { type: 'button', id: 'pay', disabled: busy, onclick: () => sendMoney(m.id) }, `Send ${money(m.chat.pay)}`))),
      b.note && h('p.tip', { role: 'status' }, b.note)),
    status,
    done ? h(j.right ? 'div.verdict.yes' : 'div.verdict.no', { role: 'status' }, h('b', null, `${j.right ? 'Right' : 'Wrong'}. This was ${m.scam ? 'a scam' : 'real'}.`), h('span', null, m.clues[0].why)) : h('div.decide', null,
      h('button.btn', { type: 'button', id: 'safe', onclick: () => decide(m.id, 'safe') }, 'It’s real'),
      h('button.btn', { type: 'button', id: 'scam', onclick: () => decide(m.id, 'scam') }, 'It’s a scam'),
      !b.replying && h('button.btn', { type: 'button', id: 'write', onclick() { b.replying = true; draw('mail'); document.getElementById('reply')?.focus(); } }, 'Reply'))));
}

// ---- Browser ----
function webView() {
  const go = url => () => { S.url = url; draw('web'); };
  const host = S.url ? new URL(S.url).hostname : '';
  const own = host && site(host);
  const top = h('div.url', null, h('button.tiny', { type: 'button', onclick: go(null) }, 'Home'), h('div', { id: 'url' }, S.url || 'Start page'));
  const contact = S.set.contacts.find(c => c.site && new URL(c.site).hostname === host);
  const m = S.url && mails().find(x => x.link?.url === S.url);
  const page = (...kids) => h('div', null, top, h('div.page', null, kids));
  const brand = name => h('div.brand', null, h('i', { 'aria-hidden': 'true' }), name);
  if (!S.url) return page(h('h3', null, 'Rosa’s bookmarks'), h('div.row', null, S.set.contacts.filter(c => c.site).map(c => h('button.btn', { type: 'button', onclick: go(c.site) }, c.name.split(',')[0]))),
    h('p.soft', null, 'These are the sites you have used for years.'));
  const bank = own === 'harbornational.example';
  const name = contact?.name.split(',')[0] || m?.org || host;
  if (bank) return page(brand('Harbor National'), S.signed
    ? h('div.panel', null, h('p', null, 'Checking, ending 4417'), h('h3', null, money(S.balance)), h('div.lines', null, [...S.log.map(l => [l.label, '−' + money(l.amount)]), ['Alder Grocery', '−$61.12'], ['Pension', '+$1,140']].map(([a, c]) => h('div', null, h('span', null, a), h('b', null, c)))))
    : h('div.panel', null, h('p.tip', null, 'Password saved for harbornational.example.'), h('button.btn.go', { type: 'button', id: 'signin', onclick() { S.signed = true; draw('web'); } }, 'Sign in')));
  if (!m || m.link.kind === 'info') return page(brand(name), h('p', null, m ? (m.scam ? 'Confirm your card to continue.' : `${m.org} has the item from your email here. Everything looks in order.`) : 'Nothing needs your attention here.'),
    m?.scam && h('button.btn.go', { type: 'button', id: 'trap', disabled: !!box(m.id).fell, onclick() { fall(m.id, 'gave their card details on a fake page'); draw('web'); } }, 'Continue'));
  const b = box(m.id);
  if (b.paid || b.fell) return page(brand(m.org), h('p', null, m.scam ? 'Thank you. Your request is being processed.' : 'Thank you. You’re all set.'));
  if (m.link.kind === 'login') return page(brand(m.org), h('div.panel', null, h('h3', null, 'Sign in to continue'),
    h('p.tip', null, m.scam ? `Password not saved for ${host}.` : `Password saved for ${own}.`),
    m.scam ? h('button.btn.go', { type: 'button', id: 'trap', onclick() { fall(m.id, 'typed the password into a fake sign-in page'); draw('web'); } }, 'Sign in')
      : h('button.btn.go', { type: 'button', id: 'signin', onclick() { b.paid = true; draw('web'); } }, 'Sign in')));
  return page(brand(m.org), h('div.panel', null, h('p', null, 'Amount due'), h('h3', null, money(m.link.amount)),
    h('button.btn.go', { type: 'button', id: m.scam ? 'trap' : 'paybill', onclick() { if (m.scam) { fall(m.id, `paid the ${money(m.link.amount)} on a fake page`); } else { b.paid = true; b.bill = m.link.amount; } draw('web'); drawBar(); } }, `Pay ${money(m.link.amount)} with Rosa’s card`)));
}

// ---- Phone ----
function phoneView() {
  return h('div.tel', null, h('p', null, 'Numbers Rosa already had, from her address book and the back of her card.'), S.set.contacts.map((c, i) => h('section', null,
    h('div.row', null, h('b', null, c.name)), S.calls[c.name] && h('p', null, '“' + S.calls[c.name] + '”'),
    h('button.btn', { type: 'button', id: 'call-' + i, onclick() { S.calls[c.name] = c.early && !mails().some(m => m.id === c.about) ? c.early : c.says; draw('phone'); } }, S.calls[c.name] ? 'Call again' : 'Call'))));
}
const VIEW = { mail: mailView, web: webView, phone: phoneView };

// ---- start and report ----
const STEPS = [
  ['look', 'Check', 'See who sent it and where the links go.'],
  ['phone', 'Ask', 'Call someone Rosa knows, or write back.'],
  ['tick', 'Decide', 'Mark it real or a scam.'],
];
function lockView() {
  return h('div.lock', null, h('div.card', null,
    h('span.avatar', { 'aria-hidden': 'true' }, 'R'),
    h('h1', null, 'Can you get through Rosa’s inbox?'),
    h('p.lead', null, 'Some emails are real. Some are scams. Mistakes cost money.'),
    h('ol.steps', null, STEPS.map(([i, name, text]) => h('li', null, tile(i), h('b', null, name), h('span', null, text)))),
    h('button.btn.go', { type: 'button', id: 'start', onclick: () => begin(1, DAY1) }, 'Start'),
    h('p.soft.small', null, 'Everything here is made up. Never type your own details.')));
}
function reportView() {
  const r = tally(S.set.mails, S.box, S.balance);
  const cases = S.set.mails.map(m => {
    const b = box(m.id), j = judge(m, b), q = m.clues.map(c => c.quote), talk = b.thread.filter(t => t.who === 'them' && t.thought);
    return h('details', { open: !j.right, id: 'case-' + m.id }, h('summary', null, h('b', null, m.subject), h(j.right ? 'span.r' : 'span.w', null, j.label), h('span.soft', null, m.scam ? 'Scam' : 'Real')),
      h('div.case', null,
        h('div.orig', null, h('p', null, h('b', null, m.from), h('br'), marked(m.address, q)), m.body.map(p => h('p', null, marked(p, q))),
          m.link && h('p', null, 'Link: ', marked(m.link.text, q), h('br'), h('span.soft', null, 'opens ' + m.link.url))),
        h('div.why', null, h('h3', null, m.scam ? TACTICS[m.tactic] : 'Why it was real'), b.fell && h('p', null, `You ${b.fell.replace('their', 'your')}, and lost ${money(m.loss)}.`), !m.scam && !j.right && h('p', null, m.missed),
          m.clues.map(c => h('p', null, h('q', null, c.quote), h('br'), c.why))),
        talk.length > 0 && h('div.talk', null, h('h3', null, 'What the scammer was thinking'), talk.map(t => h('p', null, t.text, h('br'), h('i.soft', null, `${TACTICS[t.tactic] ? TACTICS[t.tactic] + ': ' : ''}“${t.thought}”`))))));
  });
  return h('div.report', { 'data-keep': 'report' }, h('div.top', null, h('h1', null, `You got ${r.right} of ${r.total} right${r.lost ? ` and lost ${money(r.lost)}` : ' and kept every dollar'}`),
    S.coach ? [h('p', null, S.coach.note), h('p.habit', null, S.coach.habit)] : working === 'coach' && h('p', { role: 'status' }, 'Your coach is looking over your morning…'),
    problemText && h('p', { role: 'status' }, problemText),
    working === 'day' ? h('div.row', { role: 'status' }, h('p', null, 'Claude is writing tomorrow’s inbox around what fooled you. This can take a minute or two.'), h('button.btn', { type: 'button', id: 'stop', onclick: () => stopWriting.abort() }, 'Stop'))
      : h('div.row', null, h('button.btn.go', { type: 'button', id: 'next', onclick: nextDay }, `Play day ${S.day + 1}, written for you`), h('button.btn', { type: 'button', id: 'again', onclick: () => begin(S.day, S.set) }, 'Play this morning again'))),
    h('div', null, h('div.cases', null, h('h2', null, 'Every email, explained'), cases, h('p.soft', null, 'Caught by a real one? Call your bank first, using the number on your card. In the US, report it at ', h('a', { href: 'https://reportfraud.ftc.gov' }, 'reportfraud.ftc.gov'), '.'))));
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
  keeping(bar, () => bar.replaceChildren(...Object.entries(APPS).map(([a, n]) => h('button', { type: 'button', id: 'bar-' + a, title: n, 'aria-label': n, 'aria-pressed': String(front === a), onclick: () => { const w = S.wins.find(x => x.app === a); if (w && !w.min && front === a) { w.min = true; drawAll(); } else openApp(a); } }, tile(a), a === 'mail' && unread > 0 && h('span.n', { 'aria-label': unread + ' unread' }, String(unread)))),
    ...(dayDone() ? [h('button.done', { type: 'button', id: 'finish', onclick: finish }, 'See your report')] : []),
    h('span.gap'), h('span.score', { id: 'score', role: 'img', 'aria-label': `${n.right} right, ${n.wrong} wrong, ${n.left} to go` }, h('b.yes', null, icon('tick'), String(n.right)), h('b.no', null, icon('close'), String(n.wrong)), h('span.togo', null, n.left + ' to go')),
    h(S.balance < ROSA.balance ? 'span.cash.hit' : 'span.cash', { title: 'Rosa’s bank balance' }, money(S.balance)),
    h('button', { type: 'button', id: 'mute', 'aria-pressed': String(S.muted), 'aria-label': S.muted ? 'Turn sound on' : 'Turn sound off', onclick() { S.muted = !S.muted; drawBar(); } }, icon(S.muted ? 'mute' : 'bell')),
    h('span', { id: 'clock' }, clock())));
}

const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S }));
const boot = data => {
  if (data?.S?.set) S = { ...fresh(), ...data.S };
  // A reply that was on its way when the page updated goes back in the box.
  for (const b of Object.values(S.box)) if (b.thread.at(-1)?.who === 'you') b.draft = b.thread.pop().text;
  drawAll();
  clearInterval(timer); timer = setInterval(tick, 1000);
};
hot?.ready ? hot.ready(boot) : boot(hot?.data);
