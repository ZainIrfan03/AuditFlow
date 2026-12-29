import test from 'node:test';
import assert from 'node:assert/strict';
import { addLeadSchema, manualLeadSchema } from '../src/features/leads/schemas/add-lead.ts';
import { getDashboardSummary, filterLeads } from '../src/features/dashboard/lib/dashboard-summary.ts';
import { demoAppointments } from '../src/constants/appointment-fixtures.ts';
import { demoAuditRuns } from '../src/constants/audit-fixtures.ts';
import { initialLeadValues } from '../src/constants/leads.ts';
import { initialDashboardLeads } from '../src/constants/dashboard.ts';

const completeLead = { ...initialLeadValues, businessName: 'Example', contactName: 'Alex Morgan', email: 'alex@example.com', website: 'https://example.com' };

test('a lead needs a business, contact, email, and website; phone and location are optional', () => {
  const result = addLeadSchema.parse({ ...completeLead, businessName: ' Example Agency ' });
  assert.equal(result.businessName, 'Example Agency');
  assert.equal(result.phone, '');
  for (const field of ['businessName', 'contactName', 'email', 'website']) {
    assert.equal(addLeadSchema.safeParse({ ...completeLead, [field]: ' ' }).success, false, field);
  }
});

test('rejects malformed contact details and non-standard website ports', () => {
  for (const changedFields of [{ email: 'invalid' }, { website: 'https://example.com:8443' }, { website: 'example.com' }, { website: 'javascript:alert(1)' }, { website: 'https://user:secret@example.com' }, { mapsUrl: 'file:///private' }]) {
    assert.equal(addLeadSchema.safeParse({ ...completeLead, ...changedFields }).success, false);
  }
});

test('accepts HTTP(S) inputs, trims fields, and validates audit scope', () => {
  const result = addLeadSchema.parse({ ...completeLead, email: ' alex@example.com ', website: ' https://example.com ', auditScope: 'local' });
  assert.equal(result.email, 'alex@example.com');
  assert.equal(result.website, 'https://example.com');
  assert.equal(result.auditScope, 'local');
  assert.equal(addLeadSchema.safeParse({ ...completeLead, auditScope: 'social' }).success, false);
});

test('dashboard statistics reflect records rather than hardcoded totals', () => {
  const records = { leads: initialDashboardLeads, auditRuns: demoAuditRuns, appointments: demoAppointments, reportChanges: {}, now: Date.now() };
  assert.deepEqual(getDashboardSummary(records), { leads: 7, auditsInProgress: 1, awaitingApproval: 1, upcomingConsultations: 2 });
  assert.equal(getDashboardSummary({ ...records, reportChanges: { 'audit-beacon-all': { status: 'approved' } } }).awaitingApproval, 0);
  assert.deepEqual(getDashboardSummary({ ...records, leads: [] }), { leads: 0, auditsInProgress: 0, awaitingApproval: 0, upcomingConsultations: 0 });
});

test('lead search supports case-insensitive names, websites, contacts, and email', () => {
  assert.equal(filterLeads(initialDashboardLeads, '  EVERGREEN ').length, 1);
  assert.equal(filterLeads(initialDashboardLeads, 'Jordan Lee').length, 1);
  assert.equal(filterLeads(initialDashboardLeads, 'jordan@evergreen.example').length, 1);
  assert.equal(filterLeads(initialDashboardLeads, 'https://evergreen.example').length, 1);
  assert.equal(filterLeads(initialDashboardLeads, 'not-a-match').length, 0);
  assert.equal(filterLeads(initialDashboardLeads, '').length, initialDashboardLeads.length);
});

test('the manual form needs a city or Maps link only when Local SEO is in the scope', () => {
  const getErrorFields = (changes) => manualLeadSchema.safeParse({ ...completeLead, location: ' ', mapsUrl: '', ...changes }).error?.issues.map(({ path }) => path[0]);
  assert.deepEqual(getErrorFields({ auditScope: 'all' }), ['location']);
  assert.deepEqual(getErrorFields({ auditScope: 'local', businessName: '' }), ['businessName', 'location']);
  assert.equal(getErrorFields({ auditScope: 'all', location: 'Lahore, Pakistan' }), undefined);
  assert.equal(getErrorFields({ auditScope: 'all', mapsUrl: 'https://maps.app.goo.gl/abc' }), undefined);
  assert.equal(getErrorFields({ auditScope: 'technical' }), undefined);
});
