import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const sql = await readFile(new URL('../supabase/schema.sql', import.meta.url), 'utf8');

test('database schema contains all content modules with RLS enabled', () => {
  const tables = ['site_profile', 'education', 'experiences', 'organizations', 'achievements', 'certifications', 'projects', 'skills', 'publications', 'gallery'];
  for (const table of tables) {
    assert.match(sql, new RegExp(`create table if not exists public\\.${table}\\b`, 'i'), `${table} table missing`);
    assert.match(sql, new RegExp(`alter table public\\.${table} enable row level security`, 'i'), `${table} RLS missing`);
  }
});

test('database schema protects writes with an admin allowlist', () => {
  assert.match(sql, /create table if not exists public\.portfolio_admins/i);
  assert.match(sql, /create or replace function public\.is_portfolio_admin\(\)[\s\S]*security invoker/i);
  assert.match(sql, /with check \(public\.is_portfolio_admin\(\)\)/i);
  assert.match(sql, /portfolio_assets_admin_insert/i);
  assert.match(sql, /portfolio_assets_admin_update/i);
  assert.match(sql, /portfolio_assets_admin_delete/i);
});

test('schema creates no personal sample records', () => {
  assert.doesNotMatch(sql, /insert into public\.(education|experiences|organizations|achievements|certifications|projects|skills|publications|gallery)/i);
  assert.match(sql, /insert into public\.site_profile \(id\)[\s\S]*values \(1\)/i);
});
