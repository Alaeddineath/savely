/* Savely: the page. Reads and draws state, handles forms and undo. */
(function () {
  'use strict';

  var C = window.SavelyCore;
  var I = window.SavelyI18n;
  var DATA_KEY = 'savely.data';
  var PREFS_KEY = 'savely.prefs';

  var state = C.emptyState();
  var prefs = { lang: null, theme: 'system' };
  var lang = 'en';
  var undoStack = [];
  var ui = { showArchived: false, filter: '', whatIf: {} };
  var toastTimer = null;
  var lastFocus = null;

  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };

  function t(key, vars) { return I.t(lang, key, vars); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function today() { return C.localToday(); }
  function fld(form, name) { return form.querySelector('[name="' + name + '"]'); }
  function locale() { return I.LANGS[lang].locale; }

  /* ---------- Saving ---------- */

  function save() {
    try { localStorage.setItem(DATA_KEY, JSON.stringify(state)); return true; }
    catch (e) { toast(t('saveFailed')); return false; }
  }
  function savePrefs() { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) {} }

  function loadAll() {
    try { prefs = Object.assign(prefs, JSON.parse(localStorage.getItem(PREFS_KEY) || '{}')); } catch (e) {}
    try { state = C.load(JSON.parse(localStorage.getItem(DATA_KEY) || 'null')); } catch (e) { state = C.emptyState(); }
    lang = I.LANGS[prefs.lang] ? prefs.lang : I.detect(navigator.languages || [navigator.language || 'en']);
  }

  // Every change goes through here, so it can be undone. fn may return a message that replaces the default.
  function change(message, fn) {
    undoStack.push(JSON.stringify(state));
    if (undoStack.length > 30) undoStack.shift();
    var out = fn();
    save();
    render();
    var msg = typeof out === 'string' ? out : message;
    if (msg) toast(msg, true);
  }

  function undo() {
    var prev = undoStack.pop();
    if (!prev) return;
    state = C.load(JSON.parse(prev));
    save();
    render();
    toast(t('undone'));
  }

  /* ---------- Words for things ---------- */

  function fmtMoney(cents, cur) {
    var d = C.decimals(cur);
    try {
      return new Intl.NumberFormat(locale(), { style: 'currency', currency: cur, minimumFractionDigits: d, maximumFractionDigits: d }).format(cents / 100);
    } catch (e) { return (cents / 100).toFixed(d) + ' ' + cur; }
  }
  function fmtPct(f) { try { return new Intl.NumberFormat(locale(), { style: 'percent', maximumFractionDigits: 0 }).format(f); } catch (e) { return Math.round(f * 100) + '%'; } }
  function fmtNum(n) { try { return new Intl.NumberFormat(locale()).format(n); } catch (e) { return String(n); } }
  function fmtDate(d, opts) {
    var p = d.split('-');
    var date = new Date(+p[0], +p[1] - 1, +p[2]);
    try { return new Intl.DateTimeFormat(locale(), opts || { day: 'numeric', month: 'short', year: 'numeric' }).format(date); }
    catch (e) { return d; }
  }
  function fmtLong(d) { return fmtDate(d, { day: 'numeric', month: 'long', year: 'numeric' }); }
  function fmtMonth(ym) { return fmtDate(ym + '-01', { month: 'short' }); }
  function inMonths(from, to) {
    var n = Math.round(C.diffDays(from, to) / 30.436875);
    return n < 1 ? t('underMonth') : t('inMonthsN', { n: n });
  }
  function money(g, cents) { return fmtMoney(cents, g.currency); }

  /* ---------- Drawings ---------- */

  var ICON_PATHS = {
    piggy: '<path d="M5 11.5C5 8.5 7.7 6 11 6h3c2.3 0 4.3 1.2 5.3 3H21v4h-1.5a6 6 0 0 1-2.5 2.8V19h-2.5v-2h-4v2H8v-3.2A5.3 5.3 0 0 1 5 11.5z"/><path d="M10 6.3a2.3 2.3 0 0 1 4 0M3 10.5c0 1 .8 1.5 2 1.5"/><circle cx="16" cy="10.2" r=".6" fill="currentColor"/>',
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    plane: '<path d="M21 4L3 11l6.5 2.5L12 20l3-4.5 4.5 3z"/><path d="M9.5 13.5L21 4"/>',
    home: '<path d="M4 11l8-7 8 7v9h-5v-6h-6v6H4z"/>',
    car: '<path d="M4 16v-4l2-5h12l2 5v4z"/><path d="M4 12h16"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/>',
    phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    laptop: '<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M3 19h18l-1.5-4h-15z"/>',
    ring: '<circle cx="12" cy="15" r="6"/><path d="M9 6l3-3 3 3-3 3z"/>',
    school: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v5"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M3 9h18M12 9v11"/><path d="M12 9c-2-4-6-4-6-1.5S10 9 12 9zm0 0c2-4 6-4 6-1.5S14 9 12 9z"/>',
    kaaba: '<path d="M5 8l7-3 7 3v10l-7 3-7-3z"/><path d="M5 8l7 3 7-3M12 11v10M5 11.5l7 3 7-3"/>',
    baby: '<circle cx="12" cy="10" r="5"/><path d="M10.5 12a2 2 0 0 0 3 0"/><circle cx="10" cy="9.5" r=".6" fill="currentColor"/><circle cx="14" cy="9.5" r=".6" fill="currentColor"/><path d="M7 21c1-3 3-4.5 5-4.5s4 1.5 5 4.5"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.8z"/>'
  };
  function iconSvg(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (ICON_PATHS[name] || ICON_PATHS.piggy) + '</svg>';
  }
  function badge(g, big) { return '<span class="gicon c-' + esc(g.colour) + (big ? ' big' : '') + '">' + iconSvg(g.icon) + '</span>'; }

  function ring(frac, size, label) {
    var r = 42, c = 2 * Math.PI * r;
    var off = c * (1 - Math.max(0, Math.min(1, frac)));
    return '<svg class="ring" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" role="img" aria-label="' + esc(label) + '">' +
      '<circle cx="50" cy="50" r="' + r + '" class="ring-bg"/>' +
      '<circle cx="50" cy="50" r="' + r + '" class="ring-fg" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) + '" transform="rotate(-90 50 50)"/>' +
      '<text x="50" y="56" text-anchor="middle" class="ring-txt">' + esc(fmtPct(frac)) + '</text></svg>';
  }
  function bar(frac, cls) { return '<div class="pbar ' + (cls || '') + '"><span style="width:' + (Math.max(0, Math.min(1, frac)) * 100).toFixed(1) + '%"></span></div>'; }
  function pill(key) { return '<span class="pill s-' + key + '">' + esc(t('status_' + key)) + '</span>'; }

  /* ---------- Rendering ---------- */

  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('/');
    if (parts[0] === 'goal' && parts[1]) return { name: 'goal', id: decodeURIComponent(parts[1]) };
    if (['plan', 'stats'].indexOf(parts[0]) >= 0) return { name: parts[0] };
    return { name: 'goals' };
  }

  function applyLang() {
    var L = I.LANGS[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = L.dir;
    document.title = t('pageTitle');
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-title]').forEach(function (el) { el.title = t(el.getAttribute('data-i18n-title')); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    $('#lang').innerHTML = Object.keys(I.LANGS).map(function (k) {
      return '<option value="' + k + '"' + (k === lang ? ' selected' : '') + '>' + I.LANGS[k].name + '</option>';
    }).join('');
    $('#add-btn span').textContent = t('newGoal');
  }

  function applyTheme() {
    if (prefs.theme === 'light' || prefs.theme === 'dark') document.documentElement.dataset.theme = prefs.theme;
    else delete document.documentElement.dataset.theme;
  }

  function render() {
    var r = route();
    var view = $('#view');
    var active = r.name === 'goal' ? 'goals' : r.name;
    $$('.tabs a').forEach(function (a) {
      var on = a.getAttribute('data-route') === active;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var has = state.goals.length > 0;
    $('#add-btn').hidden = !has || r.name !== 'goals';
    if (!has && r.name !== 'stats') view.innerHTML = renderWelcome();
    else if (r.name === 'goal') view.innerHTML = renderGoal(r.id);
    else if (r.name === 'plan') view.innerHTML = renderPlan();
    else if (r.name === 'stats') view.innerHTML = renderStats();
    else view.innerHTML = renderGoals();
    view.setAttribute('data-view', r.name);
  }

  function renderWelcome() {
    var demo = [{ icon: 'plane', colour: 'sky' }, { icon: 'piggy', colour: 'gold' }, { icon: 'home', colour: 'leaf' }];
    return '<section class="welcome">' +
      '<div class="welcome-art">' + demo.map(function (g, i) { return '<div class="w-coin w' + i + '">' + badge(g, true) + '</div>'; }).join('') + '</div>' +
      '<h1>' + esc(t('welcomeTitle')) + '</h1><p class="lead">' + esc(t('welcomeHint')) + '</p>' +
      '<ul class="pitch">' + [1, 2, 3, 4].map(function (i) { return '<li>' + esc(t('pitch' + i)) + '</li>'; }).join('') + '</ul>' +
      '<div class="row center"><button class="btn primary" data-act="new-goal">' + esc(t('addFirstGoal')) + '</button>' +
      '<button class="btn" data-act="sample">' + esc(t('trySample')) + '</button></div>' +
      '<p class="muted small">' + esc(t('privacyNote')) + '</p></section>';
  }

  function cardFor(g, d) {
    var s = C.saved(state, g.id);
    var st = C.status(state, g, d);
    var n = C.needed(state, g, d);
    var sub;
    if (st.key === 'done') sub = '';
    else if (g.due && !n.late) sub = t('needPerMonth', { amount: money(g, n.perMonth) });
    else sub = t('leftToGo', { amount: money(g, n.left) });
    return '<li><a class="card c-' + esc(g.colour) + '" href="#/goal/' + encodeURIComponent(g.id) + '">' +
      '<div class="card-top">' + badge(g) + '<div class="card-title"><strong>' + esc(g.name) + '</strong>' +
      (g.due ? '<small>' + esc(t('byDate', { date: fmtDate(g.due) })) + '</small>' : g.kind !== 'goal' ? '<small>' + esc(t('kind_' + g.kind)) + '</small>' : '') + '</div>' + pill(st.key) + '</div>' +
      bar(s / g.target, 'c-' + g.colour) +
      '<div class="card-nums"><span>' + esc(t('savedOf', { saved: money(g, s), target: money(g, g.target) })) + '</span><b>' + esc(fmtPct(Math.min(1, s / g.target))) + '</b></div>' +
      (sub ? '<small class="muted">' + esc(sub) + '</small>' : '') + '</a>' +
      (st.key !== 'done' && g.kind === 'goal' && !g.archived ? '<button class="quick" data-act="add" data-id="' + esc(g.id) + '" title="' + esc(t('addMoney')) + '" aria-label="' + esc(t('addMoneyTitle', { name: g.name })) + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>' : '') + '</li>';
  }

  function renderGoals() {
    var d = today();
    var main = state.settings.currency;
    var totals = C.totals(state);
    var month = C.monthly(state, d, 1, main)[0];
    var live = state.goals.filter(function (g) { return !g.archived; });
    var active = live.filter(function (g) { return C.saved(state, g.id) < g.target; })
      .sort(function (a, b) { return (a.due || '9999') < (b.due || '9999') ? -1 : (a.due || '9999') > (b.due || '9999') ? 1 : b.priority - a.priority; });
    var done = live.filter(function (g) { return C.saved(state, g.id) >= g.target; });
    var archived = state.goals.filter(function (g) { return g.archived; });
    var h = '<div class="page-head"><div><h1>' + esc(t('goalsTitle')) + '</h1><p class="muted">' + esc(t('goalsN', { n: live.length })) + '</p></div></div>';
    if (totals.length) {
      h += '<div class="hero-sum">' + totals.map(function (x) {
        return '<div class="sum">' + ring(x.target ? x.saved / x.target : 0, 74, fmtPct(x.target ? x.saved / x.target : 0)) +
          '<div><strong>' + esc(fmtMoney(x.saved, x.currency)) + '</strong><span class="muted">' + esc(t('savedOf', { saved: '', target: fmtMoney(x.target, x.currency) }).trim()) + '</span></div></div>';
      }).join('') + (month.net > 0 ? '<p class="month-note">' + esc(t('savedThisMonth', { amount: fmtMoney(month.net, main) })) + '</p>' : '') + '</div>';
    }
    if (active.length) h += '<h2 class="sec">' + esc(t('activeTitle')) + '</h2><ul class="cards">' + active.map(function (g) { return cardFor(g, d); }).join('') + '</ul>';
    if (done.length) h += '<h2 class="sec">' + esc(t('doneTitle')) + '</h2><ul class="cards">' + done.map(function (g) { return cardFor(g, d); }).join('') + '</ul>';
    if (archived.length) {
      h += '<div class="row actions"><button class="btn link" data-act="toggle-archived">' + esc(t(ui.showArchived ? 'hideArchived' : 'showArchived')) + '</button></div>';
      if (ui.showArchived) h += '<h2 class="sec">' + esc(t('archivedTitle')) + '</h2><ul class="cards dim">' + archived.map(function (g) { return cardFor(g, d); }).join('') + '</ul>';
    }
    return h;
  }

  function lineFor(g, st, n) {
    var k = st.key;
    if (k === 'done' || k === 'noDate') return t('line_' + k);
    if (k === 'late') return t('line_late', { left: money(g, n.left) });
    if (k === 'notStarted') return g.due ? t('line_notStarted', { amount: money(g, n.perMonth) }) : t('line_noDate');
    return t('line_' + k, { expected: money(g, st.expected) });
  }

  function renderGoal(id) {
    var g = C.byId(state, id);
    if (!g) return '<p class="empty"><a href="#/" class="back">' + esc(t('back')) + '</a></p>';
    var d = today();
    var s = C.saved(state, g.id);
    var st = C.status(state, g, d);
    var n = C.needed(state, g, d);
    var frac = s / g.target;
    var isGoal = g.kind === 'goal';
    var h = '<a href="#/" class="back">' + esc(t('back')) + '</a>';
    h += '<section class="ghero c-' + esc(g.colour) + '">' + ring(frac, 132, fmtPct(Math.min(1, frac))) +
      '<div class="ghero-body"><div class="row">' + badge(g) + '<h1>' + esc(g.name) + '</h1>' + pill(st.key) + '</div>' +
      '<p class="big-num">' + esc(money(g, s)) + ' <span class="muted">/ ' + esc(money(g, g.target)) + '</span></p>' +
      '<p class="status-line s-' + st.key + '">' + esc(lineFor(g, st, n)) + '</p>' +
      '<div class="row actions">' +
      (isGoal && !g.archived ? '<button class="btn primary" data-act="add" data-id="' + esc(g.id) + '">' + esc(t('addMoney')) + '</button>' : '') +
      (isGoal && s > 0 && !g.archived ? '<button class="btn" data-act="take" data-id="' + esc(g.id) + '">' + esc(t('takeOut')) + '</button>' : '') +
      '<button class="btn" data-act="edit" data-id="' + esc(g.id) + '">' + esc(t('edit')) + '</button>' +
      '<button class="btn ghost" data-act="share" data-id="' + esc(g.id) + '">' + esc(t('shareProgress')) + '</button></div></div></section>';

    if (!isGoal) h += renderChallenge(g, d);

    if (st.key !== 'done' && g.due && !n.late) {
      h += '<section class="panel"><div class="row between"><h2>' + esc(t('needTitle', { date: fmtLong(g.due) })) + '</h2><span class="muted">' + esc(t('daysLeftN', { n: n.days })) + '</span></div>' +
        '<div class="tiles">' + tile(money(g, n.perMonth), t('perMonth')) + tile(money(g, n.perWeek), t('perWeek')) + tile(money(g, n.perDay), t('perDay')) + '</div></section>';
    }
    if (st.key !== 'done') {
      var p = C.pace(state, g, d);
      var f = C.finishDate(n.left, p, d);
      h += '<section class="panel"><h2>' + esc(t('paceTitle')) + '</h2>';
      if (p > 0) {
        h += '<p>' + esc(t('paceLine', { amount: money(g, p) })) + '</p>';
        if (f) h += '<p class="forecast"><strong>' + esc(t('forecastLine', { date: fmtLong(f), when: inMonths(d, f) })) + '</strong>' +
          (g.due ? ' <span class="' + (f <= g.due ? 'good' : 'late') + '">' + esc(f <= g.due ? t('forecastBefore') : t('forecastAfter', { due: fmtLong(g.due) })) + '</span>' : '') + '</p>';
      } else h += '<p class="muted">' + esc(t('paceNone')) + '</p>';
      if (isGoal) {
        var w = ui.whatIf[g.id];
        if (w === undefined) w = C.toInput(n.perMonth || p || Math.ceil(n.left / 12), g.currency);
        h += '<div class="whatif"><label for="whatif">' + esc(t('whatIfTitle')) + '</label>' +
          '<input id="whatif" inputmode="decimal" autocomplete="off" data-id="' + esc(g.id) + '" value="' + esc(w) + '">' +
          '<span>' + esc(g.currency) + ' ' + esc(t('whatIfLabel')) + '</span></div><p id="whatif-result" class="whatif-result" aria-live="polite">' + esc(whatIfText(g, w)) + '</p>';
      }
      h += '</section>';
    }

    var moves = C.movesFor(state, g.id);
    if (moves.length) h += '<section class="panel"><h2>' + esc(t('chartTitle')) + '</h2>' + goalChart(g, d) + '</section>';
    if (g.notes) h += '<p class="notes">' + esc(g.notes) + '</p>';
    h += '<section class="panel"><h2>' + esc(t('historyTitle')) + '</h2>';
    h += moves.length ? historyList(moves.slice().reverse(), false) : '<p class="muted">' + esc(t('noHistory')) + '</p>';
    h += '</section>';
    h += '<div class="row actions end"><button class="btn" data-act="archive" data-id="' + esc(g.id) + '">' + esc(t(g.archived ? 'unarchive' : 'archive')) + '</button>' +
      '<button class="btn danger" data-act="delete-goal" data-id="' + esc(g.id) + '">' + esc(t('deleteGoal')) + '</button></div>';
    return h;
  }

  function whatIfText(g, value) {
    var per = C.parseAmount(value);
    if (!(per > 0)) return t('whatIfNever');
    var d = today();
    var f = C.finishDate(Math.max(0, g.target - C.saved(state, g.id)), per, d);
    if (!f) return t('whatIfNever');
    return t('whatIfResult', { date: fmtLong(f), when: inMonths(d, f) });
  }

  function renderChallenge(g, d) {
    var steps = C.challengeSteps(g);
    var on = C.ticked(state, g);
    var doneN = Object.keys(on).length;
    var next = C.nextStep(state, g, d);
    var h = '<section class="panel"><div class="row between"><h2>' + esc(t('kind_' + g.kind)) + '</h2><span class="muted">' + esc(t('stepsDone', { done: fmtNum(doneN), total: fmtNum(steps.length) })) + '</span></div>';
    if (g.kind === 'weeks52') {
      var wk = C.weekNumber(g, d);
      h += '<p>' + esc(t('thisWeek', { n: fmtNum(wk), amount: money(g, steps[wk - 1]) })) + '</p>';
    } else if (next >= 0) h += '<p>' + esc(t('nextEnvelope', { amount: money(g, steps[next]) })) + '</p>';
    h += '<p class="hint">' + esc(t('tickHint')) + '</p><ul class="steps ' + g.kind + '">' + steps.map(function (amt, i) {
      var isOn = on[i] !== undefined;
      var label = (g.kind === 'weeks52' ? t('weekN', { n: fmtNum(i + 1) }) + ': ' : '') + money(g, amt);
      return '<li><button class="step' + (isOn ? ' on' : '') + (i === next ? ' next' : '') + '" data-act="step" data-id="' + esc(g.id) + '" data-step="' + i + '" aria-pressed="' + isOn + '" title="' + esc(label) + '" aria-label="' + esc(label) + '">' +
        (g.kind === 'weeks52' ? '<small>' + fmtNum(i + 1) + '</small>' : '') + '<span>' + esc(compact(amt, g.currency)) + '</span></button></li>';
    }).join('') + '</ul></section>';
    return h;
  }

  function compact(cents, cur) {
    try { return new Intl.NumberFormat(locale(), { notation: 'compact', maximumFractionDigits: 1 }).format(cents / 100); }
    catch (e) { return String(Math.round(cents / 100)); }
  }

  function goalChart(g, d) {
    var pts = C.series(state, g, d, 30);
    var W = 480, H = 180, L = 8, R = 8, T = 14, B = 24;
    var max = Math.max(g.target, pts.reduce(function (m, p) { return Math.max(m, p.saved); }, 0)) || 1;
    var x0 = C.toDays(pts[0].date), x1 = C.toDays(pts[pts.length - 1].date);
    var span = Math.max(1, x1 - x0);
    var X = function (date) { return L + (C.toDays(date) - x0) / span * (W - L - R); };
    var Y = function (v) { return T + (1 - v / max) * (H - T - B); };
    var line = pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p.date).toFixed(1) + ' ' + Y(p.saved).toFixed(1); }).join(' ');
    var area = line + ' L' + X(pts[pts.length - 1].date).toFixed(1) + ' ' + Y(0) + ' L' + X(pts[0].date).toFixed(1) + ' ' + Y(0) + 'Z';
    var ty = Y(g.target).toFixed(1);
    return '<svg class="chart c-' + esc(g.colour) + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('chartTitle')) + '">' +
      '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + ty + '" y2="' + ty + '" class="target"/><text x="' + (W - R) + '" y="' + (+ty - 4) + '" text-anchor="end" class="axis">' + esc(t('targetLine')) + '</text>' +
      '<path d="' + area + '" class="area"/><path d="' + line + '" class="line"/>' +
      '<text x="' + L + '" y="' + (H - 6) + '" class="axis">' + esc(fmtDate(pts[0].date)) + '</text>' +
      '<text x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end" class="axis">' + esc(fmtDate(pts[pts.length - 1].date)) + '</text></svg>';
  }

  function historyList(moves, showGoal) {
    return '<ul class="history">' + moves.map(function (m) {
      var g = C.byId(state, m.goalId);
      var what = m.opening ? t('opening') : m.note || (typeof m.step === 'number' && g.kind === 'weeks52' ? t('weekN', { n: fmtNum(m.step + 1) }) : '');
      return '<li><span class="when">' + esc(fmtDate(m.date)) + '</span>' +
        '<span class="what">' + (showGoal ? '<a href="#/goal/' + encodeURIComponent(g.id) + '">' + esc(g.name) + '</a>' : '') + (what ? '<small>' + esc(what) + '</small>' : '') + '</span>' +
        '<span class="amt ' + (m.amount < 0 ? 'out' : 'in') + '">' + (m.amount > 0 ? '+' : '') + esc(money(g, m.amount)) + '</span>' +
        '<button class="icon-btn small" data-act="del-move" data-move="' + esc(m.id) + '" title="' + esc(t('deleteEntry')) + '" aria-label="' + esc(t('deleteEntry')) + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></li>';
    }).join('') + '</ul>';
  }

  function tile(value, label) { return '<div class="tile"><strong>' + esc(value) + '</strong><span>' + esc(label) + '</span></div>'; }

  function renderPlan() {
    var d = today();
    var cur = state.settings.currency;
    var mode = state.settings.split;
    var budget = state.settings.budget;
    var h = '<div class="page-head"><div><h1>' + esc(t('planTitle')) + '</h1><p class="muted">' + esc(t('planHint')) + '</p></div></div>';
    h += '<section class="panel plan-form"><div class="budget"><label for="budget">' + esc(t('budget')) + '</label>' +
      '<input id="budget" inputmode="decimal" autocomplete="off" value="' + esc(budget ? C.toInput(budget, cur) : '') + '" placeholder="0">' +
      '<span class="cur">' + esc(cur) + '</span></div>' +
      '<fieldset><legend>' + esc(t('splitLabel')) + '</legend><div class="seg" role="radiogroup">' + C.SPLITS.map(function (k) {
        return '<label><input type="radio" name="split" value="' + k + '"' + (k === mode ? ' checked' : '') + '><span>' + esc(t('split_' + k)) + '</span></label>';
      }).join('') + '</div></fieldset><p class="hint">' + esc(t('splitHint_' + mode)) + '</p></section>';

    var r = C.allocate(state, budget, mode, d, cur);
    if (!r.rows.length) h += '<p class="empty">' + esc(t('planEmpty', { currency: cur })) + '</p>';
    else if (!budget) h += '<p class="empty">' + esc(t('noBudget')) + '</p>';
    else {
      var maxAmt = r.rows.reduce(function (m, x) { return Math.max(m, x.amount, x.need); }, 1);
      h += '<ul class="alloc">' + r.rows.map(function (x) {
        var g = C.byId(state, x.goalId);
        return '<li class="c-' + esc(g.colour) + '">' + badge(g) + '<a href="#/goal/' + encodeURIComponent(g.id) + '" class="alloc-name"><strong>' + esc(g.name) + '</strong>' +
          (x.need ? '<small class="' + (x.amount < x.need ? 'late' : 'muted') + '">' + esc(t('planNeed', { amount: money(g, x.need) })) + '</small>' : '<small class="muted">' + esc(t('leftToGo', { amount: money(g, x.left) })) + '</small>') + '</a>' +
          bar(x.amount / maxAmt, 'c-' + g.colour) + '<b>' + esc(money(g, x.amount)) + '</b></li>';
      }).join('') + '</ul>';
      if (r.shortfall > 0) h += '<p class="warn">' + esc(t('planShort', { amount: fmtMoney(r.shortfall, cur) })) + '</p>';
      else if (r.needTotal > 0) h += '<p class="good">' + esc(t('planCovered')) + '</p>';
      if (r.unused > 0) h += '<p class="muted">' + esc(t('planUnused', { amount: fmtMoney(r.unused, cur) })) + '</p>';
      if (budget - r.unused > 0) h += '<div class="row actions"><button class="btn primary" data-act="apply-plan">' + esc(t('applyPlan')) + '</button></div>';
    }
    var others = {};
    state.goals.forEach(function (g) { if (!g.archived && g.currency !== cur && C.saved(state, g.id) < g.target) others[g.currency] = true; });
    if (Object.keys(others).length) h += '<p class="hint">' + esc(t('otherCurrencies', { list: Object.keys(others).join(', ') })) + '</p>';

    var dated = state.goals.filter(function (g) { return !g.archived && g.due && C.saved(state, g.id) < g.target; })
      .sort(function (a, b) { return a.due < b.due ? -1 : 1; });
    h += '<h2 class="sec">' + esc(t('upcomingTitle')) + '</h2>';
    h += dated.length ? '<ul class="upcoming">' + dated.map(function (g) {
      var n = C.needed(state, g, d);
      return '<li><a href="#/goal/' + encodeURIComponent(g.id) + '">' + badge(g) + '<strong>' + esc(g.name) + '</strong></a><span>' + esc(fmtDate(g.due)) + '</span>' +
        '<span class="muted">' + esc(n.late ? t('status_late') : t('daysLeftN', { n: n.days })) + '</span></li>';
    }).join('') + '</ul>' : '<p class="muted">' + esc(t('noUpcoming')) + '</p>';
    return h;
  }

  function renderStats() {
    var d = today();
    var cur = state.settings.currency;
    var totals = C.totals(state, true);
    var mainTotal = totals.filter(function (x) { return x.currency === cur; })[0] || { saved: 0 };
    var months = C.monthly(state, d, 12, cur);
    var doneN = state.goals.filter(function (g) { return C.saved(state, g.id) >= g.target; }).length;
    var streak = C.streak(state, d);
    var h = '<div class="page-head"><h1>' + esc(t('statsTitle')) + '</h1></div>';
    h += '<div class="tiles">' + tile(fmtMoney(mainTotal.saved, cur), t('tileSaved', { currency: cur })) +
      tile(fmtMoney(months[11].net, cur), t('tileMonth')) + tile(fmtNum(streak), t('streakN', { n: streak })) + tile(fmtNum(doneN), t('tileDone')) + '</div>';
    totals.filter(function (x) { return x.currency !== cur; }).forEach(function (x) {
      h += '<p class="muted small other-cur">' + esc(t('tileSaved', { currency: x.currency })) + ': ' + esc(fmtMoney(x.saved, x.currency)) + '</p>';
    });
    h += '<section class="panel"><h2>' + esc(t('monthsChart')) + ' <span class="muted small">(' + esc(cur) + ')</span></h2>' + monthsChart(months) +
      '<div class="legend"><span><i class="k-in"></i>' + esc(t('inLabel')) + '</span><span><i class="k-out"></i>' + esc(t('outLabel')) + '</span></div></section>';
    var moves = state.moves.filter(function (m) { return !ui.filter || m.goalId === ui.filter; })
      .sort(function (a, b) { return a.date > b.date ? -1 : a.date < b.date ? 1 : (b.at || 0) - (a.at || 0); });
    h += '<section class="panel"><div class="row between"><h2>' + esc(t('allEntries')) + '</h2>' +
      '<div class="row"><label class="sr" for="filter">' + esc(t('filterAll')) + '</label><select id="filter" class="lang-select"><option value="">' + esc(t('filterAll')) + '</option>' +
      state.goals.map(function (g) { return '<option value="' + esc(g.id) + '"' + (ui.filter === g.id ? ' selected' : '') + '>' + esc(g.name) + '</option>'; }).join('') + '</select>' +
      (state.moves.length ? '<button class="btn small" data-act="csv">' + esc(t('exportCSV')) + '</button>' : '') + '</div></div>';
    h += moves.length ? historyList(moves.slice(0, 200), true) : '<p class="muted">' + esc(t('noEntries')) + '</p>';
    return h + '</section>';
  }

  function monthsChart(months) {
    var W = 520, H = 180, B = 22, T = 10;
    var max = months.reduce(function (m, x) { return Math.max(m, x.in, x.out); }, 0) || 1;
    var bw = (W - 16) / months.length;
    var parts = months.map(function (x, i) {
      var cx = 8 + i * bw;
      var hi = (x.in / max) * (H - B - T), ho = (x.out / max) * (H - B - T);
      return '<rect x="' + (cx + bw * 0.14).toFixed(1) + '" y="' + (H - B - hi).toFixed(1) + '" width="' + (bw * 0.34).toFixed(1) + '" height="' + hi.toFixed(1) + '" rx="3" class="b-in"/>' +
        '<rect x="' + (cx + bw * 0.52).toFixed(1) + '" y="' + (H - B - ho).toFixed(1) + '" width="' + (bw * 0.34).toFixed(1) + '" height="' + ho.toFixed(1) + '" rx="3" class="b-out"/>' +
        '<text x="' + (cx + bw / 2).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" class="axis">' + esc(fmtMonth(x.month)) + '</text>';
    }).join('');
    return '<svg class="chart wide" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('monthsChart')) + '"><line x1="8" x2="' + (W - 8) + '" y1="' + (H - B) + '" y2="' + (H - B) + '" class="base"/>' + parts + '</svg>';
  }

  /* ---------- Dialogs ---------- */

  function openDialog(title, body, onOpen) {
    lastFocus = document.activeElement;
    $('#dialog-title').textContent = title;
    $('#dialog-body').innerHTML = body;
    $('#dialog').hidden = false;
    $('#backdrop').hidden = false;
    document.body.classList.add('locked');
    if (onOpen) onOpen($('#dialog-body'));
    var first = $('#dialog-body [autofocus]') || $('#dialog-body input, #dialog-body select, #dialog-body textarea, #dialog-body button');
    (first || $('#dialog-x')).focus();
  }
  function closeDialog() {
    $('#dialog').hidden = true;
    $('#backdrop').hidden = true;
    document.body.classList.remove('locked');
    if (lastFocus && document.body.contains(lastFocus)) lastFocus.focus();
  }
  function confirmDialog(title, hint, okLabel, onOk) {
    openDialog(title, '<p class="muted">' + esc(hint) + '</p><div class="row end"><button class="btn" data-act="close">' + esc(t('cancel')) + '</button>' +
      '<button class="btn danger" id="confirm-ok">' + esc(okLabel) + '</button></div>', function (body) {
      $('#confirm-ok', body).addEventListener('click', function () { closeDialog(); onOk(); });
    });
  }

  function radios(name, values, cur, label) {
    return '<div class="seg" role="radiogroup">' + values.map(function (v) {
      return '<label><input type="radio" name="' + name + '" value="' + v + '"' + (String(v) === String(cur) ? ' checked' : '') + '><span>' + esc(label(v)) + '</span></label>';
    }).join('') + '</div>';
  }

  function goalForm(g) {
    var isNew = !g;
    var d = today();
    g = g || { name: '', kind: 'goal', target: 0, currency: state.settings.currency, due: '', icon: 'piggy', colour: C.COLOURS[Math.floor(Math.random() * C.COLOURS.length)], priority: 2, notes: '', base: 10000, reverse: false };
    var hasTicks = g.kind !== 'goal' && Object.keys(C.ticked(state, g)).length > 0;
    var body = '<form id="goal-form" novalidate>';
    if (isNew) {
      body += '<fieldset><legend>' + esc(t('startFrom')) + '</legend><div class="chips tpl">' +
        '<button type="button" class="chip on" data-tpl="">' + esc(t('blankGoal')) + '</button>' +
        C.TEMPLATES.map(function (x) { return '<button type="button" class="chip" data-tpl="' + x.key + '">' + iconSvg(x.icon) + esc(t('tpl_' + x.key)) + '</button>'; }).join('') +
        '<button type="button" class="chip" data-tpl="weeks52">' + iconSvg('star') + esc(t('kind_weeks52')) + '</button>' +
        '<button type="button" class="chip" data-tpl="envelopes">' + iconSvg('gift') + esc(t('kind_envelopes')) + '</button></div></fieldset>';
    }
    body += '<input type="hidden" name="kind" value="' + esc(g.kind) + '">' +
      '<label class="field">' + esc(t('goalName')) + '<input name="name" maxlength="80" value="' + esc(g.name) + '" placeholder="' + esc(t('goalNamePh')) + '" autocomplete="off"></label>' +
      '<div class="grid2 only-goal"><label class="field">' + esc(t('target')) + '<input name="target" inputmode="decimal" autocomplete="off" value="' + esc(g.target ? C.toInput(g.target, g.currency) : '') + '"></label>' +
      '<label class="field">' + esc(t('currency')) + '<select name="currency">' + C.CURRENCIES.map(function (c) { return '<option' + (c === g.currency ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="only-challenge"><p class="hint" id="kind-hint">' + (g.kind !== 'goal' ? esc(t('kindHint_' + g.kind)) : '') + '</p>' +
      '<div class="grid2"><label class="field"><span id="base-label">' + esc(t(g.kind === 'envelopes' ? 'baseLabel_envelopes' : 'baseLabel_weeks52')) + '</span><input name="base" inputmode="decimal" autocomplete="off" value="' + esc(C.toInput(g.base || 10000, g.currency)) + '"' + (hasTicks ? ' disabled' : '') + '></label>' +
      '<label class="field">' + esc(t('currency')) + '<select name="ccurrency"' + (hasTicks ? ' disabled' : '') + '>' + C.CURRENCIES.map(function (c) { return '<option' + (c === g.currency ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></label></div>' +
      '<label class="check only-weeks"><input type="checkbox" name="reverse"' + (g.reverse ? ' checked' : '') + (hasTicks ? ' disabled' : '') + '> ' + esc(t('reverse')) + '</label>' +
      '<p class="total" id="ch-total"></p></div>' +
      '<label class="field">' + esc(t('dueDate')) + '<input type="date" name="due" value="' + esc(g.due) + '" min="' + C.addDays(d, 1) + '"><span class="hint">' + esc(t('dueHint')) + '</span></label>' +
      (isNew ? '<label class="field only-goal">' + esc(t('startAmount')) + '<input name="start" inputmode="decimal" autocomplete="off" placeholder="0"><span class="hint">' + esc(t('startHint')) + '</span></label>' : '') +
      '<fieldset><legend>' + esc(t('priority')) + '</legend>' + radios('priority', [1, 2, 3], g.priority, function (v) { return t('prio_' + v); }) + '</fieldset>' +
      '<fieldset><legend>' + esc(t('icon')) + '</legend><div class="icon-pick">' + C.ICONS.map(function (k) {
        return '<label title="' + esc(t('icon_' + k)) + '"><input type="radio" name="icon" value="' + k + '"' + (k === g.icon ? ' checked' : '') + ' aria-label="' + esc(t('icon_' + k)) + '"><span>' + iconSvg(k) + '</span></label>';
      }).join('') + '</div></fieldset>' +
      '<fieldset><legend>' + esc(t('colour')) + '</legend><div class="swatches">' + C.COLOURS.map(function (k) {
        return '<label class="swatch c-' + k + '" title="' + esc(t('colour_' + k)) + '"><input type="radio" name="colour" value="' + k + '"' + (k === g.colour ? ' checked' : '') + ' aria-label="' + esc(t('colour_' + k)) + '"><span></span></label>';
      }).join('') + '</div></fieldset>' +
      '<label class="field">' + esc(t('notes')) + '<textarea name="notes" rows="2" maxlength="1000">' + esc(g.notes) + '</textarea></label>' +
      '<p class="error" id="goal-error" role="alert"></p>' +
      '<div class="row end"><button type="button" class="btn" data-act="close">' + esc(t('cancel')) + '</button><button class="btn primary">' + esc(t('save')) + '</button></div></form>';

    openDialog(t(isNew ? 'newGoalTitle' : 'editGoalTitle'), body, function (el) {
      var f = $('#goal-form', el);
      var lastTplName = '';
      var syncKind = function () {
        var kind = fld(f, 'kind').value;
        f.classList.toggle('is-challenge', kind !== 'goal');
        f.classList.toggle('is-weeks', kind === 'weeks52');
        if (kind !== 'goal') {
          $('#kind-hint', f).textContent = t('kindHint_' + kind);
          $('#base-label', f).textContent = t('baseLabel_' + kind);
          var base = C.parseAmount(fld(f, 'base').value);
          $('#ch-total', f).textContent = base > 0 ? t('challengeTotal', { total: fmtMoney(C.challengeTotal(kind, base, 100), fld(f, 'ccurrency').value) }) : '';
        }
      };
      syncKind();
      f.addEventListener('input', syncKind);
      f.addEventListener('change', syncKind);
      $$('[data-tpl]', f).forEach(function (b) {
        b.addEventListener('click', function () {
          $$('[data-tpl]', f).forEach(function (x) { x.classList.toggle('on', x === b); });
          var key = b.getAttribute('data-tpl');
          var name = fld(f, 'name');
          var setName = function (v) { if (!name.value || name.value === lastTplName) { name.value = v; lastTplName = v; } };
          var setRadio = function (n, v) { var r = f.querySelector('[name="' + n + '"][value="' + v + '"]'); if (r) r.checked = true; };
          if (key === 'weeks52' || key === 'envelopes') {
            fld(f, 'kind').value = key;
            setName(t('kind_' + key));
            setRadio('icon', key === 'weeks52' ? 'star' : 'gift');
            fld(f, 'due').value = C.addDays(d, key === 'weeks52' ? 52 * 7 - 1 : 99);
          } else {
            fld(f, 'kind').value = 'goal';
            var tp = C.TEMPLATES.filter(function (x) { return x.key === key; })[0];
            if (tp) {
              setName(t('tpl_' + key));
              setRadio('icon', tp.icon); setRadio('colour', tp.colour); setRadio('priority', tp.priority);
              fld(f, 'due').value = C.addMonths(d, tp.months);
            } else if (name.value === lastTplName) { name.value = ''; lastTplName = ''; fld(f, 'due').value = ''; }
          }
          syncKind();
        });
      });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var err = $('#goal-error', f);
        var kind = fld(f, 'kind').value;
        var name = fld(f, 'name').value.trim();
        if (!name) { err.textContent = t('needName'); fld(f, 'name').focus(); return; }
        var cur = kind === 'goal' ? fld(f, 'currency').value : fld(f, 'ccurrency').value;
        var target, base;
        if (kind === 'goal') {
          target = C.parseAmount(fld(f, 'target').value);
          if (!(target > 0)) { err.textContent = t('needTarget'); fld(f, 'target').focus(); return; }
          if (!isNew && target < C.saved(state, g.id)) { err.textContent = t('targetBelowSaved', { amount: money(g, C.saved(state, g.id)) }); fld(f, 'target').focus(); return; }
        } else {
          base = hasTicks ? g.base : C.parseAmount(fld(f, 'base').value);
          if (!(base > 0)) { err.textContent = t('needTarget'); fld(f, 'base').focus(); return; }
          target = C.challengeTotal(kind, base, 100);
        }
        var due = fld(f, 'due').value;
        if (due && (!C.isISO(due) || (due <= d && due !== g.due))) { err.textContent = t('dueAfter'); fld(f, 'due').focus(); return; }
        var start = isNew && kind === 'goal' ? C.parseAmount(fld(f, 'start').value || '0') : 0;
        if (isNaN(start) || start < 0) { err.textContent = t('badAmount'); fld(f, 'start').focus(); return; }
        var data = {
          name: name, kind: kind, target: target, currency: cur, due: due, priority: +(f.querySelector('[name="priority"]:checked') || {}).value || 2,
          icon: (f.querySelector('[name="icon"]:checked') || {}).value || 'piggy', colour: (f.querySelector('[name="colour"]:checked') || {}).value || 'teal',
          notes: fld(f, 'notes').value.trim()
        };
        if (kind !== 'goal') { data.base = base; data.reverse = hasTicks ? !!g.reverse : fld(f, 'reverse').checked; data.count = 100; }
        closeDialog();
        if (isNew) {
          var id = C.uid();
          change(t('goalAdded', { name: name }), function () {
            var ng = Object.assign({ id: id, created: d, archived: false }, data);
            if (kind === 'envelopes') ng.seed = Math.floor(Math.random() * 1e9) + 1;
            state.goals.push(ng);
            if (start > 0) C.addMove(state, id, start, d, '', { opening: true });
          });
          location.hash = '#/goal/' + encodeURIComponent(id);
        } else {
          change(t('goalSaved'), function () { Object.assign(g, data); });
        }
      });
    });
  }

  function moveForm(g, sign) {
    var d = today();
    var n = C.needed(state, g, d);
    var have = C.saved(state, g.id);
    var body = '<form id="move-form" novalidate>' +
      '<label class="field">' + esc(t('amount')) + '<div class="money-in"><input name="amount" inputmode="decimal" autocomplete="off" autofocus><span>' + esc(g.currency) + '</span></div></label>' +
      (sign > 0 && n.perMonth > 0 ? '<button type="button" class="chip" id="use-need">' + esc(t('useNeed', { amount: money(g, n.perMonth) })) + '</button>' : '') +
      '<label class="field">' + esc(t('date')) + '<input type="date" name="date" value="' + d + '" max="' + d + '"></label>' +
      '<label class="field">' + esc(t('note')) + '<input name="note" maxlength="200" placeholder="' + esc(t(sign > 0 ? 'notePh' : 'takeOutNotePh')) + '" autocomplete="off"></label>' +
      '<p class="error" id="move-error" role="alert"></p>' +
      '<div class="row end"><button type="button" class="btn" data-act="close">' + esc(t('cancel')) + '</button><button class="btn primary">' + esc(t(sign > 0 ? 'addMoney' : 'takeOut')) + '</button></div></form>';
    openDialog(t(sign > 0 ? 'addMoneyTitle' : 'takeOutTitle', { name: g.name }), body, function (el) {
      var f = $('#move-form', el);
      var need = $('#use-need', f);
      if (need) need.addEventListener('click', function () { fld(f, 'amount').value = C.toInput(n.perMonth, g.currency); fld(f, 'amount').focus(); });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var err = $('#move-error', f);
        var amt = C.parseAmount(fld(f, 'amount').value);
        if (!(amt > 0)) { err.textContent = t('badAmount'); fld(f, 'amount').focus(); return; }
        var date = fld(f, 'date').value;
        if (!C.isISO(date)) { err.textContent = t('badDate'); fld(f, 'date').focus(); return; }
        if (sign < 0 && amt > have) { err.textContent = t('tooMuch', { amount: money(g, have) }); fld(f, 'amount').focus(); return; }
        var note = fld(f, 'note').value.trim();
        closeDialog();
        change(t(sign > 0 ? 'addedToast' : 'takenToast', { amount: money(g, amt), name: g.name }), function () {
          var before = C.saved(state, g.id);
          C.addMove(state, g.id, sign * amt, date, note);
          return celebrate(g, before);
        });
      });
    });
  }

  // Marks milestones passed since `before`; returns the message for the biggest one, if any.
  function celebrate(g, before) {
    var after = C.saved(state, g.id);
    var seen = state.celebrated[g.id] || [];
    var fresh = C.milestonesCrossed(before, after, g.target).filter(function (p) { return seen.indexOf(p) < 0; });
    if (!fresh.length) return null;
    state.celebrated[g.id] = seen.concat(fresh);
    var top = fresh[fresh.length - 1];
    setTimeout(function () { confetti(top === 100 ? 90 : 40); }, 50);
    return t('milestone' + top, { name: g.name });
  }

  function confetti(n) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var box = document.createElement('div');
    box.className = 'confetti';
    box.setAttribute('aria-hidden', 'true');
    var html = '';
    for (var i = 0; i < n; i++) {
      html += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;animation-delay:' + (Math.random() * 0.4).toFixed(2) + 's;animation-duration:' + (1.6 + Math.random() * 1.4).toFixed(2) + 's;background:var(--cf' + (i % 5) + ');transform:rotate(' + Math.round(Math.random() * 360) + 'deg)"></i>';
    }
    box.innerHTML = html;
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 3400);
  }

  function settingsDialog() {
    var body = '<fieldset><legend>' + esc(t('theme')) + '</legend>' + radios('theme', ['system', 'light', 'dark'], prefs.theme || 'system', function (v) { return t('theme_' + v); }) + '</fieldset>' +
      '<label class="field">' + esc(t('mainCurrency')) + '<select id="set-currency">' + C.CURRENCIES.map(function (c) { return '<option' + (c === state.settings.currency ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>' +
      '<span class="hint">' + esc(t('currencyHint')) + '</span></label>' +
      '<h3>' + esc(t('dataTitle')) + '</h3><div class="row"><button class="btn" data-act="export">' + esc(t('exportData')) + '</button>' +
      '<label class="btn file">' + esc(t('importData')) + '<input type="file" id="import-file" accept="application/json,.json" class="sr"></label>' +
      '<button class="btn" data-act="sample">' + esc(t('trySample')) + '</button>' +
      '<button class="btn danger" data-act="erase">' + esc(t('eraseAll')) + '</button></div>' +
      '<h3>' + esc(t('keysTitle')) + '</h3><p class="hint">' + esc(t('keysHint')) + '</p><p class="hint">' + esc(t('privacyNote')) + '</p>';
    openDialog(t('settings'), body, function (el) {
      $$('[name="theme"]', el).forEach(function (r) {
        r.addEventListener('change', function () { prefs.theme = r.value; savePrefs(); applyTheme(); });
      });
      $('#set-currency', el).addEventListener('change', function (e) { state.settings.currency = e.target.value; save(); render(); });
      $('#import-file', el).addEventListener('change', function (e) {
        var file = e.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          var data;
          try { data = JSON.parse(reader.result); } catch (err) { data = null; }
          if (!data || !Array.isArray(data.goals)) { toast(t('importBad')); return; }
          closeDialog();
          change(t('importDone'), function () { state = C.load(data); });
        };
        reader.readAsText(file);
      });
    });
  }

  function loadSample() {
    var s = I.sample(lang);
    var d = today();
    var next = C.emptyState();
    next.settings = Object.assign({}, state.settings, { currency: 'DZD', budget: 6000000, split: 'needs' });
    var add = function (g) { next.goals.push(Object.assign({ currency: 'DZD', kind: 'goal', priority: 2, notes: '', archived: false }, g)); return g.id; };
    var monthAgo = function (m, day) { var x = C.addMonths(d, -m); return x.slice(0, 8) + (day < 10 ? '0' : '') + day; };
    var dep = function (id, amount, date, note, extra) { if (date <= d) C.addMove(next, id, amount, date, note || '', extra); };
    var e = add({ id: C.uid(), name: s.names[0], icon: 'shield', colour: 'teal', target: 30000000, created: C.addMonths(d, -8), due: C.addMonths(d, 4), priority: 3, notes: s.notes });
    dep(e, 5000000, C.addMonths(d, -8), '', { opening: true });
    for (var m = 7; m >= 0; m--) dep(e, 2000000, monthAgo(m, 2), s.salary);
    dep(e, -1200000, monthAgo(3, 18), s.repair);
    var trip = add({ id: C.uid(), name: s.names[1], icon: 'plane', colour: 'sky', target: 12000000, created: C.addMonths(d, -3), due: C.addMonths(d, 6) });
    [3, 2, 1, 0].forEach(function (m, i) { dep(trip, [1200000, 1500000, 1000000, 1500000][i], monthAgo(m, 4)); });
    var lap = add({ id: C.uid(), name: s.names[2], icon: 'laptop', colour: 'slate', target: 8000000, created: C.addMonths(d, -6), priority: 1 });
    [5, 4, 3, 2].forEach(function (m) { dep(lap, 2000000, monthAgo(m, 6)); });
    var um = add({ id: C.uid(), name: s.names[3], icon: 'kaaba', colour: 'gold', target: 45000000, created: C.addMonths(d, -2), due: C.addMonths(d, 14) });
    dep(um, 1000000, monthAgo(2, 9), s.bonus);
    dep(um, 800000, monthAgo(1, 9));
    var wk = add({ id: C.uid(), name: s.names[4], kind: 'weeks52', base: 10000, count: 100, reverse: false, target: C.challengeTotal('weeks52', 10000), icon: 'star', colour: 'coral', created: C.addDays(d, -63), due: C.addDays(d, -63 + 52 * 7 - 1), priority: 1 });
    for (var w = 0; w < 9; w++) C.toggleStep(next, C.byId(next, wk), w, C.addDays(d, -63 + w * 7 + 1));
    next.goals.forEach(function (g) {
      var p = C.saved(next, g.id) / g.target * 100;
      next.celebrated[g.id] = C.MILESTONES.filter(function (x) { return p >= x; });
    });
    change(t('sampleLoaded'), function () { state = next; });
    location.hash = '#/';
  }

  /* ---------- Sharing and files ---------- */

  function shareText(title, text) {
    if (navigator.share) { navigator.share({ title: title, text: text }).catch(function () {}); return; }
    var done = function () { toast(t('copied')); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    else { fallbackCopy(text); done(); }
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.className = 'sr';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
  }
  function download(name, type, content) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: type }));
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function setLang(l) {
    lang = l;
    prefs.lang = l;
    savePrefs();
    applyLang();
    render();
  }

  /* ---------- Toast ---------- */

  function toast(msg, canUndo) {
    var el = $('#toast');
    $('#toast-msg').textContent = msg;
    $('#toast-undo').hidden = !canUndo;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, canUndo ? 6000 : 2600);
  }

  /* ---------- Events ---------- */

  function onClick(e) {
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    var id = btn.getAttribute('data-id');
    var g = id ? C.byId(state, id) : null;
    var d = today();
    switch (act) {
      case 'new-goal': goalForm(); break;
      case 'sample': closeDialog(); loadSample(); break;
      case 'close': closeDialog(); break;
      case 'add': if (g) { e.preventDefault(); moveForm(g, 1); } break;
      case 'take': if (g) moveForm(g, -1); break;
      case 'edit': if (g) goalForm(g); break;
      case 'share':
        if (!g) return;
        var s = C.saved(state, g.id);
        var lines = [t('shareLine', { name: g.name, saved: money(g, s), target: money(g, g.target), pct: fmtPct(Math.min(1, s / g.target)) })];
        if (s < g.target) lines.push(t('shareLeft', { amount: money(g, g.target - s) }));
        if (g.due) lines.push(t('shareDue', { date: fmtLong(g.due) }));
        shareText(g.name, lines.join('\n'));
        break;
      case 'step':
        if (!g) return;
        var i = +btn.getAttribute('data-step');
        var amt = C.challengeSteps(g)[i];
        var isOn = C.ticked(state, g)[i] !== undefined;
        change(isOn ? t('entryDeleted') : t('addedToast', { amount: money(g, amt), name: g.name }), function () {
          var before = C.saved(state, g.id);
          C.toggleStep(state, g, i, d);
          return isOn ? null : celebrate(g, before);
        });
        break;
      case 'del-move':
        var mid = btn.getAttribute('data-move');
        change(t('entryDeleted'), function () { state.moves = state.moves.filter(function (m) { return m.id !== mid; }); });
        break;
      case 'toggle-archived': ui.showArchived = !ui.showArchived; render(); break;
      case 'archive':
        if (!g) return;
        var was = g.archived;
        change(t(was ? 'unarchived' : 'archived', { name: g.name }), function () { g.archived = !was; });
        break;
      case 'delete-goal':
        if (!g) return;
        confirmDialog(t('deleteGoalQ', { name: g.name }), t('deleteGoalHint'), t('delete'), function () {
          change(t('goalDeleted', { name: g.name }), function () { C.removeGoal(state, g.id); });
          location.hash = '#/';
        });
        break;
      case 'apply-plan':
        var r = C.allocate(state, state.settings.budget, state.settings.split, d, state.settings.currency);
        var rows = r.rows.filter(function (x) { return x.amount > 0; });
        var total = rows.reduce(function (a, x) { return a + x.amount; }, 0);
        change(t('planAppliedN', { n: rows.length, amount: fmtMoney(total, state.settings.currency) }), function () {
          var msgs = [];
          rows.forEach(function (x) {
            var goal = C.byId(state, x.goalId);
            var before = C.saved(state, goal.id);
            C.addMove(state, goal.id, x.amount, d, t('planTitle'));
            var m = celebrate(goal, before);
            if (m) msgs.push(m);
          });
          return msgs.length ? msgs[msgs.length - 1] : null;
        });
        break;
      case 'csv':
        download('savely-history-' + d + '.csv', 'text/csv', C.toCSV(state, function (x) { return x.name; }));
        break;
      case 'export':
        download('savely-backup-' + d + '.json', 'application/json', JSON.stringify(state, null, 2));
        break;
      case 'erase':
        confirmDialog(t('eraseQ'), t('eraseHint'), t('eraseAll'), function () {
          change(t('erased'), function () { var st = state.settings; state = C.emptyState(); state.settings = st; });
          location.hash = '#/';
        });
        break;
    }
  }

  function onInput(e) {
    var el = e.target;
    if (el.id === 'whatif') {
      ui.whatIf[el.getAttribute('data-id')] = el.value;
      var g = C.byId(state, el.getAttribute('data-id'));
      if (g) $('#whatif-result').textContent = whatIfText(g, el.value);
    } else if (el.id === 'budget') {
      var v = C.parseAmount(el.value);
      state.settings.budget = v > 0 ? v : 0;
      save();
      var pos = el.selectionStart;
      render();
      var b = $('#budget');
      b.value = el.value;
      b.focus();
      try { b.setSelectionRange(pos, pos); } catch (err) {}
    }
  }

  function onChange(e) {
    var el = e.target;
    if (el.name === 'split' && el.closest('#view')) { state.settings.split = el.value; save(); render(); var r = $('[name="split"]:checked'); if (r) r.focus(); }
    else if (el.id === 'filter') { ui.filter = el.value; render(); $('#filter').focus(); }
  }

  function init() {
    loadAll();
    applyTheme();
    applyLang();
    render();
    document.addEventListener('click', onClick);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onChange);
    $('#lang').addEventListener('change', function (e) { setLang(e.target.value); });
    $('#theme-btn').addEventListener('click', function () {
      var dark = document.documentElement.dataset.theme === 'dark' ||
        (!document.documentElement.dataset.theme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
      prefs.theme = dark ? 'light' : 'dark';
      savePrefs();
      applyTheme();
    });
    $('#settings-btn').addEventListener('click', settingsDialog);
    $('#add-btn').addEventListener('click', function () { goalForm(); });
    $('#dialog-x').addEventListener('click', closeDialog);
    $('#backdrop').addEventListener('click', closeDialog);
    $('#toast-undo').addEventListener('click', function () { $('#toast').hidden = true; undo(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('#dialog').hidden) { closeDialog(); return; }
      var typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && $('#dialog').hidden && !typing) { e.preventDefault(); undo(); return; }
      if (typing || e.ctrlKey || e.metaKey || e.altKey || !$('#dialog').hidden) return;
      var k = e.key.toLowerCase();
      if (k === 'n') { e.preventDefault(); goalForm(); }
      else if (k === 'g') location.hash = '#/';
      else if (k === 'p') location.hash = '#/plan';
      else if (k === 'i') location.hash = '#/stats';
    });
    window.addEventListener('hashchange', function () { render(); window.scrollTo(0, 0); });
    window.addEventListener('storage', function (e) { if (e.key === DATA_KEY) { loadAll(); render(); } });
    var day = today();
    setInterval(function () { if (today() !== day) { day = today(); render(); } }, 60000);
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {});
  }

  init();
})();
