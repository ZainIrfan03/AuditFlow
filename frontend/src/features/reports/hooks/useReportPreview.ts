import { demoReportMetadata } from '../../../constants/report-fixtures';
import { initialLeadFormConfiguration } from '../../../constants/lead-form';
import { initialWorkspaceSettings } from '../../../constants/settings';
import { useWorkspacePreview } from '../../../contexts/WorkspacePreviewContext';
import { createReportSnapshot } from '../../../lib/report-snapshot';
import type { ReportRecord } from '../../../types/report';
import { useAuditPreview } from '../../audits/hooks/useAuditPreview';

export function useReportPreview() {
  const { audits, queuedDemoReportIds } = useAuditPreview();
  const { leadFormConfiguration, workspaceSettings, queueDemoReportEmail, queuedDemoReports } = useWorkspacePreview();
  const reports: ReportRecord[] = audits.flatMap((audit) => {
    const metadata = demoReportMetadata[audit.id];
    if (!audit.report || !metadata) return [];

    const queuedSnapshot = queuedDemoReports[audit.id];
    const isQueued = Boolean(queuedSnapshot);
    const isSent = metadata.emailStatus === 'sent';
    const status = audit.report === 'ready' ? 'ready' : isQueued ? 'approved' : 'review';
    const snapshot = queuedSnapshot ?? createReportSnapshot(
      audit,
      isSent ? initialLeadFormConfiguration : leadFormConfiguration,
      isSent ? initialWorkspaceSettings : workspaceSettings,
      metadata.generatedAt,
    );
    return [{ audit, ...metadata, emailStatus: isQueued ? 'pending' : metadata.emailStatus, status, snapshot, isFrozen: isQueued || isSent }];
  });

  return { reports, queueDemoReportEmail, queuedDemoReportIds };
}
