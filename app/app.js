import { SCENARIOS, LEVELS, TACTICS } from './scenarios.js';
import { EXAMPLE } from './example.js';
import { MAX_REPLIES, findLeaks, maskRealNumbers, scammerTurns, readScammer, debriefPrompt, readDebrief } from './engine.js';

const main = document.getElementById('main');
const byId = (list, id) => list.find(x => x.id === id);

// h('p.fine', {onclick}, 'text', child): everything goes in as text, never as markup.
function h(spec, props, ...kids) {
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

// ---- state: plain JSON, so an update to the page can restore it ----
const fresh = () => ({ view: 'pick', scenario: 'bank', level: 'clumsy', messages: [], leaked: [], outcome: null, debrief: null, stopped: false, example: false, draft: '' });
let S = fresh();
let run = 0;            // goes up whenever a drill ends or changes, so late answers are ignored
let busy = false, aloud = false, notice = '';
let sample = null, tts = null;

const scene = () => byId(SCENARIOS, S.scenario);
const level = () => byId(LEVELS, S.level);
const replies = () => S.messages.filter(m => m.who === 'you').length;

const use = name => (window.claude?.use ? window.claude.use(name).catch(() => null) : Promise.resolve(null));
const sampleReady = use('sample').then(f => (sample = f));
use('tts').then(t => { tts = t; if (S.view === 'drill') draw(); });

const past = {
  read() { try { return JSON.parse(localStorage.getItem('scam-drill') || '{}') || {}; } catch { return {}; } },
  save(id, outcome) { try { localStorage.setItem('scam-drill', JSON.stringify({ ...past.read(), [id]: outcome })); } catch { /* private mode */ } },
};
const LAST = { lost: 'Last time: the scammer won', blocked: 'Last time: you blocked them', checked: 'Last time: you checked and stayed safe', outlasted: 'Last time: you wore them out' };

const NO_CLAUDE = 'Live drills run on Claude, using your own account. Open this page on claude.ai while signed in, or read the example debrief.';
const problem = e => ({
  not_granted: 'The drill needs your permission to use Claude. Reload the page to be asked again.',
  sampling_disabled: 'Claude is not available for this account. You can still read the example debrief.',
  rate_limited: 'Claude is busy or you have reached a usage limit. Wait a moment, then try again.',
  session_expired: 'You have been signed out of Claude. Sign in, then try again.',
  refused: 'Claude would not answer that one. Try wording your reply differently.',
}[e?.code] || 'The connection dropped. Try again.');

// ---- actions ----
async function start() {
  if (busy) return;
  busy = true; notice = 'Connecting to Claude…'; draw();
  await sampleReady;
  busy = false; notice = '';
  if (!sample) { notice = NO_CLAUDE; return draw(); }
  const s = scene();
  run++;
  S = { ...fresh(), view: 'drill', scenario: S.scenario, level: S.level,
    messages: [{ who: 'them', text: s.opening, tactic: s.openTactic, thought: s.openThought }] };
  go();
}

function reply(raw) {
  const text = raw.trim().slice(0, 500);
  if (!text || busy || S.outcome || S.stopped) return;
  const { details } = scene();
  const safe = maskRealNumbers(text, details);
  notice = safe.masked ? 'We hid a long number in that message. Only use the made-up details here.' : '';
  S.draft = '';
  S.messages.push({ who: 'you', text: safe.text });
  leak(findLeaks(safe.text, details));
}

function pay(d) {
  if (busy || S.outcome || S.stopped) return;
  notice = '';
  S.messages.push({ who: 'you', text: `I sent the ${d.value}.` });
  leak([d.id]);
}

function leak(ids) {
  S.leaked = [...new Set([...S.leaked, ...ids])];
  if (scene().details.some(d => d.critical && S.leaked.includes(d.id))) return end('lost');
  answer();
}

async function answer() {
  const mine = run;
  busy = true; draw();
  try {
    const m = readScammer(await sample.json(scammerTurns(scene(), level(), S.messages), { cache: false }));
    if (mine !== run) return;
    if (!m) throw { code: 'invalid_json' };
    busy = false;
    S.messages.push({ who: 'them', ...m });
    if (m.tactic === 'stop') S.stopped = true;
    else if (replies() >= MAX_REPLIES) return end('outlasted');
    draw(); speak(m.text);
  } catch (e) {
    if (mine !== run) return;
    busy = false;
    // Put the unanswered reply back in the box, so sending it again is the retry.
    S.draft = S.messages.pop().text;
    notice = problem(e);
    draw();
  }
}

function end(outcome) {
  run++; busy = false; tts?.stop?.();
  S.outcome = outcome;
  past.save(S.scenario, outcome);
  draw();
}

async function debrief() {
  const mine = ++run, s = scene();
  S.view = 'debrief'; busy = true; notice = ''; go();
  try {
    const labels = s.details.filter(d => S.leaked.includes(d.id)).map(d => d.label);
    const d = readDebrief(await sample.json(debriefPrompt(s, S.messages, S.outcome, labels)), S.messages);
    if (mine !== run) return;
    if (!d) throw { code: 'invalid_json' };
    S.debrief = d;
  } catch (e) {
    if (mine !== run) return;
    notice = problem(e);
  }
  busy = false; go();
}

function example() { run++; busy = false; notice = ''; S = { ...fresh(), ...structuredClone(EXAMPLE), view: 'debrief' }; go(); }
function pick() { run++; busy = false; notice = ''; tts?.stop?.(); S = { ...fresh(), scenario: S.scenario, level: S.level }; go(); }
function speak(text) {
  if (aloud && tts) tts.speak(text, { voice: scene().voice, language: 'en' }).catch(e => { if (e?.code === 'not_granted') { tts = null; draw(); } });
}

// ---- views ----
function phone(messages, foot) {
  const s = scene();
  const log = h('div.log', { role: 'log', 'aria-label': 'Messages', tabindex: 0 },
    messages.map(m => h(m.who === 'you' ? 'div.msg.you' : 'div.msg', null, m.text)),
    busy && S.view === 'drill' && h('div.msg.typing', { 'aria-label': 'Typing' }, h('i'), h('i'), h('i')));
  return h('section.phone', { 'aria-label': 'Practice phone' }, h('div.glass', null,
    h('div.top', null, h('span.face', { 'aria-hidden': 'true' }, s.sender[0]),
      h('div', null, h('b', null, s.sender), h('small', null, 'Practice message')),
      S.view === 'drill' && tts && h('button', { type: 'button', id: 'aloud', 'aria-pressed': String(aloud), onclick() {
        aloud = !aloud; if (aloud) speak(S.messages.findLast(m => m.who === 'them').text); else tts.stop(); draw(); } }, aloud ? 'Voice on' : 'Voice off')),
    log, foot));
}

function pickView() {
  const last = past.read();
  const choose = key => e => { S[key] = e.target.value; notice = ''; draw(); };
  return h('div.wrap.stage.pickview', null,
    h('div.side', null,
      h('h1', null, 'Practice on a fake scammer before a real one texts you'),
      h('p', null, 'Claude plays the scammer. You play someone with something to lose. Afterwards, see every trick it used and the moment you should have left.'),
      h('fieldset', null, h('legend', null, 'Choose a drill'), SCENARIOS.map(s => h('label.pick', null,
        h('input', { type: 'radio', name: 'scenario', id: 's-' + s.id, value: s.id, checked: s.id === S.scenario, onchange: choose('scenario') }),
        h('span', null, h('b', null, s.name), h('span', null, s.pitch), LAST[last[s.id]] && h('small', null, LAST[last[s.id]]))))),
      h('fieldset.two', null, h('legend', null, 'How good is the scammer?'), LEVELS.map(l => h('label.pick', null,
        h('input', { type: 'radio', name: 'level', id: 'l-' + l.id, value: l.id, checked: l.id === S.level, onchange: choose('level') }),
        h('span', null, h('b', null, l.name), h('span', null, l.about))))),
      h('div.row', null,
        h('button.btn', { type: 'button', id: 'start', disabled: busy, onclick: start }, 'Start the drill'),
        h('button.btn.line', { type: 'button', id: 'example', onclick: example }, 'See an example debrief')),
      h('p.say', { role: 'status' }, notice),
      h('p.fine', null, 'Everyone in these drills is made up. Never type your own details. Dealing with a real scam in the US? Report it at ',
        h('a', { href: 'https://reportfraud.ftc.gov' }, 'reportfraud.ftc.gov'), '.')),
    phone([{ who: 'them', text: scene().opening }]));
}

function drillView() {
  const s = scene(), over = S.outcome || S.stopped;
  const box = h('input', { id: 'reply', value: S.draft, maxlength: 500, autocomplete: 'off', placeholder: 'Text back', 'aria-label': 'Your reply', oninput: e => { S.draft = e.target.value; } });
  const END = {
    lost: 'That was the one thing they needed. The drill stops here.',
    blocked: 'Blocked. They can’t reach you any more.',
    checked: s.checked,
    outlasted: 'They gave up and moved on to someone else.',
  };
  const foot = over
    ? h('div.over', { role: 'status' }, h('b', null, S.stopped ? 'The drill has stopped.' : END[S.outcome]),
        S.stopped ? h('button.btn', { type: 'button', id: 'next', onclick: pick }, 'Back to the start')
                  : h('button.btn', { type: 'button', id: 'next', onclick: debrief }, 'See what happened'))
    : h('form.write', { onsubmit(e) { e.preventDefault(); reply(box.value); } }, box, h('button', { disabled: busy }, 'Send'));
  return h('div.wrap.stage.drill', null,
    h('div.side', null,
      h('section.who', null, h('h2', null, 'You are ' + s.you.name), h('p', null, s.you.about),
        h('p.fine', null, 'Your made-up details. Tap one to use it, if you decide to.'),
        h('div.chips', null, s.details.map(d => {
          const gone = S.leaked.includes(d.id);
          return h(gone ? 'button.chip.gone' : 'button.chip', { type: 'button', id: 'd-' + d.id, disabled: !!over || (d.kind === 'pay' && busy), onclick() {
            if (d.kind === 'pay') return pay(d);
            S.draft = (box.value.trimEnd() + ' ' + d.value).trimStart(); box.value = S.draft; box.focus();
          } }, h('span', null, d.label), h('b', null, gone ? 'Given away' : d.kind === 'pay' ? 'Send' : d.value));
        }))),
      !over && h('div.side', null, h('h2', null, 'Ready to leave?'),
        h('div.row', null,
          h('button.btn', { type: 'button', id: 'check', onclick: () => end('checked') }, s.check),
          h('button.btn.white', { type: 'button', id: 'block', onclick: () => end('blocked') }, 'Block them'))),
      h('p.say', { role: 'status' }, notice)),
    phone(S.messages, foot));
}

const RESULT = {
  lost: 'The scammer got what they wanted.', blocked: 'You blocked them.',
  checked: 'You checked with someone you trust.', outlasted: 'You wore them out.',
};

function marked(text, quotes) {
  const out = []; let at = 0;
  const spots = quotes.filter(Boolean).map(q => [text.indexOf(q), q]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]);
  for (const [i, q] of spots) {
    if (i < at) continue;
    out.push(text.slice(at, i), h('mark', null, q)); at = i + q.length;
  }
  return [...out, text.slice(at)];
}

function debriefView() {
  const s = scene(), d = S.debrief;
  if (busy) return h('div.wrap.wait', { role: 'status' }, h('h1', null, RESULT[S.outcome]), h('p', null, 'Going back over the conversation. This can take up to a minute.'));
  const criticalGone = s.details.filter(x => S.leaked.includes(x.id)).length;
  const them = S.messages.flatMap((m, i) => (m.who === 'them' ? [i] : []));
  const exit = d ? d.leaveAt : -1;
  return h('div', null,
    h('section.result', null, h('div.wrap', null,
      S.example && h('p.fine', null, 'Example drill, written in advance.'),
      h('h1', null, d?.headline || RESULT[S.outcome]),
      d ? h('p', null, d.summary) : h('div.row', { role: 'status' }, h('p', null, 'The coach’s notes did not load. ' + notice), h('button.btn', { type: 'button', id: 'retry', onclick: debrief }, 'Try again')),
      h('dl.facts', null,
        [['Replies you sent', replies()], ['Details given away', `${criticalGone} of ${s.details.length}`], d && ['Best time to leave', `Message ${them.indexOf(exit) + 1}`]]
          .filter(Boolean).map(([k, v]) => h('div', null, h('dt', null, k), h('dd', null, String(v))))))),
    h('section.wrap', null,
      h('h2', null, 'What the scammer was thinking'),
      h('div.replay', null, S.messages.map((m, i) => {
        if (m.who === 'you') return h('div.step', null, h('div.msg.you', null, m.text));
        const notes = d ? d.moments.filter(x => x.n === i) : [];
        return [h('div.step', null, h('div.msg', null, marked(m.text, notes.map(x => x.quote))),
          h('div.note', null, h('h3', null, TACTICS[m.tactic] || 'Winning your trust'),
            m.thought && h('p.thought', null, '“' + m.thought + '”'),
            notes.map(x => [h('p', null, x.explain), x.instead && h('p.instead', null, 'Instead: ' + x.instead)]))),
        i === exit && h('p.exit', null, 'You had enough to leave here')];
      }).flat()),
      d?.good.length > 0 && h('div', null, h('h2', null, 'What you did well'), h('ul.good', null, d.good.map(g => h('li', null, g))))),
    h('section.rule', null, h('div.wrap', null,
      d?.rule && h('blockquote', null, d.rule),
      h('div.row', null,
        S.example ? h('button.btn', { type: 'button', id: 'again', onclick: pick }, 'Try a live drill')
          : [h('button.btn', { type: 'button', id: 'again', onclick: start }, 'Run it again'),
             h('button.btn.line', { type: 'button', id: 'other', onclick: pick }, 'Choose another drill')]),
      h('p.fine', null, 'Been caught by a real one? Call your bank first, using the number on your card. In the US, you can report it at ',
        h('a', { href: 'https://reportfraud.ftc.gov' }, 'reportfraud.ftc.gov'), '.'))));
}

function draw() {
  const focus = document.activeElement?.id;
  document.body.classList.toggle('field', S.view !== 'debrief' || busy);
  main.replaceChildren({ pick: pickView, drill: drillView, debrief: debriefView }[S.view]());
  const log = main.querySelector('.drill .log');
  if (log) log.scrollTop = log.scrollHeight;
  const back = focus && focus !== 'main' && document.getElementById(focus);
  if (back) { back.focus({ preventScroll: true }); if (back.id === 'reply') back.setSelectionRange(back.value.length, back.value.length); }
}
// A change of view: start at the top and hand keyboard focus to the new content.
function go() { draw(); scrollTo(0, 0); main.focus({ preventScroll: true }); if (S.view === 'drill' && matchMedia('(min-width:821px)').matches) document.getElementById('reply')?.focus(); }

document.getElementById('home').addEventListener('click', e => { e.preventDefault(); pick(); });

const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S }));
const boot = data => {
  if (data?.S?.view) S = { ...fresh(), ...data.S };
  draw();
  // An answer that was on its way when the page updated is asked for again by the person.
  if (S.view === 'drill' && !S.outcome && !S.stopped && S.messages.at(-1)?.who === 'you') { S.draft = S.messages.pop().text; draw(); }
};
hot?.ready ? hot.ready(boot) : boot(hot?.data);
