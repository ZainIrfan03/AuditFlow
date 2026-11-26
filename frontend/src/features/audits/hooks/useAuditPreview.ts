import { demoAuditRuns } from '../../../constants/audit-fixtures';
import { useWorkspacePreview } from '../../../contexts/WorkspacePreviewContext';
import type { AuditRecord } from '../../../types/audit';

export function useAuditPreview() {
  const { leads, activity, demoAuditRetries, queueDemoAuditRetry, queuedDemoReportIds } = useWorkspacePreview();
  const leadsById = new Map(leads.map((lead) => [lead.id, lead]));
  const audits: AuditRecord[] = [...demoAuditRetries, ...demoAuditRuns].flatMap((audit) => {
    const lead = leadsById.get(audit.leadId);
    return lead ? [{ ...audit, lead }] : [];
  });

  return { audits, activity, queueDemoAuditRetry, queuedDemoReportIds };
}
