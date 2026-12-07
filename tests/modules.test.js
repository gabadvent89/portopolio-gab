import test from 'node:test';
import assert from 'node:assert/strict';
import { MODULES, MODULE_ORDER, PROFILE_MODULE } from '../src/modules.js';

test('all portfolio modules have unique table names and labels', () => {
  const entries = Object.entries(MODULES);
  const tables = entries.map(([, module]) => module.table);
  const labels = entries.map(([, module]) => module.label);
  assert.equal(new Set(tables).size, tables.length);
  assert.equal(new Set(labels).size, labels.length);
  assert.ok(entries.length >= 9);
});

test('every content module has a primary field and publication controls', () => {
  for (const [key, module] of Object.entries(MODULES)) {
    assert.ok(module.table, `${key} must define a table`);
    assert.ok(module.fields.some((field) => field.name === module.primaryField), `${key} must define its primary field`);
    assert.ok(module.fields.some((field) => field.name === 'is_published'), `${key} must define publication status`);
    assert.ok(module.fields.some((field) => field.name === 'sort_order'), `${key} must define sort order`);
  }
});

test('profile is a singleton module and is not mixed with content collections', () => {
  assert.equal(PROFILE_MODULE.table, 'site_profile');
  assert.equal(PROFILE_MODULE.singleton, true);
  assert.equal(MODULE_ORDER.length, Object.keys(MODULES).length);
  assert.equal(new Set(MODULE_ORDER).size, MODULE_ORDER.length);
});

test('module definitions do not seed personal portfolio records', () => {
  for (const module of Object.values(MODULES)) {
    assert.equal(Object.hasOwn(module, 'seed'), false);
    assert.equal(Object.hasOwn(module, 'initialData'), false);
  }
});
