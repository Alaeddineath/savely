'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');

function bank(goals, moves) {
  const s = C.emptyState();
  goals.forEach((g, i) => s.goals.push(Object.assign({ id: 'g' + i, name: 'Goal ' + i, kind: 'goal', currency: 'DZD', due: '', created: '2026-01-01', icon: 'piggy', colour: 'teal', priority: 2, notes: '', archived: false }, g)));
  (moves || []).forEach((m, i) => s.moves.push(Object.assign({ id: 'm' + i, goalId: 'g0', note: '', at: i }, m)));
  return s;
}

test('dates add up across months, years and leap days', () => {
  assert.equal(C.addDays('2026-12-30', 3), '2027-01-02');
  assert.equal(C.diffDays('2026-03-01', '2026-02-27'), -2);
  assert.equal(C.addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(C.addMonths('2028-01-31', 1), '2028-02-29');
  assert.equal(C.addMonths('2026-11-15', 3), '2027-02-15');
  assert.equal(C.shiftMonth('2026-01', -1), '2025-12');
  assert.ok(C.isISO('2028-02-29'));
  assert.ok(!C.isISO('2026-02-29'));
  assert.ok(!C.isISO('25/12/2026'));
});

test('amounts are read the way people type them, in any of the three languages', () => {
  assert.equal(C.parseAmount('1500'), 150000);
  assert.equal(C.parseAmount('1 500'), 150000);
  assert.equal(C.parseAmount('1\u202F500,50'), 150050);
  assert.equal(C.parseAmount('1,500'), 150000); // thousands mark
  assert.equal(C.parseAmount('1,5'), 150); // decimal comma
  assert.equal(C.parseAmount('1.500,50'), 150050);
  assert.equal(C.parseAmount('1,500.50'), 150050);
  assert.equal(C.parseAmount('0,250'), 25);
  assert.equal(C.parseAmount('١٢٠٠٠'), 1200000);
  assert.equal(C.parseAmount('١٥٠٠٫٥'), 150050);
  assert.equal(C.parseAmount('2k'), 200000);
  assert.equal(C.parseAmount('300 DA'), 30000);
  assert.ok(Number.isNaN(C.parseAmount('')));
  assert.ok(Number.isNaN(C.parseAmount('abc')));
  assert.ok(Number.isNaN(C.parseAmount('1,2,3.4.5')));
  assert.equal(C.toInput(150050, 'EUR'), '1500.5');
  assert.equal(C.toInput(150050, 'DZD'), '1501');
  assert.equal(C.toInput(150000, 'USD'), '1500');
});

test('money in and out adds up, and you cannot take out more than is there', () => {
  const s = bank([{ target: 1000000 }]);
  assert.ok(C.addMove(s, 'g0', 300000, '2026-02-01').move);
  assert.ok(C.addMove(s, 'g0', -100000, '2026-02-10', 'dentist').move);
  assert.equal(C.saved(s, 'g0'), 200000);
  assert.equal(C.saved(s, 'g0', '2026-02-05'), 300000);
  assert.equal(C.addMove(s, 'g0', -200001, '2026-02-11').error, 'tooMuch');
  assert.equal(C.addMove(s, 'g0', 0, '2026-02-11').error, 'badAmount');
  assert.equal(C.addMove(s, 'g0', 10.5, '2026-02-11').error, 'badAmount');
  assert.equal(C.addMove(s, 'g0', 100, '2026-02-30').error, 'badDate');
  assert.equal(C.addMove(s, 'nope', 100, '2026-02-11').error, 'noGoal');
  assert.equal(C.progress(s, s.goals[0]), 0.2);
});

test('what it takes per day, week and month to reach the goal on time', () => {
  const s = bank([{ target: 1200000, due: '2026-12-31' }], [{ amount: 200000, date: '2026-01-15' }]);
  const n = C.needed(s, s.goals[0], '2026-07-01');
  assert.equal(n.left, 1000000);
  assert.equal(n.days, 183);
  assert.equal(n.perDay, Math.ceil(1000000 / 183));
  assert.equal(n.perMonth, Math.ceil(1000000 / (183 / 30.436875)));
  assert.ok(n.perMonth > 166000 && n.perMonth < 167000); // about a sixth of what is left
  const late = C.needed(s, s.goals[0], '2027-01-05');
  assert.ok(late.late);
  assert.equal(late.perMonth, 1000000);
  const noDate = C.needed(s, Object.assign({}, s.goals[0], { due: '' }), '2026-07-01');
  assert.equal(noDate.perMonth, 0);
  assert.equal(noDate.left, 1000000);
});

test('your pace is measured over the last three months and gives a finish date', () => {
  const s = bank([{ target: 1000000, created: '2026-01-01' }], [
    { amount: 50000, date: '2026-01-05', opening: true }, // what was already there does not count as pace
    { amount: 100000, date: '2026-04-10' },
    { amount: 100000, date: '2026-05-10' },
    { amount: 100000, date: '2026-06-10' }
  ]);
  const g = s.goals[0];
  const p = C.pace(s, g, '2026-06-30', 90);
  assert.ok(p > 95000 && p < 105000, String(p)); // about 1,000 a month
  assert.equal(C.finishDate(650000, 100000, '2026-07-01'), C.addDays('2026-07-01', Math.ceil(6.5 * 30.436875)));
  assert.equal(C.finishDate(0, 0, '2026-07-01'), '2026-07-01');
  assert.equal(C.finishDate(100, 0, '2026-07-01'), null);
  assert.equal(C.finishDate(100, -5, '2026-07-01'), null);
  const f = C.forecast(s, g, '2026-06-30');
  assert.ok(f > '2026-12-01' && f < '2027-02-01', f);
  // A single deposit made today is not read as a monthly pace thirty times its size.
  const one = bank([{ target: 1000000, created: '2026-06-30' }], [{ amount: 10000, date: '2026-06-30' }]);
  assert.ok(C.pace(one, one.goals[0], '2026-06-30') <= 10000 * 30.436875 / 14 + 1);
  assert.equal(C.pace(bank([{ target: 100 }]), { id: 'g0', created: '2026-01-01' }, '2026-06-30'), 0);
});

test('status compares what you have with a steady plan to the date', () => {
  const base = { target: 1200000, created: '2026-01-01', due: '2027-01-01' };
  const at = (amount, today) => {
    const s = bank([base], amount ? [{ amount, date: '2026-01-02' }] : []);
    return C.status(s, s.goals[0], today);
  };
  assert.equal(at(600000, '2026-07-02').key, 'onTrack'); // half way, half saved
  assert.equal(at(800000, '2026-07-02').key, 'ahead');
  assert.equal(at(400000, '2026-07-02').key, 'behind');
  assert.equal(at(0, '2026-01-03').key, 'notStarted');
  assert.equal(at(0, '2026-03-01').key, 'behind');
  assert.equal(at(1200000, '2026-03-01').key, 'done');
  assert.equal(at(600000, '2027-01-02').key, 'late');
  const half = at(600000, '2026-07-02');
  assert.ok(Math.abs(half.expected - 600000) < 5000);
  const s = bank([{ target: 500000 }], [{ amount: 1000, date: '2026-02-01' }]);
  assert.equal(C.status(s, s.goals[0], '2026-03-01').key, 'noDate');
  // Money that was already there when the goal began counts from day one.
  const opened = bank([base], [{ amount: 600000, date: '2026-01-01', opening: true }]);
  assert.equal(C.status(opened, opened.goals[0], '2026-01-10').key, 'onTrack');
});

test('the 52-week plan grows week by week, so status follows the weeks, not a straight line', () => {
  const s = bank([{ kind: 'weeks52', base: 10000, target: C.challengeTotal('weeks52', 10000), created: '2026-01-05', due: '2027-01-03' }]);
  const g = s.goals[0];
  for (let i = 0; i < 9; i++) C.toggleStep(s, g, i, C.addDays('2026-01-05', i * 7));
  const st = C.status(s, g, '2026-03-09'); // week 10
  assert.equal(st.expected, 450000); // weeks 1 to 9
  assert.equal(st.key, 'onTrack');
  assert.equal(C.status(s, g, '2026-04-06').key, 'behind'); // week 14 with only 9 done
});

test('milestones are celebrated once each, when they are passed', () => {
  assert.deepEqual(C.milestonesCrossed(0, 300, 1000), [25]);
  assert.deepEqual(C.milestonesCrossed(200, 800, 1000), [25, 50, 75]);
  assert.deepEqual(C.milestonesCrossed(900, 1000, 1000), [100]);
  assert.deepEqual(C.milestonesCrossed(500, 400, 1000), []);
  assert.deepEqual(C.milestonesCrossed(250, 260, 1000), []);
});

test('a monthly budget is split without ever giving out more than there is', () => {
  const s = bank([
    { target: 600000, due: '2026-04-01', priority: 3 },
    { target: 1200000, due: '2026-12-31', priority: 2 },
    { target: 300000, priority: 1 },
    { target: 900000, currency: 'EUR' }, // other currency: not part of a dinar budget
    { target: 100000, archived: true }
  ]);
  const today = '2026-01-01';
  const r = C.allocate(s, 500000, 'needs', today, 'DZD');
  const sum = r.rows.reduce((a, x) => a + x.amount, 0);
  assert.equal(r.rows.length, 3);
  assert.equal(sum + r.unused, 500000);
  const g0 = r.rows.find((x) => x.goalId === 'g0');
  assert.ok(g0.amount >= g0.need); // the nearest date gets what it needs first
  assert.equal(r.shortfall, 0);
  // A budget too small for the needs: earliest date first, and the shortfall is shown.
  const tight = C.allocate(s, 100000, 'needs', today, 'DZD');
  assert.equal(tight.rows.find((x) => x.goalId === 'g0').amount, 100000);
  assert.equal(tight.rows.find((x) => x.goalId === 'g1').amount, 0);
  assert.ok(tight.shortfall > 0);
  // Even and priority splits.
  const even = C.allocate(s, 300000, 'even', today, 'DZD');
  assert.deepEqual(even.rows.map((x) => x.amount), [100000, 100000, 100000]);
  const prio = C.allocate(s, 700000, 'priority', today, 'DZD');
  assert.deepEqual(prio.rows.map((x) => x.amount), [400000, 200000, 100000]);
  // Nobody gets more than they still need; the rest stays unused.
  const big = C.allocate(s, 5000000, 'even', today, 'DZD');
  assert.deepEqual(big.rows.map((x) => x.amount), [600000, 1200000, 300000]);
  assert.equal(big.unused, 5000000 - 2100000);
});

test('budget sharing hands out every last cent', () => {
  const give = C.fill([{ id: 'a', cap: 100, weight: 1 }, { id: 'b', cap: 100, weight: 1 }, { id: 'c', cap: 100, weight: 1 }], 100);
  assert.equal(give.a + give.b + give.c, 100);
  const capped = C.fill([{ id: 'a', cap: 10, weight: 1 }, { id: 'b', cap: 1000, weight: 1 }], 500);
  assert.deepEqual(capped, { a: 10, b: 490 });
  assert.deepEqual(C.fill([{ id: 'a', cap: 0, weight: 1 }], 50), { a: 0 });
});

test('the 52-week and envelope challenges add up and can be ticked off', () => {
  const w = C.weeks52(10000);
  assert.equal(w.length, 52);
  assert.equal(w[0], 10000);
  assert.equal(w[51], 520000);
  assert.equal(w.reduce((a, b) => a + b, 0), C.challengeTotal('weeks52', 10000));
  assert.equal(C.weeks52(10000, true)[0], 520000);
  const e = C.envelopes(10000, 100, 42);
  assert.equal(e.length, 100);
  assert.deepEqual(e.slice().sort((a, b) => a - b), Array.from({ length: 100 }, (_, i) => (i + 1) * 10000));
  assert.deepEqual(C.envelopes(10000, 100, 42), e); // same seed, same order
  assert.notDeepEqual(C.envelopes(10000, 100, 7), e);
  assert.equal(C.challengeTotal('envelopes', 10000, 100), 5050 * 10000);

  const s = bank([{ kind: 'weeks52', base: 10000, target: C.challengeTotal('weeks52', 10000), created: '2026-01-05' }]);
  const g = s.goals[0];
  C.toggleStep(s, g, 0, '2026-01-06');
  C.toggleStep(s, g, 2, '2026-01-20');
  assert.equal(C.saved(s, 'g0'), 10000 + 30000);
  assert.equal(C.nextStep(s, g), 1);
  assert.ok(C.toggleStep(s, g, 2, '2026-01-21').removed);
  assert.equal(C.saved(s, 'g0'), 10000);
  assert.equal(C.toggleStep(s, g, 60, '2026-01-21').error, 'badStep');
  assert.equal(C.weekNumber(g, '2026-01-05'), 1);
  assert.equal(C.weekNumber(g, '2026-01-19'), 3);
  assert.equal(C.weekNumber(g, '2028-01-01'), 52);
});

test('monthly totals, the saving streak and the totals per currency', () => {
  const s = bank([{ target: 1000000 }, { target: 500000, currency: 'EUR' }], [
    { amount: 100000, date: '2026-10-03' },
    { amount: 50000, date: '2026-11-03' },
    { amount: -20000, date: '2026-11-20' },
    { amount: 70000, date: '2026-12-01' },
    { amount: 999999, date: '2026-12-02', opening: true },
    { goalId: 'g1', amount: 30000, date: '2026-12-05' }
  ]);
  const m = C.monthly(s, '2026-12-25', 3, 'DZD');
  assert.deepEqual(m.map((x) => x.month), ['2026-10', '2026-11', '2026-12']);
  assert.deepEqual(m[1], { month: '2026-11', in: 50000, out: 20000, net: 30000 });
  assert.equal(m[2].net, 70000); // opening money and euros left out
  assert.equal(C.streak(s, '2026-12-25'), 3);
  assert.equal(C.streak(s, '2027-01-10'), 3); // January has nothing yet: counts up to December
  assert.equal(C.streak(s, '2027-02-10'), 0);
  s.goals[1].archived = true;
  assert.equal(C.totals(s).length, 1);
  s.goals[1].archived = false;
  const t = C.totals(s, true);
  assert.equal(t[0].currency, 'DZD');
  assert.equal(t[0].saved, 100000 + 30000 + 70000 + 999999);
  assert.equal(t[1].saved, 30000);
});

test('the history exports as a spreadsheet', () => {
  const s = bank([{ target: 1000000, name: 'Trip, "Rome"' }], [
    { amount: 150050, date: '2026-02-01', note: 'bonus' },
    { amount: -50, date: '2026-01-01' }
  ]);
  const csv = C.toCSV(s, (g) => g.name).trim().split('\n');
  assert.equal(csv[0], 'date,goal,amount,currency,note');
  assert.equal(csv[1], '2026-01-01,"Trip, ""Rome""",-0.50,DZD,');
  assert.equal(csv[2], '2026-02-01,"Trip, ""Rome""",1500.50,DZD,bonus');
});

test('saved data is cleaned up when loaded', () => {
  const s = C.load({
    settings: { currency: 'EUR', budget: 50000, split: 'odd' },
    goals: [
      { id: 'a', name: 'Car', target: 100000, currency: 'XXX', due: '2026-02-30', icon: 'rocket', priority: 9 },
      { id: 'a', name: 'Duplicate', target: 5 },
      { id: 'b', name: 'Zero', target: 0 },
      { id: 'c', name: '52', kind: 'weeks52', base: 1000, target: 1 }
    ],
    moves: [
      { id: 'x', goalId: 'a', amount: 500, date: '2026-01-01' },
      { id: 'y', goalId: 'b', amount: 500, date: '2026-01-01' },
      { id: 'z', goalId: 'a', amount: 1.5, date: '2026-01-01' },
      { id: 'w', goalId: 'c', amount: 1000, date: '2026-01-01', step: 0 }
    ],
    celebrated: { a: [25, 33], gone: [50] }
  });
  assert.equal(s.settings.currency, 'EUR');
  assert.equal(s.settings.split, 'needs');
  assert.equal(s.goals.length, 2);
  assert.equal(s.goals[0].currency, 'EUR');
  assert.equal(s.goals[0].due, '');
  assert.equal(s.goals[0].icon, 'piggy');
  assert.equal(s.goals[0].priority, 2);
  assert.equal(s.goals[1].target, 1378000); // a challenge's target comes from its steps
  assert.deepEqual(s.moves.map((m) => m.id), ['x', 'w']);
  assert.equal(s.moves[1].step, 0);
  assert.deepEqual(s.celebrated, { a: [25] });
  assert.deepEqual(C.load(null), C.emptyState());
  C.removeGoal(s, 'a');
  assert.deepEqual(s.moves.map((m) => m.id), ['w']);
});
