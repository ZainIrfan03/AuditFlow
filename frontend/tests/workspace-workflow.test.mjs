import assert from 'node:assert/strict';
import { test } from 'node:test';
import { demoAuditRuns } from '../src/constants/audit-fixtures.ts';
import { demoAppointments } from '../src/constants/appointment-fixtures.ts';
import { initialDashboardLeads } from '../src/constants/dashboard.ts';
import { initialLeadFormConfiguration } from '../src/constants/lead-form.ts';
import { initialWorkspaceSettings } from '../src/constants/settings.ts';
import { workflowContent } from '../src/constants/workspace-workflow.ts';
import { getAuditComparison } from '../src/lib/audit-comparison.ts';
import { getAuditReadiness } from '../src/lib/audit-readiness.ts';
import { qualifyLead } from '../src/lib/lead-qualification.ts';
import { getLeadWorkflow } from '../src/lib/lead-workflow.ts';
import { createReportSnapshot } from '../src/lib/report-snapshot.ts';
import { getLeadActions } from '../src/lib/workspace-actions.ts';

test('readiness evaluates each selected module and recognizes a Maps link', () => {
  const input = { auditScope: 'all', website: 'https://studio.example', location: '', mapsUrl: 'https://studio.example/contact' };
  assert.deepEqual(getAuditReadiness(input).map(({ missing }) => missing), [null, 'location', null]);
  assert.deepEqual(getAuditReadiness({ ...input, mapsUrl: 'https://maps.app.goo.gl/abc' }).map(({ missing }) => missing), [null, null, null]);
  assert.deepEqual(getAuditReadiness({ ...input, website: 'https:studio.example', auditScope: 'local' }), [{ type: 'local', missing: 'website' }]);
});

test('priority uses verified findings and requires full coverage before assigning low', () => {
  const evergreen = demoAuditRuns.find(({ id }) => id === 'audit-evergreen-all');
  assert.equal(qualifyLead({ email: '' }, evergreen).priority, 'high');
  const partial = demoAuditRuns.find(({ id }) => id === 'audit-beacon-all');
  assert.equal(qualifyLead({ email: 'contact@example.com' }, partial).priority, 'medium');
  const partialWithoutFindings = { ...partial, modules: partial.modules.map((module) => ({ ...module, findings: [] })) };
  assert.equal(qualifyLead({ email: 'contact@example.com' }, partialWithoutFindings).priority, 'not-scored');
});

test('approved partial reports leave attention and keep their linked report route', () => {
  const beacon = initialDashboardLeads.find(({ id }) => id === 'lead-beacon');
  const awaitingReview = getLeadWorkflow(beacon, demoAuditRuns, demoAppointments, []);
  assert.equal(awaitingReview.crmStage, workflowContent.reviewStage);
  assert.equal(getLeadActions(beacon, awaitingReview, []).nextAction.label, workflowContent.partialReview);

  const queuedReportIds = ['audit-beacon-all'];
  const approved = getLeadWorkflow(beacon, demoAuditRuns, demoAppointments, queuedReportIds);
  assert.equal(approved.crmStage, workflowContent.readyStage);
  assert.deepEqual(getLeadActions(beacon, approved, queuedReportIds), {
    attention: [], nextAction: { label: workflowContent.viewReport, path: '/reports/audit-beacon-all' },
  });
});

test('re-audits compare only complete modules with matching check sets', () => {
  const current = demoAuditRuns.find(({ id }) => id === 'audit-evergreen-all');
  const comparison = getAuditComparison(current, demoAuditRuns);
  assert.equal(comparison.previous.id, 'audit-evergreen-before');
  assert.equal(comparison.modules[0].resolved[0].title, 'Homepage has no canonical URL');
  assert.equal(comparison.modules[0].added[0].title, 'Homepage is missing a meta description');
  assert.match(comparison.modules[2].open[0].earlierFinding.evidence.observedValue, /2.6 MB/);
  assert.match(comparison.modules[2].open[0].finding.evidence.observedValue, /1.8 MB/);

  const reducedCoverage = { ...current, modules: current.modules.map((module) => ({ ...module, checkSetId: 'different-coverage' })) };
  assert.equal(getAuditComparison(reducedCoverage, demoAuditRuns), undefined);
});

test('saved report versions preserve evidence and branding without recipient data', () => {
  const audit = structuredClone(demoAuditRuns.find(({ id }) => id === 'audit-evergreen-all'));
  const lead = initialDashboardLeads.find(({ id }) => id === audit.leadId);
  const brand = { ...initialLeadFormConfiguration };
  const profile = { ...initialWorkspaceSettings };
  const snapshot = createReportSnapshot({ ...audit, lead }, brand, profile, audit.requestedAt);

  brand.agencyName = 'Updated agency';
  profile.bookingUrl = 'https://calendly.com/new-booking';
  audit.modules[0].findings[0].evidence.observedValue = 'Updated evidence';
  assert.equal(snapshot.branding.agencyName, initialLeadFormConfiguration.agencyName);
  assert.equal(snapshot.agencyProfile.bookingUrl, initialWorkspaceSettings.bookingUrl);
  assert.match(snapshot.audit.modules[0].findings[0].evidence.observedValue, /meta name/);
  assert.deepEqual(Object.keys(snapshot.audit.lead).sort(), ['businessName', 'website']);
});
