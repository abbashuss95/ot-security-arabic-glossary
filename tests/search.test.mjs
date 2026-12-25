// Unit tests for src/search.js, the same code the page runs.
// Run: node --test tests/search.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const S = require('../src/search.js');
const data = JSON.parse(readFileSync(new URL('../exports/glossary.json', import.meta.url), 'utf8'));
const idx = S.index(data.terms);
const first = (q) => S.search(idx, q)[0]?.id;
const ids = (q) => S.search(idx, q).map((t) => t.id);

test('normalize removes diacritics and unifies letters', () => {
  assert.equal(S.normalize('الأَمْنُ'), 'الامن');
  assert.equal(S.normalize('إدارة'), 'اداره');
  assert.equal(S.normalize('مستوى'), 'مستوي');
  assert.equal(S.normalize('مـــودبـــس'), 'مودبس');
  assert.equal(S.normalize('٣٫٥'), '3 5');
  assert.equal(S.normalize('  PLC  '), 'plc');
});

test('empty query returns every term in order', () => {
  assert.equal(S.search(idx, '').length, data.terms.length);
  assert.equal(S.search(idx, '   ')[0].id, data.terms[0].id);
});

test('abbreviations and English names come first', () => {
  assert.equal(first('PLC'), 'plc');
  assert.equal(first('plc'), 'plc');
  assert.equal(first('scada'), 'scada');
  assert.equal(first('DMZ'), 'dmz');
  assert.equal(first('purdue model'), 'purdue-model');
  assert.equal(first('modbus'), 'modbus');
  assert.equal(first('IEC 62443'), 'iec-62443');
});

test('Arabic names match with or without hamza, ta marbuta and al-', () => {
  assert.equal(first('المنطقة المحايدة'), 'dmz');
  assert.equal(first('المنطقه المحايده'), 'dmz');
  assert.equal(first('منطقة محايدة'), 'dmz');
  assert.equal(first('مودبس'), 'modbus');
  assert.equal(first('تقسيم الشبكة'), 'network-segmentation');
  assert.equal(first('نظام السلامه الالي'), 'sis');
  assert.equal(first('بيردو'), 'purdue-model');
  assert.equal(first('برامج الفدية'), 'ransomware');
});

test('alternative Arabic names are searchable', () => {
  assert.equal(first('الدفاع في العمق'), 'defense-in-depth');
  assert.equal(first('جرد الأصول'), 'asset-inventory');
  assert.equal(first('شاشة المشغل'), 'hmi');
});

test('words from explanations still find a term, after name matches', () => {
  const r = ids('الطرد المركزي');
  assert.ok(r.includes('stuxnet'));
  const port = ids('502');
  assert.equal(port[0], 'modbus');
});

test('every word must match (AND search)', () => {
  assert.deepEqual(ids('modbus zzzzqqq'), []);
  assert.ok(ids('سيمنس منفذ 102').includes('s7comm'));
});

test('no results for nonsense', () => {
  assert.deepEqual(ids('xqzvjkw'), []);
});

test('every term can be found by its own Arabic and English name', () => {
  for (const t of data.terms) {
    assert.ok(ids(t.ar).includes(t.id), `Arabic name of ${t.id}`);
    assert.ok(ids(t.en).includes(t.id), `English name of ${t.id}`);
    assert.ok(ids(t.ar).indexOf(t.id) < 3, `${t.id} should be near the top for its Arabic name`);
  }
});
