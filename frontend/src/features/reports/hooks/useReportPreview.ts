import { initialLeadFormConfiguration } from '../../../constants/lead-form';
import { initialWorkspaceSettings } from '../../../constants/settings';
import { useWorkspace } from '../../../contexts/workspace-context';
import { createReportSnapshot, createReportSummary } from '../../../lib/report-snapshot';
import { getReportState } from '../../../lib/report-state';
import type { ReportRecord } from '../../../types/report';
import { useAuditPreview } from '../../audits/hooks/useAuditPreview';

export function useReportPreview() {
  const { audits } = useAuditPreview();
  const {
    leadFormConfiguration, workspaceSettings, reportChanges,
    saveReportSummary, regenerateReportSummary, approveDemoReport, queueDemoReportEmail, revokeDemoReport,
  } = useWorkspace();
  const reports: ReportRecord[] = audits.flatMap((audit) => {
    const state = getReportState(audit.id, reportChanges);
    if (!audit.report || !state) return [];

    const isFrozen = state.status !== 'draft';
    const { snapshot: approvedSnapshot, summary } = reportChanges[audit.id] ?? {};
    const snapshot = approvedSnapshot ?? createReportSnapshot(
      audit,
      isFrozen ? initialLeadFormConfiguration : leadFormConfiguration,
      isFrozen ? initialWorkspaceSettings : workspaceSettings,
      state.generatedAt,
      summary,
    );
    return [{ audit, ...state, snapshot, isFrozen, isSummaryEdited: snapshot.summary !== createReportSummary(audit) }];
  });

  return { reports, saveReportSummary, regenerateReportSummary, approveDemoReport, queueDemoReportEmail, revokeDemoReport };
}
