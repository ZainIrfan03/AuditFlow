import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../../constants/api';
import { readLeadAudits } from '../../../services/workspace-api';
import type { AuditRecord } from '../../../types/audit';
import { useAuditPreview } from './useAuditPreview';

/** Adds findings and evidence to one lead's runs. Sample runs already include them. */
export function useAuditDetails(auditId?: string) {
  const preview = useAuditPreview();
  const leadId = preview.audits.find(({ id }) => id === auditId)?.leadId ?? '';
  const leadRuns = preview.audits.filter((run) => run.leadId === leadId);
  // A new status changes the key, so the details load again when a run moves on.
  const runStates = leadRuns.map(({ id, status }) => `${id}:${status}`).join();
  const details = useQuery({
    queryKey: queryKeys.leadAudits(leadId, runStates), queryFn: () => readLeadAudits(leadId),
    enabled: preview.isLive && Boolean(leadId), placeholderData: keepPreviousData,
  });
  const detailsById = new Map(details.data?.map((run) => [run.id, run]));
  const audits: AuditRecord[] = preview.isLive ? leadRuns.flatMap(({ lead, id }) => {
    const run = detailsById.get(id);
    return run ? [{ ...run, lead }] : [];
  }) : preview.audits;

  return { ...preview, audits, isLoading: details.isLoading || details.isPlaceholderData, error: details.error, reload: details.refetch };
}
