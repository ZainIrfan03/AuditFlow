import test from 'node:test';
import assert from 'node:assert/strict';
import { changePasswordSchema } from '../src/features/settings/schemas/change-password.ts';

const validPasswords = { currentPassword: 'old passphrase', newPassword: 'a unique passphrase', confirmPassword: 'a unique passphrase' };
const errorPaths = (values) => changePasswordSchema.safeParse({ ...validPasswords, ...values }).error?.issues.map(({ path }) => path[0]);

test('accepts a new, matching password', () => assert.ok(changePasswordSchema.safeParse(validPasswords).success));

test('rejects missing, short, reused, and mismatched passwords on the right field', () => {
  assert.deepEqual(errorPaths({ currentPassword: '' }), ['currentPassword']);
  assert.ok(errorPaths({ newPassword: 'short', confirmPassword: 'short' }).includes('newPassword'));
  assert.deepEqual(errorPaths({ currentPassword: validPasswords.newPassword }), ['newPassword']);
  assert.deepEqual(errorPaths({ confirmPassword: 'something different' }), ['confirmPassword']);
});
