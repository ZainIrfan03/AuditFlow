import { StatusBadge } from '../../../components/ui/StatusBadge';
import { reportEmailLabels, reportEmailTones, workspaceReportsContent } from '../../../constants/workspace-reports';
import type { ReportRecord } from '../../../types/report';

const emailActionLabels = {
  'not-sent': workspaceReportsContent.send, failed: workspaceReportsContent.retry, accepted: workspaceReportsContent.resend, queued: '',
};
const emailNotes = {
  'not-sent': '', failed: workspaceReportsContent.failedNote, accepted: workspaceReportsContent.acceptedNote, queued: workspaceReportsContent.queued,
};

export function ReportDeliveryCard({ report, onQueue }: { report: ReportRecord; onQueue: () => void }) {
  const { status, emailStatus, audit: { lead } } = report;
  const canSend = (status === 'approved' || status === 'published') && Boolean(lead.email);
  const actionLabel = canSend ? emailActionLabels[emailStatus] : '';
  const note = status === 'draft' ? workspaceReportsContent.notSentNote : emailNotes[emailStatus];

  return (
    <section className="report-delivery" aria-labelledby="report-delivery-title">
      <header>
        <h2 id="report-delivery-title">{workspaceReportsContent.deliveryTitle}</h2>
        <StatusBadge tone={reportEmailTones[emailStatus]}>{reportEmailLabels[emailStatus]}</StatusBadge>
      </header>
      <dl><dt>{workspaceReportsContent.recipient}</dt><dd>{lead.email || workspaceReportsContent.noRecipient}</dd></dl>
      <div className="report-delivery-feedback" role="status">{note && <p>{note}</p>}</div>
      {actionLabel && <button className="button button--primary report-delivery-action" type="button" onClick={onQueue}>{actionLabel}</button>}
    </section>
  );
}
