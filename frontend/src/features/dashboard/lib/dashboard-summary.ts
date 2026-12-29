import { isAuditActive } from '../../../lib/lead-workflow.ts';
import { getReportState } from '../../../lib/report-state.ts';
import type { Appointment } from '../../../types/appointment';
import type { AuditRun } from '../../../types/audit';
import type { Lead } from '../../../types/lead';
import type { ReportChanges } from '../../../types/report';

interface DashboardRecords {
  leads: readonly Lead[];
  auditRuns: readonly AuditRun[];
  appointments: readonly Appointment[];
  reportChanges: ReportChanges;
  now: number;
}

export function getDashboardSummary({ leads, auditRuns, appointments, reportChanges, now }: DashboardRecords) {
  const leadIds = new Set(leads.map(({ id }) => id));
  const runs = auditRuns.filter(({ leadId }) => leadIds.has(leadId));
  return {
    leads: leads.length,
    auditsInProgress: runs.filter(isAuditActive).length,
    awaitingApproval: runs.filter(({ id }) => getReportState(id, reportChanges)?.status === 'draft').length,
    upcomingConsultations: appointments.filter(({ leadId, status, startsAt }) =>
      leadIds.has(leadId) && status === 'scheduled' && Date.parse(startsAt) > now).length,
  };
}

export function filterLeads(leads: Lead[], searchQuery: string) {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return leads.filter((lead) => [lead.businessName, lead.contactName, lead.email, lead.website].some((value) => value.toLowerCase().includes(normalizedQuery)));
}
