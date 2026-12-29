import { workflowContent } from '../constants/workspace-workflow.ts';
import type { Appointment } from '../types/appointment';
import type { AuditRun } from '../types/audit';
import type { Lead } from '../types/lead';
import { qualifyLead } from './lead-qualification.ts';

export function getLeadWorkflow(lead: Lead, runs: readonly AuditRun[], appointments: readonly Appointment[], queuedReportIds: readonly string[]) {
  const leadRuns = runs.filter(({ leadId }) => leadId === lead.id);
  const audit = leadRuns.find(({ scope }) => scope === lead.auditScope) ?? leadRuns[0];
  const report = leadRuns.find((run) => run.scope === lead.auditScope && run.report) ?? leadRuns.find((run) => run.report);
  const appointment = appointments.find(({ leadId, status }) => leadId === lead.id && status !== 'canceled');
  const needsReview = report?.report === 'partial' && !queuedReportIds.includes(report.id);
  const qualification = qualifyLead(lead, audit);
  const stageByAudit = { queued: workflowContent.queuedStage, processing: workflowContent.runningStage, failed: workflowContent.failedStage };
  const auditStage = audit && (audit.status === 'queued' || audit.status === 'processing' || audit.status === 'failed') ? stageByAudit[audit.status] : undefined;
  const crmStage = appointment ? workflowContent.bookedStage : auditStage ?? (report ? needsReview ? workflowContent.reviewStage : workflowContent.readyStage : lead.crmStage);
  return { audit, report, appointment, needsReview, qualification, crmStage };
}
