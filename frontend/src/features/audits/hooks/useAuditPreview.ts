import { useWorkspace } from '../../../contexts/workspace-context';
import type { AuditRecord } from '../../../types/audit';

export function useAuditPreview() {
  const { isLive, leads, auditRuns, retryAudit, reportChanges } = useWorkspace();
  const leadsById = new Map(leads.map((lead) => [lead.id, lead]));
  const audits: AuditRecord[] = auditRuns.flatMap((audit) => {
    const lead = leadsById.get(audit.leadId);
    return lead ? [{ ...audit, lead }] : [];
  });

  return { isLive, audits, retryAudit, reportChanges };
}
