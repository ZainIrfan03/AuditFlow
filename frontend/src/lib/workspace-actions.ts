import { appointmentDetailsPath, auditResultPath, editLeadPath, reportDetailsPath } from '../constants/routes.ts';
import { workflowContent } from '../constants/workspace-workflow.ts';
import type { LeadRecord } from '../types/lead';
import { getAuditReadiness, isHttpUrl } from './audit-readiness.ts';
import { isAuditActive } from './lead-workflow.ts';
import type { getLeadWorkflow } from './lead-workflow';

export function getLeadActions(lead: LeadRecord, { audit, report, reportState, appointment, needsFollowUp }: ReturnType<typeof getLeadWorkflow>) {
  const needsLocalDetails = !audit && lead.auditScope === 'local' && getAuditReadiness(lead)[0].missing === 'location';
  const attention = lead.closedAt ? [] : [
    report && reportState?.status === 'draft'
      ? { label: report.report === 'partial' ? workflowContent.partialReview : workflowContent.approveReport, path: reportDetailsPath(report.id) } : null,
    report && reportState?.emailStatus === 'failed' ? { label: workflowContent.failedEmail, path: reportDetailsPath(report.id) } : null,
    appointment && needsFollowUp ? { label: workflowContent.canceledMeeting, path: appointmentDetailsPath(appointment.id) } : null,
    !audit && !isHttpUrl(lead.website) ? { label: workflowContent.missingWebsite, path: editLeadPath(lead.id) } : null,
    needsLocalDetails ? { label: workflowContent.missingLocation, path: editLeadPath(lead.id) } : null,
    audit?.status === 'failed' ? { label: workflowContent.reviewFailedAudit, path: auditResultPath(audit.id) } : null,
  ].filter((action) => action !== null);
  const nextAction = attention[0] ?? (
    audit && isAuditActive(audit) ? { label: workflowContent.reviewAuditProgress, path: auditResultPath(audit.id) }
      : appointment ? { label: workflowContent.viewAppointment, path: appointmentDetailsPath(appointment.id) }
      : report ? { label: workflowContent.viewReport, path: reportDetailsPath(report.id) }
      : audit ? { label: workflowContent.viewAudit, path: auditResultPath(audit.id) }
      : { label: workflowContent.startAudit, path: editLeadPath(lead.id) }
  );

  return { attention, nextAction };
}
