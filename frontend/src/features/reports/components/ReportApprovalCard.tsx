import { useState } from 'react';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { reportStatusLabels, reportStatusTones, workspaceReportsContent } from '../../../constants/workspace-reports';
import type { ReportRecord } from '../../../types/report';
import { ReportSummaryDialog } from './ReportSummaryDialog';

interface ReportApprovalCardProps {
  report: ReportRecord;
  onSaveSummary: (summary: string) => void;
  onRegenerate: () => void;
  onApprove: () => void;
  onRevoke: () => void;
}

export function ReportApprovalCard({ report: { status, snapshot, isSummaryEdited }, onSaveSummary, onRegenerate, onApprove, onRevoke }: ReportApprovalCardProps) {
  const [openDialog, setOpenDialog] = useState<'summary' | 'regenerate' | 'revoke'>();
  const [wasRegenerated, setWasRegenerated] = useState(false);
  const closeDialog = () => setOpenDialog(undefined);

  function regenerateSummary() {
    onRegenerate();
    setWasRegenerated(true);
    closeDialog();
  }

  return (
    <section className="report-delivery" aria-labelledby="report-approval-title">
      <header>
        <h2 id="report-approval-title">{workspaceReportsContent.approvalTitle}</h2>
        <StatusBadge tone={reportStatusTones[status]}>{reportStatusLabels[status]}</StatusBadge>
      </header>
      <p role="status">{workspaceReportsContent.approvalNotes[status]}</p>
      <dl><dt>{workspaceReportsContent.summarySource}</dt><dd>{isSummaryEdited ? workspaceReportsContent.summaryEdited : workspaceReportsContent.summaryTemplate}</dd></dl>
      {status === 'draft' && (
        <>
          <button className="button button--primary report-delivery-action" type="button" onClick={onApprove}>{workspaceReportsContent.approve}</button>
          <button className="button button--secondary" type="button" onClick={() => setOpenDialog('summary')}>{workspaceReportsContent.editSummary}</button>
          <button className="button button--secondary" type="button" onClick={() => isSummaryEdited ? setOpenDialog('regenerate') : regenerateSummary()}>{workspaceReportsContent.regenerate}</button>
          <div role="status">{wasRegenerated && !isSummaryEdited && <p>{workspaceReportsContent.regenerated}</p>}</div>
        </>
      )}
      {status === 'published' && (
        <button className="button button--secondary" type="button" onClick={() => setOpenDialog('revoke')}>{workspaceReportsContent.revoke}</button>
      )}
      {openDialog === 'summary' && <ReportSummaryDialog summary={snapshot.summary} onSave={onSaveSummary} onClose={closeDialog} />}
      {openDialog === 'regenerate' && (
        <ConfirmDialog title={workspaceReportsContent.regenerateTitle} description={workspaceReportsContent.regenerateDescription}
          confirmLabel={workspaceReportsContent.regenerate} cancelLabel={workspaceReportsContent.cancel}
          onConfirm={regenerateSummary} onCancel={closeDialog} />
      )}
      {openDialog === 'revoke' && (
        <ConfirmDialog title={workspaceReportsContent.revokeTitle} description={workspaceReportsContent.revokeDescription}
          confirmLabel={workspaceReportsContent.revoke} cancelLabel={workspaceReportsContent.cancel}
          onConfirm={() => { onRevoke(); closeDialog(); }} onCancel={closeDialog} />
      )}
    </section>
  );
}
