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
import { getLeadPriority } from '../src/lib/lead-priority.ts';
import { getLeadWorkflow } from '../src/lib/lead-workflow.ts';
import { createReportSnapshot } from '../src/lib/report-snapshot.ts';
import { getLeadActions } from '../src/lib/workspace-actions.ts';

test('readiness evaluates each selected module and recognizes a Maps link', () => {
  const input = { auditScope: 'all', website: 'https://studio.example', location: '', mapsUrl: 'https://studio.example/contact' };
  assert.deepEqual(getAuditReadiness(input).map(({ missing }) => missing), [null, 'location', null]);
  assert.deepEqual(getAuditReadiness({ ...input, mapsUrl: 'https://maps.app.goo.gl/abc' }).map(({ missing }) => missing), [null, null, null]);
  assert.deepEqual(getAuditReadiness({ ...input, website: 'https:studio.example', auditScope: 'local' }), [{ type: 'local', missing: 'website' }]);
});

const findLead = (id) => initialDashboardLeads.find((lead) => lead.id === id);
const findAudit = (id) => demoAuditRuns.find((audit) => audit.id === id);
const workflowFor = (lead, changes = {}, runs = demoAuditRuns, appointments = demoAppointments) => getLeadWorkflow(lead, runs, appointments, changes);

test('priority follows the four-factor formula', () => {
  assert.equal(getLeadPriority({ phone: '', location: '' }).score, 30);
  assert.equal(getLeadPriority({ phone: '1', location: 'Austin' }).score, 50);

  // Evergreen scores 92, 88, and 83: overall 88, listing matched, full coverage, both contact details.
  const { score, factors } = getLeadPriority(findLead('lead-evergreen'), findAudit('audit-evergreen-all'));
  assert.deepEqual(factors.map(({ value }) => value), [12, 100, 100, 100]);
  assert.equal(score, 65);
});

test('stages follow report delivery and bookings, never audit status', () => {
  const stageOf = (id, ...options) => workflowFor(findLead(id), ...options).crmStage;
  assert.equal(stageOf('lead-cedar'), 'new-lead');
  assert.equal(stageOf('lead-beacon'), 'audit-completed');
  assert.equal(stageOf('lead-beacon', { 'audit-beacon-all': { status: 'approved', emailStatus: 'queued' } }), 'audit-completed');
  assert.equal(stageOf('lead-summit'), 'audit-completed');
  assert.equal(stageOf('lead-apex', {}, demoAuditRuns, []), 'report-sent');
  assert.equal(stageOf('lead-evergreen'), 'meeting-scheduled');
  assert.equal(stageOf('lead-apex', { 'audit-apex-optimization': { status: 'revoked' } }, demoAuditRuns, []), 'report-sent');
});

test('a canceled meeting keeps the stage and asks for follow-up until the lead is closed', () => {
  const apex = workflowFor(findLead('lead-apex'));
  assert.equal(apex.crmStage, 'meeting-scheduled');
  assert.equal(apex.needsFollowUp, true);
  assert.equal(getLeadActions(findLead('lead-apex'), apex).nextAction.label, workflowContent.canceledMeeting);

  const closedLead = { ...findLead('lead-apex'), closedAt: '2026-12-01T00:00:00Z' };
  const closed = workflowFor(closedLead);
  assert.equal(closed.crmStage, 'closed');
  assert.equal(closed.needsFollowUp, false);
  assert.deepEqual(getLeadActions(closedLead, closed).attention, []);
});

test('every draft report needs approval, including complete ones', () => {
  const evergreen = findLead('lead-evergreen');
  const draft = workflowFor(evergreen, { 'audit-evergreen-all': { status: 'draft' } });
  assert.equal(getLeadActions(evergreen, draft).nextAction.label, workflowContent.approveReport);

  const beacon = findLead('lead-beacon');
  assert.equal(getLeadActions(beacon, workflowFor(beacon)).nextAction.label, workflowContent.partialReview);
  const approved = workflowFor(beacon, { 'audit-beacon-all': { status: 'approved' } });
  assert.deepEqual(getLeadActions(beacon, approved), {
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
