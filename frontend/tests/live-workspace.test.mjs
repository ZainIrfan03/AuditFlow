import test from 'node:test';
import assert from 'node:assert/strict';
import { toLead, toLeadEvent } from '../src/lib/live-records.ts';
import { getAuditReadiness } from '../src/lib/audit-readiness.ts';
import { getAuditTotals } from '../src/lib/audit-scoring.ts';
import { readLinkToken } from '../src/features/auth/lib/link-token.ts';
import { resetPasswordSchema } from '../src/features/auth/schemas/reset-password.ts';
import { createPublicFormSchema, initialPublicFormValues } from '../src/features/public-form/schemas/public-form.ts';

const apiLead = { id: '1', source: 'hosted-form', manualCategory: null, crmStage: 'new', phone: '', location: '', updatedAt: '2026-12-29T10:00:00Z' };
const activity = { id: 'a', leadId: '1', actor: 'agency', createdAt: '2026-12-29T10:00:00Z', description: 'Lead updated', activityType: 'lead_edited', details: {} };
const request = { ...initialPublicFormValues, businessName: 'Cafe', website: 'https://cafe.test', email: 'owner@cafe.test' };

test('a stored lead never claims an audit has started', () => {
  const lead = toLead(apiLead, []);
  assert.equal(lead.auditStatus, 'not-started');
  assert.equal(lead.source, 'Lead form');
  assert.equal(lead.closedAt, undefined);
  assert.equal(toLead({ ...apiLead, crmStage: 'closed' }, []).closedAt, apiLead.updatedAt);
});

test('a stored lead shows its active audit first', () => {
  const run = { leadId: '1', scope: 'all', modules: [], requestedAt: '2026-12-29T10:00:00Z' };
  const lead = { ...apiLead, auditScope: 'technical' };
  assert.equal(toLead(lead, [{ ...run, id: 'b', status: 'partial' }]).auditStatus, 'partial');
  assert.equal(toLead(lead, [{ ...run, id: 'b', status: 'partial' }, { ...run, id: 'a', status: 'queued' }]).auditStatus, 'queued');
  assert.equal(toLeadEvent({ ...activity, activityType: 'audit_failed' }).type, 'audit');
});

test('audits that are not available yet lower the coverage and block a run', () => {
  const technical = { type: 'technical', status: 'completed', checks: [{ code: 'TS-01', state: 'passed' }], score: 100 };
  const local = { type: 'local', status: 'not-checked', checks: [{ code: 'LS-01', state: 'not-checked' }] };
  assert.deepEqual(getAuditTotals([technical, local]), { score: 100, coverage: 50 });
  const input = { website: 'https://cafe.test', location: 'Lahore', mapsUrl: '', auditScope: 'all' };
  assert.deepEqual(getAuditReadiness(input, ['technical']).map(({ missing }) => missing), [null, 'unavailable', 'unavailable']);
});

test('stored activities describe changed fields, source, and closing notes', () => {
  assert.equal(toLeadEvent({ ...activity, details: { fields: ['client_email', 'phone'] } }).detail, 'Updated email, phone');
  assert.equal(toLeadEvent({ ...activity, activityType: 'lead_created', details: { source: 'manual' } }).detail, 'Manual entry');
  const closed = toLeadEvent({ ...activity, activityType: 'lead_closed', details: { note: 'Chose another agency' } });
  assert.deepEqual([closed.type, closed.detail], ['closed', 'Chose another agency']);
});

test('public form requires a contact name only when the agency does', () => {
  assert.ok(!createPublicFormSchema(true).safeParse(request).success);
  assert.ok(createPublicFormSchema(false).safeParse(request).success);
  assert.ok(!createPublicFormSchema(false).safeParse({ ...request, website: 'cafe' }).success);
});

test('reads email link tokens and requires matching new passwords', () => {
  assert.equal(readLinkToken('#token=abc-_1'), 'abc-_1');
  assert.equal(readLinkToken(''), '');
  const newPassword = 'a long new passphrase';
  assert.ok(resetPasswordSchema.safeParse({ newPassword, confirmPassword: newPassword }).success);
  assert.ok(!resetPasswordSchema.safeParse({ newPassword, confirmPassword: 'another one entirely' }).success);
});
