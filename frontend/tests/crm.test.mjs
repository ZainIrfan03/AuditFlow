import test from 'node:test';
import assert from 'node:assert/strict';
import { filterCrmLeads } from '../src/features/leads/lib/filter-crm-leads.ts';
import { initialDashboardLeads } from '../src/constants/dashboard.ts';
import { demoAppointments } from '../src/constants/appointment-fixtures.ts';
import { demoAuditRuns } from '../src/constants/audit-fixtures.ts';
import { deriveLead } from '../src/lib/lead-workflow.ts';
import { initialLeadFormConfiguration } from '../src/constants/lead-form.ts';
import { leadFormConfigurationSchema } from '../src/features/lead-form/schemas/lead-form.ts';
import { readableColor } from '../src/features/lead-form/lib/readable-color.ts';

const defaultFilters = { search: '', status: 'all', scope: 'all-scopes', stage: 'all' };
const leads = initialDashboardLeads.map((lead) => deriveLead(lead, demoAuditRuns, demoAppointments, {}));

test('CRM combines search, audit scope, and audit status', () => {
  const matches = filterCrmLeads(leads, { ...defaultFilters, search: ' EVERGREEN ', status: 'completed', scope: 'all' });
  assert.deepEqual(matches.map(({ id }) => id), ['lead-evergreen']);
  assert.equal(filterCrmLeads(leads, { ...defaultFilters, status: 'running', scope: 'technical' }).length, 0);
});

test('CRM stage filters use the five pipeline stages, separate from audit status', () => {
  for (const [stage, count] of [['new-lead', 2], ['audit-completed', 2], ['report-sent', 0], ['meeting-scheduled', 3], ['closed', 0], ['all', 7]]) {
    assert.equal(filterCrmLeads(leads, { ...defaultFilters, stage }).length, count, stage);
  }
});

test('leads are listed by priority without changing the source array', () => {
  const originalIds = leads.map((lead) => lead.id);
  const priorities = filterCrmLeads(leads, defaultFilters).map(({ priority }) => priority);
  assert.equal(priorities.length, leads.length);
  assert.deepEqual(priorities, priorities.toSorted((first, second) => second - first));
  assert.deepEqual(leads.map((lead) => lead.id), originalIds);
});

test('form setup validates content, brand color, audit scope, and optional field configuration', () => {
  const result = leadFormConfigurationSchema.parse({ ...initialLeadFormConfiguration, heading: ' Your website review ', showPhone: true, showMapsUrl: true, auditScope: 'local' });
  assert.equal(result.heading, 'Your website review');
  assert.equal(result.showPhone, true);
  assert.equal(result.auditScope, 'local');
  for (const changedFields of [{ heading: ' ' }, { formName: '' }, { description: 'short' }, { brandColor: 'green' }, { auditScope: 'social' }, { showPhone: 'true' }]) {
    assert.equal(leadFormConfigurationSchema.safeParse({ ...initialLeadFormConfiguration, ...changedFields }).success, false);
  }
});

test('preview chooses a readable foreground for light and dark branding', () => {
  assert.equal(readableColor('#00BF62'), '#0A0D0B');
  assert.equal(readableColor('#FFFFFF'), '#0A0D0B');
  assert.equal(readableColor('#0A0D0B'), '#FFFFFF');
});
