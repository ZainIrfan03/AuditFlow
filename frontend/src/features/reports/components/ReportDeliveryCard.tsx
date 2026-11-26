import { StatusBadge } from '../../../components/ui/StatusBadge';
import { reportEmailLabels, reportEmailTones, workspaceReportsContent } from '../../../constants/workspace-reports';
import type { ReportRecord } from '../../../types/report';

export function ReportDeliveryCard({ report, isQueued, onQueue }: { report: ReportRecord; isQueued: boolean; onQueue: () => void }) {
  const { status, emailStatus, audit: { lead } } = report;
  const actionLabels = { failed: workspaceReportsContent.retry, sent: workspaceReportsContent.resend, held: workspaceReportsContent.approve };
  const actionLabel = emailStatus !== 'pending' && lead.email ? actionLabels[emailStatus] : '';

  return (
    <aside className="report-delivery" aria-labelledby="report-delivery-title">
      <header>
        <h2 id="report-delivery-title">{workspaceReportsContent.deliveryTitle}</h2>
        <StatusBadge tone={reportEmailTones[emailStatus]}>{reportEmailLabels[emailStatus]}</StatusBadge>
      </header>
      <dl><dt>{workspaceReportsContent.recipient}</dt><dd>{lead.email || workspaceReportsContent.noRecipient}</dd></dl>
      {emailStatus === 'failed' && <p>{workspaceReportsContent.failedNote}</p>}
      {status === 'review' && <p>{workspaceReportsContent.reviewNote}</p>}
      {status === 'approved' && <p>{workspaceReportsContent.approvedNote}</p>}
      {actionLabel && <button className="button button--primary report-delivery-action" type="button" onClick={onQueue}>{actionLabel}</button>}
      <div className="report-delivery-feedback" role="status">{isQueued && <p>{workspaceReportsContent.queued}</p>}</div>
    </aside>
  );
}
