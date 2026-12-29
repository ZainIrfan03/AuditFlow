import { demoReportMetadata } from '../constants/report-fixtures.ts';
import { appointmentDetailsPath, auditResultPath, editLeadDraftPath, reportDetailsPath } from '../constants/routes.ts';
import { workflowContent } from '../constants/workspace-workflow.ts';
import type { Lead } from '../types/lead';
import { getAuditReadiness, isHttpUrl } from './audit-readiness.ts';
import type { getLeadWorkflow } from './lead-workflow';

export function getLeadActions(lead: Lead, workflow: ReturnType<typeof getLeadWorkflow>, queuedReportIds: readonly string[]) {
  const { audit, report, appointment, needsReview } = workflow;
  const needsLocalDetails = !audit && lead.auditScope === 'local' && getAuditReadiness(lead)[0].missing === 'location';
  const attention = [
    report && needsReview ? { label: workflowContent.partialReview, path: reportDetailsPath(report.id) } : null,
    report && demoReportMetadata[report.id]?.emailStatus === 'failed' && !queuedReportIds.includes(report.id)
      ? { label: workflowContent.failedEmail, path: reportDetailsPath(report.id) } : null,
    !audit && !isHttpUrl(lead.website) ? { label: workflowContent.missingWebsite, path: editLeadDraftPath(lead.id) } : null,
    needsLocalDetails ? { label: workflowContent.missingLocation, path: editLeadDraftPath(lead.id) } : null,
    audit?.status === 'failed' ? { label: workflowContent.reviewFailedAudit, path: auditResultPath(audit.id) } : null,
  ].filter((action) => action !== null);
  const nextAction = attention[0] ?? (
    audit?.status === 'processing' || audit?.status === 'queued' ? { label: workflowContent.reviewAuditProgress, path: auditResultPath(audit.id) }
      : appointment ? { label: workflowContent.viewAppointment, path: appointmentDetailsPath(appointment.id) }
      : report ? { label: workflowContent.viewReport, path: reportDetailsPath(report.id) }
      : audit ? { label: workflowContent.viewAudit, path: auditResultPath(audit.id) }
      : { label: workflowContent.editDetails, path: editLeadDraftPath(lead.id) }
  );

  return { attention, nextAction };
}
