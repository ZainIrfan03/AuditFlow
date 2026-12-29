import test from 'node:test';
import assert from 'node:assert/strict';
import { demoAppointments } from '../src/constants/appointment-fixtures.ts';
import { demoAuditRuns } from '../src/constants/audit-fixtures.ts';
import { initialDashboardLeads } from '../src/constants/dashboard.ts';
import { demoReportStates } from '../src/constants/report-fixtures.ts';
import { createDemoTimeline } from '../src/lib/demo-timeline.ts';
import { getCategoryNote } from '../src/lib/category-note.ts';
import { addLeadSchema } from '../src/features/leads/schemas/add-lead.ts';
import { runAuditSchema } from '../src/features/leads/schemas/run-audit.ts';

const timeline = createDemoTimeline({
  leads: initialDashboardLeads, auditRuns: demoAuditRuns, reportStates: demoReportStates, appointments: demoAppointments,
});
const titlesFor = (id) => timeline.filter(({ leadId }) => leadId === id).map(({ title }) => title);

test('timeline entries are unique, newest first, and belong to a known lead', () => {
  assert.equal(new Set(timeline.map(({ id }) => id)).size, timeline.length);
  const leadIds = new Set(initialDashboardLeads.map(({ id }) => id));
  timeline.forEach((event, index) => {
    assert.ok(leadIds.has(event.leadId));
    assert.ok(['system', 'agency'].includes(event.actor));
    assert.ok(index === 0 || timeline[index - 1].at >= event.at);
  });
});

test('every lead starts with its creation, and drafts have no approval entry', () => {
  for (const { id } of initialDashboardLeads) assert.equal(titlesFor(id).at(-1), 'Lead created');
  assert.ok(!titlesFor('lead-beacon').includes('Report approved'));
  assert.ok(titlesFor('lead-summit').includes('Report email failed'));
  assert.ok(!titlesFor('lead-summit').includes('Report email accepted for delivery'));
});

test('a running audit has no finish entry', () => {
  const runningAudit = demoAuditRuns.find(({ status }) => status === 'running');
  assert.equal(runningAudit.finishedAt, undefined);
  for (const run of demoAuditRuns.filter(({ id }) => id !== runningAudit.id)) assert.ok(run.finishedAt > run.requestedAt, run.id);
});

test('category notes need a specific category and a checked optimization module', () => {
  const modules = [{ type: 'optimization', checked: 8 }];
  assert.match(getCategoryNote({ category: { name: 'Clinic', source: 'manual' }, modules }), /clinics/);
  assert.equal(getCategoryNote({ category: { name: 'Clinic', source: 'general' }, modules }), undefined);
  assert.equal(getCategoryNote({ category: { name: 'Clinic', source: 'manual' }, modules: [{ type: 'technical', checked: 10 }] }), undefined);
  assert.equal(getCategoryNote({ modules }), undefined);
});

test('manual categories are limited to the supported list and may be left automatic', () => {
  assert.ok(runAuditSchema.safeParse({ category: '' }).success);
  assert.ok(runAuditSchema.safeParse({ category: 'Real Estate' }).success);
  assert.equal(runAuditSchema.safeParse({ category: 'Bakery' }).success, false);
  assert.equal(addLeadSchema.parse(initialDashboardLeads.find(({ id }) => id === 'lead-apex')).manualCategory, 'Clinic');
});
