import test from 'node:test';
import assert from 'node:assert/strict';
import { signInSchema, passwordRecoverySchema } from '../src/features/auth/schemas/sign-in.ts';

const validSignIn = { email: 'alex@example.com', password: 'a unique passphrase', rememberMe: false };

test('validates email without changing password characters', () => {
  const password = ' a unique passphrase ';
  const result = signInSchema.parse({ ...validSignIn, email: ' alex@example.com ', password });
  assert.equal(result.email, 'alex@example.com');
  assert.equal(result.password, password);
});

test('accepts either session preference and does not impose signup password rules at login', () => {
  for (const rememberMe of [true, false]) {
    const result = signInSchema.parse({ ...validSignIn, password: 'existing', rememberMe });
    assert.equal(result.rememberMe, rememberMe);
  }
});

test('rejects missing credentials, invalid email, and invalid session preferences', () => {
  for (const changedFields of [{ email: '' }, { email: 'alex' }, { password: '' }, { password: '   ' }, { rememberMe: 'true' }]) {
    assert.equal(signInSchema.safeParse({ ...validSignIn, ...changedFields }).success, false);
  }
});

test('rejects oversized passwords without truncating them', () => {
  assert.equal(signInSchema.safeParse({ ...validSignIn, password: 'x'.repeat(129) }).success, false);
  assert.equal(signInSchema.parse({ ...validSignIn, password: 'x'.repeat(128) }).password.length, 128);
});

test('recovery validates email independently of login credentials', () => {
  assert.deepEqual(passwordRecoverySchema.parse({ email: ' alex@example.com ' }), { email: 'alex@example.com' });
  assert.equal(passwordRecoverySchema.safeParse({ email: 'invalid' }).success, false);
  assert.equal(passwordRecoverySchema.safeParse({ email: '  ' }).success, false);
});
