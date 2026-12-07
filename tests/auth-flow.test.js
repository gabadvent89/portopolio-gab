import test from 'node:test';
import assert from 'node:assert/strict';
import { getAuthFlowRequest, validateInviteOtpInput, validatePasswordInput } from '../src/auth-flow.js';

test('recognizes the invite activation page query', () => {
  assert.deepEqual(getAuthFlowRequest({ search: '?activate=1', hash: '' }), {
    mode: 'invite', errorCode: '', errorDescription: ''
  });
});

test('recognizes Supabase expired-token fragments and keeps the error code', () => {
  assert.deepEqual(getAuthFlowRequest({
    search: '',
    hash: '#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired'
  }), {
    mode: 'error',
    errorCode: 'otp_expired',
    errorDescription: 'Email link is invalid or has expired'
  });
});

test('recognizes a password setup session from an invite or recovery callback', () => {
  assert.equal(getAuthFlowRequest({ search: '', hash: '#type=invite&access_token=x' }).mode, 'password');
  assert.equal(getAuthFlowRequest({ search: '', hash: '#type=recovery&access_token=x' }).mode, 'password');
});

test('validates invite OTP details without accepting malformed input', () => {
  assert.equal(validateInviteOtpInput({ email: 'admin@example.com', token: '123456' }), '');
  assert.match(validateInviteOtpInput({ email: 'wrong-email', token: '123456' }), /email/i);
  assert.match(validateInviteOtpInput({ email: 'admin@example.com', token: 'abc123' }), /kode/i);
});

test('requires a matching password of at least eight characters', () => {
  assert.equal(validatePasswordInput({ password: 'correct-horse', confirmation: 'correct-horse' }), '');
  assert.match(validatePasswordInput({ password: 'short', confirmation: 'short' }), /8 karakter/i);
  assert.match(validatePasswordInput({ password: 'correct-horse', confirmation: 'different' }), /tidak sama/i);
});

test('activation flow verifies invite OTP and sets a password only after verification', async () => {
  const source = await (await import('node:fs/promises')).readFile(new URL('../src/auth-activation.js', import.meta.url), 'utf8');
  assert.match(source, /verifyOtp\(\{\s*email,\s*token,\s*type:\s*'invite'\s*\}\)/);
  assert.match(source, /updateUser\(\{\s*password\s*\}\)/);
  assert.ok(source.indexOf('verifyOtp') < source.indexOf('updateUser'));
});
