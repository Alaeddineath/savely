'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const I = require('../i18n.js');
const C = require('../core.js');

const langs = Object.keys(I.LANGS);
const en = I.STRINGS.en;
const holes = (v) => (typeof v === 'object' ? Object.values(v).join(' ') : v).match(/\{\w+\}/g) || [];

test('every language has every string, with the same placeholders', () => {
  for (const lang of langs) {
    const table = I.STRINGS[lang];
    assert.deepEqual(Object.keys(table).sort(), Object.keys(en).sort(), lang);
    for (const key of Object.keys(en)) {
      assert.equal(typeof table[key], typeof en[key], `${lang}.${key}`);
      const want = new Set(holes(en[key]).filter((h) => h !== '{n}'));
      const got = new Set(holes(table[key]).filter((h) => h !== '{n}'));
      assert.deepEqual([...got].sort(), [...want].sort(), `${lang}.${key}`);
      if (typeof en[key] === 'object') assert.ok(table[key].other, `${lang}.${key} needs an "other" form`);
    }
  }
});

test('Arabic plurals cover every form the language uses', () => {
  for (const [key, v] of Object.entries(I.STRINGS.ar)) {
    if (typeof v !== 'object') continue;
    for (const form of ['zero', 'one', 'two', 'few', 'many', 'other']) assert.ok(v[form], `ar.${key}.${form}`);
  }
});

test('plural forms follow each language', () => {
  assert.equal(I.t('en', 'daysLeftN', { n: 1 }), '1 day left');
  assert.equal(I.t('en', 'goalsN', { n: 3 }), '3 goals');
  assert.equal(I.t('fr', 'goalsN', { n: 0 }), '0 objectif');
  assert.equal(I.t('fr', 'daysLeftN', { n: 2 }), '2 jours restants');
  assert.equal(I.t('ar', 'daysLeftN', { n: 2 }), 'بقي يومان');
  assert.equal(I.t('ar', 'daysLeftN', { n: 5 }), 'بقيت 5 أيام');
  assert.equal(I.t('ar', 'daysLeftN', { n: 12 }), 'بقي 12 يومًا');
  assert.equal(I.t('ar', 'goalsN', { n: 1 }), 'هدف واحد');
  assert.equal(I.t('ar', 'inMonthsN', { n: 100 }), 'بعد 100 شهر');
  assert.equal(I.t('en', 'planAppliedN', { n: 2, amount: '5,000' }), '5,000 added to 2 goals');
});

test('missing keys fall back to English, then to the key itself', () => {
  assert.equal(I.t('xx', 'newGoal'), 'New goal');
  assert.equal(I.t('fr', 'no_such_key'), 'no_such_key');
  assert.equal(I.t('ar', 'addedToast', { amount: '500', name: 'عمرة' }), 'أُضيف 500 إلى عمرة');
});

test('language and sample goals suit the person', () => {
  assert.equal(I.detect(['ar-DZ', 'fr']), 'ar');
  assert.equal(I.detect(['de-DE', 'fr-CA']), 'fr');
  assert.equal(I.detect(['de']), 'en');
  for (const lang of langs) {
    const s = I.sample(lang);
    assert.equal(s.names.length, 5);
    assert.ok(s.notes && s.salary && s.bonus && s.repair);
  }
});

test('every ready-made goal, icon and colour has a name in every language', () => {
  for (const lang of langs) {
    for (const tp of C.TEMPLATES) assert.ok(I.STRINGS[lang]['tpl_' + tp.key], `${lang}.tpl_${tp.key}`);
    for (const k of C.ICONS) assert.ok(I.STRINGS[lang]['icon_' + k], `${lang}.icon_${k}`);
    for (const k of C.COLOURS) assert.ok(I.STRINGS[lang]['colour_' + k], `${lang}.colour_${k}`);
  }
});

test('every string the page asks for exists, and none is left unused', () => {
  const root = path.join(__dirname, '..');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const used = new Set();
  for (const m of app.matchAll(/\bt\('([a-zA-Z0-9_]+)'(?!\s*\+)/g)) used.add(m[1]);
  for (const m of app.matchAll(/t\([^()]*\?\s*'(\w+)'\s*:\s*'(\w+)'/g)) { used.add(m[1]); used.add(m[2]); }
  for (const m of html.matchAll(/data-i18n(?:-title|-aria)?="(\w+)"/g)) used.add(m[1]);
  // Keys the app builds from a name.
  C.TEMPLATES.forEach((x) => used.add('tpl_' + x.key));
  C.ICONS.forEach((k) => used.add('icon_' + k));
  C.COLOURS.forEach((k) => used.add('colour_' + k));
  C.SPLITS.forEach((k) => { used.add('split_' + k); used.add('splitHint_' + k); });
  ['weeks52', 'envelopes'].forEach((k) => ['kind_', 'kindHint_', 'baseLabel_'].forEach((p) => used.add(p + k)));
  ['done', 'noDate', 'late', 'notStarted', 'ahead', 'onTrack', 'behind'].forEach((k) => { used.add('status_' + k); used.add('line_' + k); });
  C.MILESTONES.forEach((p) => used.add('milestone' + p));
  [1, 2, 3].forEach((p) => used.add('prio_' + p));
  ['system', 'light', 'dark'].forEach((k) => used.add('theme_' + k));
  for (let i = 1; i <= 4; i++) used.add('pitch' + i);
  assert.deepEqual([...used].filter((k) => !(k in en)), [], 'strings that do not exist');
  assert.deepEqual(Object.keys(en).filter((k) => !used.has(k)), [], 'strings nobody uses');
});
