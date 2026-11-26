import { demoReportMetadata } from '../../../constants/report-fixtures';
import { useWorkspacePreview } from '../../../contexts/WorkspacePreviewContext';
import type { ReportRecord } from '../../../types/report';
import { useAuditPreview } from '../../audits/hooks/useAuditPreview';

export function useReportPreview() {
  const { audits, activity, queuedDemoReportIds } = useAuditPreview();
  const { leadFormConfiguration, workspaceSettings, queueDemoReportEmail } = useWorkspacePreview();
  const reports: ReportRecord[] = audits.flatMap((audit) => {
    const metadata = demoReportMetadata[audit.id];
    if (!audit.report || !metadata) return [];

    const isQueued = queuedDemoReportIds.includes(audit.id);
    const status = audit.report === 'ready' ? 'ready' : isQueued ? 'approved' : 'review';
    return [{ audit, ...metadata, emailStatus: isQueued ? 'pending' : metadata.emailStatus, status }];
  });

  return { reports, activity, branding: leadFormConfiguration, workspaceSettings, queueDemoReportEmail, queuedDemoReportIds };
}
