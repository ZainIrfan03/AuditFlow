import { useWorkspacePreview } from '../../../contexts/WorkspacePreviewContext';
import type { AuditRecord } from '../../../types/audit';

export function useAuditPreview() {
  const { leads, auditRuns, queueDemoAuditRetry, queuedDemoReportIds } = useWorkspacePreview();
  const leadsById = new Map(leads.map((lead) => [lead.id, lead]));
  const audits: AuditRecord[] = auditRuns.flatMap((audit) => {
    const lead = leadsById.get(audit.leadId);
    return lead ? [{ ...audit, lead }] : [];
  });

  return { audits, queueDemoAuditRetry, queuedDemoReportIds };
}
