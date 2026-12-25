/* Savely core: money, goals, the pace you save at, when you will get there,
   how to split a monthly budget, saving challenges and the numbers behind the stats.
   No access to the page, so it can be tested in Node.
   Amounts are whole cents (or centimes) everywhere, so sums never drift. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SavelyCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DAY = 86400000;
  var MONTH_DAYS = 30.436875; // average month length in days

  var CURRENCIES = ['DZD', 'EUR', 'USD', 'GBP', 'MAD', 'TND', 'EGP', 'SAR', 'AED', 'QAR', 'TRY', 'CAD', 'CHF'];
  // Digits shown after the decimal point. DZD is written in whole dinars in everyday life.
  var DECIMALS = { DZD: 0, EGP: 2, MAD: 2, TND: 3, SAR: 2, AED: 2, QAR: 2, TRY: 2, CAD: 2, CHF: 2, EUR: 2, USD: 2, GBP: 2 };
  var COLOURS = ['teal', 'gold', 'coral', 'plum', 'sky', 'leaf', 'rose', 'slate'];
  var ICONS = ['piggy', 'shield', 'plane', 'home', 'car', 'phone', 'laptop', 'ring', 'school', 'gift', 'kaaba', 'baby', 'heart', 'star'];
  var SPLITS = ['needs', 'priority', 'even'];
  var KINDS = ['goal', 'weeks52', 'envelopes'];
  var MILESTONES = [25, 50, 75, 100];

  // Ready-made goals. months: a sensible time to reach it.
  var TEMPLATES = [
    { key: 'emergency', icon: 'shield', colour: 'teal', months: 12, priority: 3 },
    { key: 'trip', icon: 'plane', colour: 'sky', months: 6, priority: 2 },
    { key: 'phone', icon: 'phone', colour: 'plum', months: 4, priority: 1 },
    { key: 'laptop', icon: 'laptop', colour: 'slate', months: 6, priority: 2 },
    { key: 'car', icon: 'car', colour: 'coral', months: 24, priority: 2 },
    { key: 'home', icon: 'home', colour: 'leaf', months: 60, priority: 3 },
    { key: 'wedding', icon: 'ring', colour: 'rose', months: 18, priority: 3 },
    { key: 'umrah', icon: 'kaaba', colour: 'gold', months: 12, priority: 2 },
    { key: 'studies', icon: 'school', colour: 'sky', months: 9, priority: 2 },
    { key: 'gifts', icon: 'gift', colour: 'coral', months: 3, priority: 1 }
  ];

  /* ---------- Dates ---------- */

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function toDays(d) { var p = d.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / DAY); }
  function fromDays(n) { var x = new Date(n * DAY); return x.getUTCFullYear() + '-' + pad(x.getUTCMonth() + 1) + '-' + pad(x.getUTCDate()); }
  function addDays(d, n) { return fromDays(toDays(d) + n); }
  function diffDays(a, b) { return toDays(b) - toDays(a); }
  function isISO(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    return fromDays(toDays(s)) === s;
  }
  function localToday() { var x = new Date(); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()); }
  function monthOf(d) { return d.slice(0, 7); }
  function daysInMonth(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
  // The same day n months later, kept inside shorter months (Jan 31 + 1 month = Feb 28).
  function addMonths(d, n) {
    var p = d.split('-'), y = +p[0], m = +p[1] - 1 + n;
    y += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
    return y + '-' + pad(m + 1) + '-' + pad(Math.min(+p[2], daysInMonth(y, m + 1)));
  }
  function shiftMonth(ym, n) { return addMonths(ym + '-01', n).slice(0, 7); }

  /* ---------- Money ---------- */

  function decimals(cur) { return cur in DECIMALS ? DECIMALS[cur] : 2; }

  // Reads what people type: "1 500", "1,500.50", "1.500,50", "١٥٠٠٫٥", "2k". Returns cents, or NaN.
  function parseAmount(text) {
    if (typeof text === 'number') return isFinite(text) ? Math.round(text * 100) : NaN;
    var s = String(text == null ? '' : text).trim();
    s = s.replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); })
      .replace(/\u066B/g, '.').replace(/\u066C/g, ',');
    s = s.replace(/[\s\u00A0\u202F'’]/g, '').replace(/[^\d.,kKmM-]/g, '');
    if (!s) return NaN;
    var mult = 1;
    if (/[kK]$/.test(s)) { mult = 1000; s = s.slice(0, -1); }
    else if (/[mM]$/.test(s)) { mult = 1000000; s = s.slice(0, -1); }
    if (!/^-?[\d.,]+$/.test(s)) return NaN;
    var lastDot = s.lastIndexOf('.'), lastComma = s.lastIndexOf(',');
    var dec = -1;
    if (lastDot >= 0 && lastComma >= 0) dec = Math.max(lastDot, lastComma);
    else {
      var sep = lastDot >= 0 ? '.' : lastComma >= 0 ? ',' : '';
      if (sep) {
        var parts = s.split(sep);
        // One separator followed by exactly 3 digits is a thousands mark ("1,500"), otherwise a decimal point.
        if (parts.length === 2 && parts[1].length !== 3) dec = s.lastIndexOf(sep);
        else if (parts.length === 2 && parts[0].replace('-', '') === '0') dec = s.lastIndexOf(sep);
      }
    }
    if (dec >= 0 && s.split(s[dec]).length > 2) return NaN; // the decimal mark can only appear once
    var whole = dec >= 0 ? s.slice(0, dec) : s, frac = dec >= 0 ? s.slice(dec + 1) : '';
    whole = whole.replace(/[.,]/g, '');
    if (/[.,]/.test(frac)) return NaN;
    var n = parseFloat((whole || '0') + '.' + (frac || '0'));
    if (!isFinite(n)) return NaN;
    return Math.round(n * mult * 100);
  }

  // Cents as a plain number for an input box, in the currency's usual digits.
  function toInput(cents, cur) {
    var d = decimals(cur);
    var v = cents / 100;
    return d === 0 ? String(Math.round(v)) : v.toFixed(d).replace(/\.?0+$/, '');
  }

  /* ---------- Goals and money in and out ---------- */

  function byId(state, id) { for (var i = 0; i < state.goals.length; i++) if (state.goals[i].id === id) return state.goals[i]; return null; }
  function movesFor(state, goalId) {
    return state.moves.filter(function (m) { return m.goalId === goalId; })
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : (a.at || 0) - (b.at || 0); });
  }
  function saved(state, goalId, upTo) {
    var sum = 0;
    for (var i = 0; i < state.moves.length; i++) {
      var m = state.moves[i];
      if (m.goalId === goalId && (!upTo || m.date <= upTo)) sum += m.amount;
    }
    return sum;
  }
  function progress(state, g) { return g.target > 0 ? Math.max(0, Math.min(1, saved(state, g.id) / g.target)) : 0; }

  var seq = 0;
  function uid() { return Date.now().toString(36) + (seq++).toString(36) + Math.random().toString(36).slice(2, 6); }

  // Adds money (amount > 0) or takes it out (amount < 0). Taking out more than is there is refused.
  function addMove(state, goalId, amount, date, note, extra) {
    if (!byId(state, goalId)) return { error: 'noGoal' };
    if (!amount || !isFinite(amount) || Math.round(amount) !== amount) return { error: 'badAmount' };
    if (!isISO(date)) return { error: 'badDate' };
    if (amount < 0 && saved(state, goalId) + amount < 0) return { error: 'tooMuch' };
    var m = { id: uid(), goalId: goalId, amount: amount, date: date, note: note || '', at: Date.now() };
    if (extra) for (var k in extra) m[k] = extra[k];
    state.moves.push(m);
    return { move: m };
  }

  /* ---------- How a goal is going ---------- */

  function startOf(state, g) {
    var first = movesFor(state, g.id)[0];
    var s = g.created || (first && first.date);
    if (first && first.date < s) s = first.date;
    return s;
  }

  // What it takes to get there by the date: per day, week and month (rounded up to the cent).
  function needed(state, g, today) {
    var have = saved(state, g.id);
    var left = Math.max(0, g.target - have);
    var out = { saved: have, left: left, days: null, perDay: 0, perWeek: 0, perMonth: 0, late: false };
    if (!left || !g.due) return out;
    var days = diffDays(today, g.due);
    out.days = days;
    if (days <= 0) { out.late = true; out.perDay = out.perWeek = out.perMonth = left; return out; }
    out.perDay = Math.ceil(left / days);
    out.perWeek = days <= 7 ? left : Math.ceil(left / (days / 7));
    out.perMonth = days <= MONTH_DAYS ? left : Math.ceil(left / (days / MONTH_DAYS));
    return out;
  }

  // Net saved per month, measured over the last `window` days (or since the goal began, if newer).
  function pace(state, g, today, window) {
    window = window || 90;
    var from = addDays(today, -window + 1);
    var start = startOf(state, g);
    if (start && start > from) from = start;
    var span = diffDays(from, today) + 1;
    if (span < 1) return 0;
    var net = 0, any = false;
    state.moves.forEach(function (m) {
      if (m.goalId === g.id && m.date >= from && m.date <= today && !m.opening) { net += m.amount; any = true; }
    });
    if (!any) return 0;
    span = Math.max(span, 14); // a single deposit on day one is not a monthly pace
    return Math.round(net / span * MONTH_DAYS);
  }

  // The day the goal is reached when saving `perMonth` a month from today. null if never.
  function finishDate(left, perMonth, today) {
    if (left <= 0) return today;
    if (!(perMonth > 0)) return null;
    var days = Math.ceil(left / perMonth * MONTH_DAYS);
    if (days > 365 * 100) return null;
    return addDays(today, days);
  }

  function forecast(state, g, today) {
    return finishDate(Math.max(0, g.target - saved(state, g.id)), pace(state, g, today), today);
  }

  // done, noDate, late, notStarted, ahead, onTrack, behind.
  // Compares what you have with a steady plan from the start to the target date.
  function status(state, g, today) {
    var have = saved(state, g.id);
    if (g.target > 0 && have >= g.target) return { key: 'done', expected: g.target, saved: have };
    if (!g.due) return { key: have > 0 ? 'noDate' : 'notStarted', expected: null, saved: have };
    if (g.due < today) return { key: 'late', expected: g.target, saved: have };
    var start = startOf(state, g) || today;
    var total = diffDays(start, g.due);
    var gone = diffDays(start, today);
    if (total <= 0) return { key: 'behind', expected: g.target, saved: have };
    var opening = 0;
    movesFor(state, g.id).forEach(function (m) { if (m.opening) opening += m.amount; });
    var expected = Math.round(opening + (g.target - opening) * Math.max(0, gone) / total);
    if (g.kind === 'weeks52') {
      // Weeks grow, so the plan is every week before this one done, not a straight line.
      var steps = weeks52(g.base, g.reverse), wk = weekNumber(g, today);
      expected = 0;
      for (var i = 0; i < wk - 1; i++) expected += steps[i];
    }
    if (have <= 0 && gone < 7) return { key: 'notStarted', expected: expected, saved: have };
    var diff = have - expected;
    var key = diff >= g.target * 0.05 ? 'ahead' : diff >= -g.target * 0.02 ? 'onTrack' : 'behind';
    return { key: key, expected: expected, saved: have };
  }

  // Milestones (25, 50, 75, 100 %) passed when the saved amount goes from `before` to `after`.
  function milestonesCrossed(before, after, target) {
    if (!(target > 0) || after <= before) return [];
    return MILESTONES.filter(function (p) { var at = target * p / 100; return before < at && after >= at; });
  }

  // Saved amount at the end of each step from the start until today, for a chart.
  function series(state, g, today, points) {
    points = points || 24;
    var start = startOf(state, g) || today;
    var end = today;
    if (start > end) start = end;
    var span = Math.max(1, diffDays(start, end));
    var out = [];
    var moves = movesFor(state, g.id);
    for (var i = 0; i <= points; i++) {
      var d = addDays(start, Math.round(span * i / points));
      if (out.length && out[out.length - 1].date === d) continue;
      var sum = 0;
      for (var j = 0; j < moves.length && moves[j].date <= d; j++) sum += moves[j].amount;
      out.push({ date: d, saved: sum });
    }
    return out;
  }

  /* ---------- Splitting a monthly budget ---------- */

  // Shares `budget` in proportion to weights, never giving a goal more than it can take,
  // passing what is left over to the others. Whole cents; the result never exceeds the budget.
  function fill(items, budget) {
    var give = {};
    items.forEach(function (x) { give[x.id] = 0; });
    var open = items.filter(function (x) { return x.cap > 0 && x.weight > 0; });
    var left = budget;
    var guard = 0;
    while (left > 0 && open.length && guard++ < 100) {
      var wsum = open.reduce(function (s, x) { return s + x.weight; }, 0);
      var spent = 0;
      var next = [];
      open.forEach(function (x) {
        var share = Math.floor(left * x.weight / wsum);
        var room = x.cap - give[x.id];
        var g = Math.min(share, room);
        give[x.id] += g; spent += g;
        if (give[x.id] < x.cap) next.push(x);
      });
      if (spent === 0) {
        // Shares rounded down to nothing: hand out the last cents one by one.
        for (var i = 0; i < next.length && left - spent > 0; i++) { give[next[i].id] += 1; spent += 1; }
        next = next.filter(function (x) { return give[x.id] < x.cap; });
      }
      left -= spent;
      open = next;
    }
    return give;
  }

  // mode "needs": goals with a date get what they need this month, earliest date first;
  //   anything left goes to every unfinished goal, weighted by priority.
  // mode "priority": shared by priority (high counts 4, normal 2, low 1).
  // mode "even": shared equally.
  // Only goals in `currency` take part; challenges count with what is left of them.
  function allocate(state, budget, mode, today, currency) {
    var goals = state.goals.filter(function (g) {
      return !g.archived && g.currency === currency && saved(state, g.id) < g.target;
    });
    var info = goals.map(function (g) {
      var n = needed(state, g, today);
      return { id: g.id, g: g, left: n.left, need: n.perMonth, due: g.due || '', weight: [0, 1, 2, 4][g.priority || 2] };
    });
    var give = {};
    info.forEach(function (x) { give[x.id] = 0; });
    var left = Math.max(0, Math.floor(budget || 0));
    var needTotal = 0, needCovered = 0;
    if (mode === 'needs') {
      info.filter(function (x) { return x.due; }).sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : b.weight - a.weight; })
        .forEach(function (x) {
          needTotal += x.need;
          var g = Math.min(x.need, left);
          give[x.id] = g; left -= g; needCovered += g;
        });
    }
    var weighted = fill(info.map(function (x) {
      return { id: x.id, cap: x.left - give[x.id], weight: mode === 'even' ? 1 : x.weight };
    }), left);
    info.forEach(function (x) { give[x.id] += weighted[x.id]; left -= weighted[x.id]; });
    if (mode !== 'needs') info.forEach(function (x) { if (x.due) { needTotal += x.need; needCovered += Math.min(x.need, give[x.id]); } });
    return {
      rows: info.map(function (x) { return { goalId: x.id, amount: give[x.id], need: x.need, left: x.left }; }),
      unused: left,
      shortfall: Math.max(0, needTotal - needCovered),
      needTotal: needTotal
    };
  }

  /* ---------- Saving challenges ---------- */

  // 52-week challenge: week n saves n x base (or the other way round, biggest first).
  function weeks52(base, reverse) {
    var out = [];
    for (var i = 1; i <= 52; i++) out.push(base * (reverse ? 53 - i : i));
    return out;
  }

  // A small seeded random number generator, so the same seed always shuffles the same way.
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Envelope challenge: envelopes 1..n each hold n x base, opened in a shuffled order.
  function envelopes(base, n, seed) {
    n = n || 100;
    var list = [];
    for (var i = 1; i <= n; i++) list.push(base * i);
    var r = rng(seed || 1);
    for (var j = list.length - 1; j > 0; j--) {
      var k = Math.floor(r() * (j + 1));
      var tmp = list[j]; list[j] = list[k]; list[k] = tmp;
    }
    return list;
  }

  function challengeSteps(g) {
    if (g.kind === 'weeks52') return weeks52(g.base, g.reverse);
    if (g.kind === 'envelopes') return envelopes(g.base, g.count || 100, g.seed);
    return [];
  }
  function challengeTotal(kind, base, count) {
    if (kind === 'weeks52') return base * 1378;
    if (kind === 'envelopes') { var n = count || 100; return base * n * (n + 1) / 2; }
    return 0;
  }
  function ticked(state, g) {
    var on = {};
    state.moves.forEach(function (m) { if (m.goalId === g.id && typeof m.step === 'number') on[m.step] = m.id; });
    return on;
  }
  // Ticks step i of a challenge (adds its money) or unticks it (removes that money).
  function toggleStep(state, g, i, date) {
    var on = ticked(state, g);
    if (on[i] !== undefined) {
      state.moves = state.moves.filter(function (m) { return m.id !== on[i]; });
      return { removed: true };
    }
    var steps = challengeSteps(g);
    if (i < 0 || i >= steps.length) return { error: 'badStep' };
    return addMove(state, g.id, steps[i], date, '', { step: i });
  }
  // The next step to do: for weeks, the week we are in (counted from the start), else the first not done.
  function nextStep(state, g, today) {
    var on = ticked(state, g);
    var steps = challengeSteps(g);
    for (var i = 0; i < steps.length; i++) if (on[i] === undefined) return i;
    return -1;
  }
  function weekNumber(g, today) {
    var start = g.created || today;
    return Math.min(52, Math.max(1, Math.floor(diffDays(start, today) / 7) + 1));
  }

  /* ---------- Stats ---------- */

  // In, out and net for each of the last `n` months, in one currency.
  function monthly(state, today, n, currency) {
    var cur = {};
    state.goals.forEach(function (g) { cur[g.id] = g.currency; });
    var months = [];
    for (var i = n - 1; i >= 0; i--) months.push({ month: shiftMonth(monthOf(today), -i), in: 0, out: 0, net: 0 });
    var at = {};
    months.forEach(function (m, i) { at[m.month] = i; });
    state.moves.forEach(function (m) {
      if (cur[m.goalId] !== currency || m.opening) return;
      var i = at[monthOf(m.date)];
      if (i === undefined) return;
      if (m.amount > 0) months[i].in += m.amount; else months[i].out -= m.amount;
      months[i].net += m.amount;
    });
    return months;
  }

  // Months in a row (ending this month, or last month if this one has nothing yet) with more put in than taken out.
  function streak(state, today) {
    var net = {};
    state.moves.forEach(function (m) { if (!m.opening) net[monthOf(m.date)] = (net[monthOf(m.date)] || 0) + m.amount; });
    var m = monthOf(today);
    if (!(net[m] > 0)) m = shiftMonth(m, -1);
    var n = 0;
    while (net[m] > 0 && n < 1200) { n++; m = shiftMonth(m, -1); }
    return n;
  }

  // Saved, target and what is left, per currency. Archived goals count only when `all` is set.
  function totals(state, all) {
    var out = {};
    state.goals.forEach(function (g) {
      if (g.archived && !all) return;
      var t = out[g.currency] || (out[g.currency] = { currency: g.currency, saved: 0, target: 0, goals: 0, done: 0 });
      var s = saved(state, g.id);
      t.saved += s; t.target += g.target; t.goals++;
      if (s >= g.target) t.done++;
    });
    return Object.keys(out).map(function (k) { return out[k]; }).sort(function (a, b) { return b.target - a.target; });
  }

  // The history as CSV, for a spreadsheet.
  function toCSV(state, nameOf) {
    var q = function (v) { v = String(v == null ? '' : v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var rows = [['date', 'goal', 'amount', 'currency', 'note'].join(',')];
    state.moves.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }).forEach(function (m) {
      var g = byId(state, m.goalId);
      if (!g) return;
      rows.push([m.date, q(nameOf(g)), (m.amount / 100).toFixed(2), g.currency, q(m.note)].join(','));
    });
    return rows.join('\n') + '\n';
  }

  /* ---------- State ---------- */

  function emptyState() {
    return { version: 1, goals: [], moves: [], celebrated: {}, settings: { currency: 'DZD', budget: 0, split: 'needs' } };
  }

  // Makes saved data safe to use, whatever version or hand edits it went through.
  function load(raw) {
    var s = emptyState();
    if (!raw || typeof raw !== 'object') return s;
    var st = raw.settings || {};
    if (CURRENCIES.indexOf(st.currency) >= 0) s.settings.currency = st.currency;
    if (st.budget > 0) s.settings.budget = Math.round(st.budget);
    if (SPLITS.indexOf(st.split) >= 0) s.settings.split = st.split;
    var ids = {};
    (Array.isArray(raw.goals) ? raw.goals : []).forEach(function (g) {
      if (!g || typeof g !== 'object' || !g.id || ids[g.id]) return;
      var kind = KINDS.indexOf(g.kind) >= 0 ? g.kind : 'goal';
      var base = Math.max(0, Math.round(+g.base || 0));
      var target = kind === 'goal' ? Math.round(+g.target || 0) : challengeTotal(kind, base, g.count);
      if (!(target > 0)) return;
      ids[g.id] = true;
      var out = {
        id: String(g.id), name: String(g.name || '').slice(0, 80), kind: kind, target: target,
        currency: CURRENCIES.indexOf(g.currency) >= 0 ? g.currency : s.settings.currency,
        due: isISO(g.due) ? g.due : '', created: isISO(g.created) ? g.created : '',
        icon: ICONS.indexOf(g.icon) >= 0 ? g.icon : 'piggy', colour: COLOURS.indexOf(g.colour) >= 0 ? g.colour : 'teal',
        priority: [1, 2, 3].indexOf(g.priority) >= 0 ? g.priority : 2, notes: String(g.notes || '').slice(0, 1000), archived: !!g.archived
      };
      if (kind !== 'goal') { out.base = base; out.reverse = !!g.reverse; out.count = g.count > 0 ? Math.round(g.count) : 100; out.seed = g.seed >>> 0 || 1; }
      s.goals.push(out);
    });
    (Array.isArray(raw.moves) ? raw.moves : []).forEach(function (m) {
      if (!m || !ids[m.goalId] || !isISO(m.date) || !m.amount || Math.round(m.amount) !== m.amount) return;
      var out = { id: String(m.id || uid()), goalId: m.goalId, amount: m.amount, date: m.date, note: String(m.note || '').slice(0, 200), at: +m.at || 0 };
      if (typeof m.step === 'number') out.step = m.step;
      if (m.opening) out.opening = true;
      s.moves.push(out);
    });
    if (raw.celebrated && typeof raw.celebrated === 'object') {
      Object.keys(raw.celebrated).forEach(function (k) { if (ids[k] && Array.isArray(raw.celebrated[k])) s.celebrated[k] = raw.celebrated[k].filter(function (p) { return MILESTONES.indexOf(p) >= 0; }); });
    }
    return s;
  }

  function removeGoal(state, id) {
    state.goals = state.goals.filter(function (g) { return g.id !== id; });
    state.moves = state.moves.filter(function (m) { return m.goalId !== id; });
    delete state.celebrated[id];
  }

  return {
    CURRENCIES: CURRENCIES, COLOURS: COLOURS, ICONS: ICONS, SPLITS: SPLITS, KINDS: KINDS, TEMPLATES: TEMPLATES, MILESTONES: MILESTONES,
    toDays: toDays, fromDays: fromDays, addDays: addDays, diffDays: diffDays, isISO: isISO, localToday: localToday,
    monthOf: monthOf, addMonths: addMonths, shiftMonth: shiftMonth, daysInMonth: daysInMonth,
    decimals: decimals, parseAmount: parseAmount, toInput: toInput,
    byId: byId, movesFor: movesFor, saved: saved, progress: progress, uid: uid, addMove: addMove,
    startOf: startOf, needed: needed, pace: pace, finishDate: finishDate, forecast: forecast, status: status,
    milestonesCrossed: milestonesCrossed, series: series, fill: fill, allocate: allocate,
    weeks52: weeks52, envelopes: envelopes, challengeSteps: challengeSteps, challengeTotal: challengeTotal,
    ticked: ticked, toggleStep: toggleStep, nextStep: nextStep, weekNumber: weekNumber,
    monthly: monthly, streak: streak, totals: totals, toCSV: toCSV, emptyState: emptyState, load: load, removeGoal: removeGoal
  };
});
