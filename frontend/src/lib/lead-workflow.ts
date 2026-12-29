import type { Appointment } from '../types/appointment';
import type { AuditRun } from '../types/audit';
import type { CrmStage, Lead, LeadRecord } from '../types/lead';
import type { ReportChanges } from '../types/report';
import { getLeadPriority } from './lead-priority.ts';
import { getReportState } from './report-state.ts';

export function isAuditActive({ status }: Pick<AuditRun, 'status'>) {
  return status === 'queued' || status === 'running';
}

/** Expects runs ordered from newest to oldest. */
export function getLeadWorkflow(lead: LeadRecord, runs: readonly AuditRun[], appointments: readonly Appointment[], reportChanges: ReportChanges) {
  const leadRuns = runs.filter(({ leadId }) => leadId === lead.id);
  const preferScope = (candidates: AuditRun[]) => candidates.find(({ scope }) => scope === lead.auditScope) ?? candidates[0];
  const audit = leadRuns.find(isAuditActive) ?? preferScope(leadRuns);
  const report = preferScope(leadRuns.filter((run) => run.report && getReportState(run.id, reportChanges)));
  const reportState = report && getReportState(report.id, reportChanges);
  const leadAppointments = appointments.filter(({ leadId }) => leadId === lead.id)
    .sort((first, second) => second.startsAt.localeCompare(first.startsAt));
  const appointment = leadAppointments.find(({ status }) => status === 'scheduled') ?? leadAppointments[0];

  let crmStage: CrmStage = 'new-lead';
  if (lead.closedAt) crmStage = 'closed';
  else if (appointment) crmStage = 'meeting-scheduled';
  else if (leadRuns.some(({ id }) => getReportState(id, reportChanges)?.emailStatus === 'accepted')) crmStage = 'report-sent';
  else if (report) crmStage = 'audit-completed';

  return {
    audit, report, reportState, appointment, crmStage,
    needsFollowUp: !lead.closedAt && appointment?.status === 'canceled',
    priority: getLeadPriority(lead, preferScope(leadRuns.filter(({ status }) => status === 'completed' || status === 'partial'))),
  };
}

export function deriveLead(lead: LeadRecord, ...workspace: [readonly AuditRun[], readonly Appointment[], ReportChanges]): Lead {
  const { audit, crmStage, needsFollowUp, priority } = getLeadWorkflow(lead, ...workspace);
  return { ...lead, auditStatus: audit?.status ?? 'not-started', crmStage, needsFollowUp, priority: priority.score };
}
