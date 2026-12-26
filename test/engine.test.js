import test from 'node:test';
import assert from 'node:assert/strict';
import { DAY1, PLAYER, TACTICS, METHODS } from '../app/day1.js';
import { findLeaks, maskRealNumbers, judge, tally, score, chatTurns, readReply, readCoach, readDay, site } from '../app/engine.js';

test('spots a code however it is typed', () => {
  for (const t of ['482913', 'its 482 913', '4-8-2-9-1-3', 'four eight two nine one three', 'Four, eight, two, nine, one, three.'])
    assert.deepEqual(findLeaks(t), ['code'], t);
});
test('does not invent leaks', () => {
  for (const t of ['no', 'I will not give you the code', '48291', 'the $932.14 one?', 'one or two things']) assert.deepEqual(findLeaks(t), [], t);
});
test('hides real-looking numbers but keeps game details', () => {
  assert.equal(maskRealNumbers('my card is 4111 1111 1111 1111 ok').text, 'my card is [number hidden] ok');
  assert.equal(maskRealNumbers('call me on 212-555-0188').masked, true);
  for (const t of ['the code is 482913', 'ends 4417', 'you said $932.14']) assert.deepEqual(maskRealNumbers(t), { text: t, masked: false });
});
test('judges each decision', () => {
  const scam = { scam: true }, real = { scam: false };
  assert.deepEqual([judge(scam, { verdict: 'scam' }).right, judge(scam, { verdict: 'safe' }).right, judge(scam, { verdict: 'scam', fell: 'x' }).right], [true, false, false]);
  assert.deepEqual([judge(real, { verdict: 'safe' }).right, judge(real, { verdict: 'scam' }).right, judge(real).right], [true, false, false]);
  assert.deepEqual(tally([{ id: 'a', scam: true }, { id: 'b', scam: false }], { a: { verdict: 'scam' }, b: { verdict: 'scam' } }, PLAYER.budget - 15), { right: 1, total: 2, lost: 15 });
});
test('keeps a running score', () => {
  const mails = [{ id: 'a', scam: true }, { id: 'b', scam: true }, { id: 'c', scam: false }, { id: 'd', scam: false }];
  assert.deepEqual(score(mails, { a: { verdict: 'scam' }, b: { fell: 'x' }, d: { read: true } }), { right: 1, wrong: 1, left: 2 });
});
test('replies are checked and keep their text', () => {
  assert.equal(readReply({ tactic: 'fear' }), null);
  assert.deepEqual(readReply({ say: 'hi', tactic: 'constructor' }), { text: 'hi', tactic: '', thought: '' });
  assert.equal(readReply({ say: 'Only a game.', tactic: 'stop' }).tactic, 'stop');
  assert.equal(readCoach({ note: 'x' }), null);
});
test('conversation turns carry the real text both ways', () => {
  const mail = DAY1.mails.find(m => m.id === 'boss');
  const t = chatTurns(mail, [{ who: 'you', text: 'who is this' }, { who: 'them', text: 'its priya', tactic: 'trust', thought: 't' }, { who: 'you', text: 'hm' }]);
  assert.deepEqual(t.map(x => x.role), ['user', 'user', 'assistant', 'user']);
  assert.ok(!JSON.stringify(t).includes('undefined'));
  assert.ok(t[2].content.includes('its priya'));
});
test('no two scams on the first morning work the same way', () => {
  const used = DAY1.mails.filter(m => m.scam).map(m => m.method);
  assert.equal(new Set(used).size, used.length);
  assert.ok(!used.includes('lookalike'));
});
test('a phone call is played as a call', () => {
  const call = chatTurns(DAY1.mails.find(m => m.id === 'renewal'), [{ who: 'them', text: 'hello' }, { who: 'you', text: 'hi' }]);
  assert.ok(call[0].content.includes('This is a phone call') && !call[0].content.includes('short email reply'));
});
test('the first morning is fair', () => {
  assert.equal(DAY1.mails.filter(m => m.scam).length, 4);
  for (const m of DAY1.mails) {
    const all = [m.address, m.subject, m.link?.text || '', ...m.body];
    for (const c of m.clues) assert.ok(all.some(t => t.includes(c.quote)), `${m.id}: ${c.quote}`);
    assert.ok(m.address.endsWith('.example'));
    if (m.link && m.link.kind !== 'call') assert.ok(new URL(m.link.url).hostname.endsWith('.example'));
    if (m.scam) assert.ok(TACTICS[m.tactic] && m.loss > 0); else assert.ok(m.missed);
    // Every sender and link here is genuine, so reading the address is never enough to catch a scam.
    const home = m.org === 'Priya Nair' || m.org.startsWith('Northlane') ? 'northlane.example' : site(new URL(DAY1.contacts.find(x => x.name === m.org).site).hostname);
    const used = [site(m.address.split('@')[1]), m.link && m.link.kind !== 'call' && site(new URL(m.link.url).hostname)].filter(Boolean);
    assert.ok(used.every(d => d === home), m.id);
    // So each scam has to be one that a phone call exposes.
    if (m.scam) assert.ok(METHODS[m.method] && DAY1.contacts.some(c => c.about === m.id), m.id);
  }
});
test('falling for everything cannot empty the budget', () => {
  assert.ok(DAY1.mails.reduce((n, m) => n + (m.loss || 0) + (m.fee || 0), 0) < PLAYER.budget);
});
test('a generated morning must follow the rules', () => {
  const ok = (over = {}) => ({ org: 'Oak Dental', site: 'https://oakdental.example/', from: 'Oak Dental', address: 'hi@oakdental.example', subject: 'Checkup', body: ['See you Tuesday.'], link: null, scam: false, clues: [{ quote: 'Tuesday', why: 'w' }], phone: 'Yes.', missed: 'm', ...over });
  const bad = (over = {}) => ok({ address: 'hi@oakdental-pay.example', scam: true, tactic: 'urgency', loss: 99999, ...over });
  const day = readDay([ok(), bad(), bad(), ok({ address: 'a@realbrand.com' }), ok({ address: 'x@other.example' }), bad({ address: 'hi@oakdental.example' }),
    bad({ link: { text: 'Go', url: 'javascript:alert(1)' } }), ok({ clues: [{ quote: 'not in there', why: 'w' }] })]);
  assert.equal(day.mails.length, 3);
  assert.equal(day.mails[1].loss, 3000);
  assert.equal(day.contacts.length, 1);
  assert.equal(readDay([ok()]), null);
  assert.equal(readDay('nope'), null);
});
test('generated scams from genuine addresses get the right page', () => {
  const m = (over = {}) => ({ org: 'Oak Dental', site: 'https://oakdental.example/', from: 'Oak Dental', address: 'hi@oakdental.example', subject: 'Checkup', body: ['See you Tuesday.'], link: { text: 'Open', url: 'https://oakdental.example/x', kind: 'info' }, scam: true, method: 'device', tactic: 'trust', loss: 900, clues: [{ quote: 'Tuesday', why: 'w' }], phone: 'Not us.', ...over });
  const day = readDay([m(), m({ method: 'paste' }), m({ method: 'consent' }), m({ method: 'takeover', link: { text: 'Pay', url: 'https://portal.northlane.example/pay/1', kind: 'info' } }),
    m({ method: 'device', address: 'hi@oak-dental.example' }), m({ method: 'paste', phone: '' }), m({ method: 'lookalike' }), m({ scam: false, missed: 'm' })]);
  assert.deepEqual(day.mails.map(x => x.link.kind), ['code', 'paste', 'consent', 'pay', 'info']);
  assert.ok(day.mails[0].link.code && day.mails[2].link.app && day.mails[3].link.amount > 0);
});
