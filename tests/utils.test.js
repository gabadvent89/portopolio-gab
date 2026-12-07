import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHTML, safeExternalUrl, splitLines, formatDateRange } from '../src/utils.js';

test('escapeHTML neutralizes HTML injection characters', () => {
  assert.equal(escapeHTML('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
});

test('safeExternalUrl only accepts safe URL protocols', () => {
  assert.equal(safeExternalUrl('https://example.com'), 'https://example.com/');
  assert.equal(safeExternalUrl('javascript:alert(1)'), '');
  assert.equal(safeExternalUrl('data:text/html,hello'), '');
  assert.equal(safeExternalUrl('not a url'), '');
});

test('splitLines trims and removes empty entries', () => {
  assert.deepEqual(splitLines(' one \n\n two\n  '), ['one', 'two']);
});

test('formatDateRange handles missing and current date values', () => {
  assert.equal(formatDateRange(null, null, false), 'Periode belum diisi');
  assert.match(formatDateRange('2024-01-01', null, true), /Sekarang/);
});
