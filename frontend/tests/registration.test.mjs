import test from 'node:test';
import assert from 'node:assert/strict';
import { registrationSchema } from '../src/features/auth/schemas/registration.ts';

const validRegistration = {
  accountType: 'agency',
  fullName: 'Alex Morgan',
  email: 'alex@example.com',
  workspaceName: 'Example Agency',
  password: 'a unique passphrase',
  confirmPassword: 'a unique passphrase',
};

test('accepts either supported account type and trims contact fields', () => {
  for (const accountType of ['agency', 'freelancer']) {
    const result = registrationSchema.parse({ ...validRegistration, accountType, fullName: ' Alex Morgan ', email: ' alex@example.com ', workspaceName: ' Example Agency ' });
    assert.equal(result.fullName, 'Alex Morgan');
    assert.equal(result.email, 'alex@example.com');
    assert.equal(result.workspaceName, 'Example Agency');
    assert.equal(result.accountType, accountType);
  }
});

test('rejects blank required fields, invalid email, and unsupported account types', () => {
  for (const changedFields of [{ fullName: '   ' }, { workspaceName: '   ' }, { email: 'not-an-email' }, { accountType: 'enterprise' }]) {
    assert.equal(registrationSchema.safeParse({ ...validRegistration, ...changedFields }).success, false);
  }
});

test('rejects short, oversized, or whitespace-only passwords', () => {
  for (const password of ['short', 'x'.repeat(129), ' '.repeat(12)]) {
    const result = registrationSchema.safeParse({ ...validRegistration, password, confirmPassword: password });
    assert.equal(result.success, false);
    assert.ok(result.error.issues.some((issue) => issue.path.includes('password')));
  }
});

test('reports a password mismatch on the confirmation field', () => {
  const result = registrationSchema.safeParse({ ...validRegistration, confirmPassword: 'another passphrase' });
  assert.equal(result.success, false);
  assert.ok(result.error.issues.some((issue) => issue.path.includes('confirmPassword')));
});

test('preserves password characters and enforces the configured length boundaries', () => {
  for (const password of ['x'.repeat(12), 'x'.repeat(128), ' a unique passphrase ']) {
    const result = registrationSchema.parse({ ...validRegistration, password, confirmPassword: password });
    assert.equal(result.password, password);
  }
});

test('rejects oversized names and workspace names', () => {
  for (const changedFields of [{ fullName: 'x'.repeat(101) }, { workspaceName: 'x'.repeat(101) }]) {
    assert.equal(registrationSchema.safeParse({ ...validRegistration, ...changedFields }).success, false);
  }
});
