import test from 'node:test';
import assert from 'node:assert/strict';
import { filterCrmLeads } from '../src/features/leads/lib/filter-crm-leads.ts';
import { initialDashboardLeads } from '../src/constants/dashboard.ts';
import { initialLeadFormConfiguration } from '../src/constants/lead-form.ts';
import { leadFormConfigurationSchema } from '../src/features/lead-form/schemas/lead-form.ts';
import { readableColor } from '../src/features/lead-form/lib/readable-color.ts';

const defaultFilters = { search: '', status: 'all', priority: 'all', scope: 'all-scopes', stage: 'all' };

test('CRM combines search, audit scope, audit status, and priority', () => {
  const matches = filterCrmLeads(initialDashboardLeads, { ...defaultFilters, search: ' EVERGREEN ', status: 'completed', priority: 'high', scope: 'all' });
  assert.equal(matches.length, 1);
  assert.equal(matches[0].businessName, 'Evergreen Plumbing');
  assert.equal(filterCrmLeads(initialDashboardLeads, { ...defaultFilters, status: 'processing', priority: 'high' }).length, 0);
});

test('CRM stage filters remain distinct from audit status', () => {
  for (const [stage, count] of [['new', 1], ['report', 2], ['meeting', 2], ['review', 1], ['all', 7]]) {
    assert.equal(filterCrmLeads(initialDashboardLeads, { ...defaultFilters, stage }).length, count);
  }
});

test('clearing filters restores all leads without changing the source array', () => {
  const originalIds = initialDashboardLeads.map((lead) => lead.id);
  filterCrmLeads(initialDashboardLeads, { ...defaultFilters, status: 'completed' });
  assert.deepEqual(filterCrmLeads(initialDashboardLeads, defaultFilters).map((lead) => lead.id), originalIds);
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
