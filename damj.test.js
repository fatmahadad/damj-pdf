'use strict';

const test = require('node:test');
const assert = require('node:assert');
const Damj = require('./damj');

test('a plain range becomes its pages', () => {
  assert.deepStrictEqual(Damj.parseRange('1-3', 10).pages, [1, 2, 3]);
  assert.deepStrictEqual(Damj.parseRange('5', 10).pages, [5]);
  assert.deepStrictEqual(Damj.parseRange('1-3, 5, 8-10', 10).pages, [1, 2, 3, 5, 8, 9, 10]);
});

test('an open end means the rest of the file', () => {
  assert.deepStrictEqual(Damj.parseRange('8-', 10).pages, [8, 9, 10]);
  assert.deepStrictEqual(Damj.parseRange('-3', 10).pages, [1, 2, 3]);
  assert.deepStrictEqual(Damj.parseRange('all', 4).pages, [1, 2, 3, 4]);
  assert.deepStrictEqual(Damj.parseRange('الكل', 3).pages, [1, 2, 3]);
});

test('a backwards range is read the way it was meant', () => {
  assert.deepStrictEqual(Damj.parseRange('5-3', 10).pages, [3, 4, 5]);
});

test('repeated pages are only extracted once', () => {
  assert.deepStrictEqual(Damj.parseRange('2, 2, 1-2', 10).pages, [2, 1]);
});

test('a page outside the file is refused with the reason', () => {
  const result = Damj.parseRange('9-12', 10);
  assert.deepStrictEqual(result.pages, []);
  assert.match(result.error, /خارج الملف/);
  assert.match(Damj.parseRange('1-3', 10).error || '', /^$/);
});

test('nonsense is refused, not guessed', () => {
  assert.match(Damj.parseRange('abc', 10).error, /ليس نطاقًا صالحًا/);
  assert.match(Damj.parseRange('', 10).error, /اكتب نطاق/);
  assert.match(Damj.parseRange('1-3', 0).error, /عدد صفحات/);
});

test('pages are written back short', () => {
  assert.strictEqual(Damj.compress([1, 2, 3, 5, 8, 9, 10]), '1-3, 5, 8-10');
  assert.strictEqual(Damj.compress([4]), '4');
  assert.strictEqual(Damj.compress([]), '');
});

test('splitting makes one output per comma group', () => {
  const split = Damj.splitRanges('1-2, 5, 7-9', 10);
  assert.strictEqual(split.error, null);
  assert.deepStrictEqual(split.ranges.map((r) => r.pages), [[1, 2], [5], [7, 8, 9]]);
  assert.deepStrictEqual(split.ranges.map((r) => r.label), ['1-2', '5', '7-9']);
  assert.match(Damj.splitRanges('1-20', 10).error, /خارج الملف/);
});

test('one page per file', () => {
  const single = Damj.everyPage(3);
  assert.deepStrictEqual(single.map((r) => r.pages), [[1], [2], [3]]);
  assert.deepStrictEqual(Damj.everyPage(0), []);
});

test('output names say which pages they hold', () => {
  assert.strictEqual(Damj.outputName('lecture.pdf', '1-3'), 'lecture-pages-1-3.pdf');
  assert.strictEqual(Damj.outputName('محاضرة.pdf', '5'), 'محاضرة-pages-5.pdf');
  assert.strictEqual(Damj.outputName('scan.PDF', '', 2), 'scan-part-3.pdf');
});

test('page totals and sizes add up', () => {
  assert.strictEqual(Damj.totalPages([{ pages: 2 }, { pages: 3 }]), 5);
  assert.strictEqual(Damj.formatBytes(512), '512 بايت');
  assert.strictEqual(Damj.formatBytes(2048), '2 ك.ب');
  assert.strictEqual(Damj.formatBytes(3 * 1024 * 1024), '3 م.ب');
});
