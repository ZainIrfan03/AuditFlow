import test from 'node:test';
import assert from 'node:assert/strict';
import { getLogoFileError } from '../src/lib/logo-upload.ts';
import { logoRules } from '../src/constants/logo.ts';
import { initialLeadFormConfiguration } from '../src/constants/lead-form.ts';
import { leadFormConfigurationSchema } from '../src/features/lead-form/schemas/lead-form.ts';

test('rejects unsupported types, empty files, and files above the logo size limit', () => {
  assert.ok(getLogoFileError({ size: 100, type: 'image/svg+xml' }));
  assert.ok(getLogoFileError({ size: 0, type: 'image/png' }));
  assert.ok(getLogoFileError({ size: logoRules.maximumBytes + 1, type: 'image/png' }));
});

test('checks PNG, JPEG, and WebP signatures against the declared type', () => {
  const signatures = [
    ['image/png', [137, 80, 78, 71, 13, 10, 26, 10]],
    ['image/jpeg', [255, 216, 255]],
    ['image/webp', [82, 73, 70, 70, 0, 0, 0, 0, 87, 69, 66, 80]],
  ];
  for (const [type, signature] of signatures) {
    assert.equal(getLogoFileError({ size: 100, type }, new Uint8Array(signature)), undefined);
  }
  assert.ok(getLogoFileError({ size: 100, type: 'image/png' }, new Uint8Array([255, 216, 255])));
});

test('form config allows logo removal and rejects remote or unsupported image sources', () => {
  assert.equal(leadFormConfigurationSchema.parse(initialLeadFormConfiguration).logoDataUrl, '');
  assert.equal(leadFormConfigurationSchema.safeParse({ ...initialLeadFormConfiguration, logoDataUrl: 'data:image/png;base64,AAAA' }).success, true);
  for (const logoDataUrl of ['https://example.com/logo.png', 'javascript:alert(1)', 'data:image/svg+xml;base64,AAAA']) {
    assert.equal(leadFormConfigurationSchema.safeParse({ ...initialLeadFormConfiguration, logoDataUrl }).success, false);
  }
});
