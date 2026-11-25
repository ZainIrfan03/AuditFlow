import test from 'node:test';
import assert from 'node:assert/strict';
import { addLeadSchema } from '../src/features/leads/schemas/add-lead.ts';
import { getDashboardSummary, filterLeads } from '../src/features/dashboard/lib/dashboard-summary.ts';
import { initialLeadValues } from '../src/constants/leads.ts';
import { initialDashboardLeads } from '../src/constants/dashboard.ts';

test('an incomplete lead can be saved without scan inputs', () => {
  const result = addLeadSchema.parse({ ...initialLeadValues, businessName: ' Example Agency ' });
  assert.equal(result.businessName, 'Example Agency');
  assert.equal(result.website, '');
  assert.equal(result.email, '');
});

test('rejects empty business names and malformed optional contact details', () => {
  for (const changedFields of [{ businessName: '  ' }, { email: 'invalid' }, { website: 'example.com' }, { website: 'javascript:alert(1)' }, { website: 'https://user:secret@example.com' }, { mapsUrl: 'file:///private' }]) {
    assert.equal(addLeadSchema.safeParse({ ...initialLeadValues, businessName: 'Example', ...changedFields }).success, false);
  }
});

test('accepts HTTP(S) inputs, trims fields, and validates audit scope', () => {
  const result = addLeadSchema.parse({ ...initialLeadValues, businessName: 'Example', email: ' alex@example.com ', website: ' https://example.com ', auditScope: 'local' });
  assert.equal(result.email, 'alex@example.com');
  assert.equal(result.website, 'https://example.com');
  assert.equal(result.auditScope, 'local');
  assert.equal(addLeadSchema.safeParse({ ...initialLeadValues, businessName: 'Example', auditScope: 'social' }).success, false);
});

test('dashboard statistics reflect records rather than hardcoded totals', () => {
  assert.deepEqual(getDashboardSummary(initialDashboardLeads), { leads: 7, audits: 4, reports: 4, bookings: 2 });
  assert.deepEqual(getDashboardSummary([]), { leads: 0, audits: 0, reports: 0, bookings: 0 });
  const newLead = { ...initialDashboardLeads[0], auditStatus: 'not-started', reportReady: false, consultationBooked: false };
  assert.deepEqual(getDashboardSummary([...initialDashboardLeads, newLead]), { leads: 8, audits: 4, reports: 4, bookings: 2 });
});

test('lead search supports case-insensitive names, websites, contacts, and email', () => {
  assert.equal(filterLeads(initialDashboardLeads, '  EVERGREEN ').length, 1);
  assert.equal(filterLeads(initialDashboardLeads, 'Jordan Lee').length, 1);
  assert.equal(filterLeads(initialDashboardLeads, 'jordan@evergreen.example').length, 1);
  assert.equal(filterLeads(initialDashboardLeads, 'https://evergreen.example').length, 1);
  assert.equal(filterLeads(initialDashboardLeads, 'not-a-match').length, 0);
  assert.equal(filterLeads(initialDashboardLeads, '').length, initialDashboardLeads.length);
});
