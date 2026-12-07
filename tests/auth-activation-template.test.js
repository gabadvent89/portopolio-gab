import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const template = await readFile(new URL('../docs/SUPABASE-INVITE-USER-TEMPLATE.html', import.meta.url), 'utf8');
const publicSource = await readFile(new URL('../src/public.js', import.meta.url), 'utf8');

test('invite email uses a plain activation page link and OTP, not an auto-consumed confirmation URL', () => {
  assert.match(template, /\{\{\s*\.SiteURL\s*\}\}\/\?activate=1/);
  assert.match(template, /\{\{\s*\.Token\s*\}\}/);
  assert.doesNotMatch(template, /\{\{\s*\.ConfirmationURL\s*\}\}/);
});

test('public portfolio initializes the invite activation flow before loading public content', () => {
  assert.match(publicSource, /initializeAuthActivation\(\)/);
  assert.ok(publicSource.indexOf('initializeAuthActivation()') < publicSource.indexOf('loadPortfolio().then(subscribeToChanges)'));
});
