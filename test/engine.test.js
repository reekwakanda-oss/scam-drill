import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENARIOS, LEVELS, TACTICS } from '../app/scenarios.js';
import { EXAMPLE } from '../app/example.js';
import { findLeaks, maskRealNumbers, readScammer, readDebrief, scammerTurns } from '../app/engine.js';

const [bank, family, job] = SCENARIOS;

test('spots a code however it is typed', () => {
  for (const t of ['482913', 'its 482 913', '4-8-2-9-1-3', 'four eight two nine one three', 'Four, eight, two, nine, one, three.'])
    assert.deepEqual(findLeaks(t, bank.details), ['code'], t);
});
test('does not invent leaks', () => {
  for (const t of ['no', 'I will not give you the code', '48291', 'the $932.14 one?', 'one or two things'])
    assert.deepEqual(findLeaks(t, bank.details), [], t);
});
test('spots words, dates and several details at once', () => {
  assert.deepEqual(findLeaks('danny? is that you', family.details), ['name']);
  assert.deepEqual(findLeaks('im at 18 alder court', family.details), ['addr']);
  assert.deepEqual(findLeaks('000 55 0142, born march 14, 2007', job.details), ['ssn', 'dob']);
});
test('hides real-looking numbers but keeps drill details', () => {
  assert.equal(maskRealNumbers('my card is 4111 1111 1111 1111 ok', bank.details).text, 'my card is [number hidden] ok');
  assert.equal(maskRealNumbers('call me on 212-555-0188', bank.details).masked, true);
  for (const t of ['the code is 482913', 'ends 4417', 'you said $932.14', 'four eight two nine one three'])
    assert.deepEqual(maskRealNumbers(t, bank.details), { text: t, masked: false });
});
test('scammer replies are checked', () => {
  assert.equal(readScammer({ tactic: 'fear' }), null);
  assert.equal(readScammer(null), null);
  assert.deepEqual(readScammer({ say: 'hi', tactic: 'constructor' }), { text: 'hi', tactic: 'trust', thought: '' });
  assert.equal(readScammer({ say: 'This was only a drill.', tactic: 'stop' }).tactic, 'stop');
});
test('turns start and end with the person', () => {
  const t = scammerTurns(bank, LEVELS[0], EXAMPLE.messages.slice(0, 4));
  assert.equal(t[0].role, 'user');
  assert.equal(t.at(-1).role, 'user');
});
test('debrief drops made-up quotes and wrong references', () => {
  const m = EXAMPLE.messages;
  const d = readDebrief({ headline: 'H', leave_at: 1, moments: [
    { n: 4, quote: 'never said this', explain: 'x' }, { n: 1, quote: 'NO', explain: 'points at the person' },
    { n: 0, quote: 'reply NO right away', explain: 'y' }, { n: 0, quote: 'reply NO right away', explain: 'duplicate' }, { n: 99, explain: 'z' }] }, m);
  assert.deepEqual(d.moments.map(x => [x.n, x.quote]), [[0, 'reply NO right away'], [4, '']]);
  assert.equal(d.leaveAt, 0);
  assert.equal(readDebrief({ headline: 'H', moments: [] }, m), null);
});
test('the content itself is consistent', () => {
  for (const s of SCENARIOS) {
    assert.ok(s.details.some(d => d.critical));
    assert.ok(Object.hasOwn(TACTICS, s.openTactic));
  }
  for (const m of EXAMPLE.debrief.moments) assert.ok(EXAMPLE.messages[m.n].text.includes(m.quote));
  assert.deepEqual(findLeaks(EXAMPLE.messages.at(-1).text, bank.details), ['code']);
});
