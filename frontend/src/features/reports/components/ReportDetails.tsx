import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Info } from 'lucide-react';
import { Link, useLocation, useOutletContext, useParams } from 'react-router-dom';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { auditResultPath, reportsRoute, sampleReportPath } from '../../../constants/routes';
import { workflowContent } from '../../../constants/workspace-workflow';
import { reportStatusLabels, reportStatusTones, workspaceReportsContent } from '../../../constants/workspace-reports';
import type { useReportPreview } from '../hooks/useReportPreview';
import { ClientReportPreview } from './ClientReportPreview';
import { ReportApprovalCard } from './ReportApprovalCard';
import { ReportDeliveryCard } from './ReportDeliveryCard';

export function ReportDetails() {
  const { auditId } = useParams();
  const { state } = useLocation();
  const { reports, ...reportActions } = useOutletContext<ReturnType<typeof useReportPreview>>();
  const report = reports.find(({ audit }) => audit.id === auditId);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    headingRef.current?.focus({ preventScroll: true });
  }, [auditId]);

  return (
    <div className="workspace-reports report-details">
      <Link className="report-text-link report-back" to={reportsRoute}>
        <ArrowLeft size={16} aria-hidden="true" />{workspaceReportsContent.back}
      </Link>
      <header className="reports-heading">
        <div>
          <h1 ref={headingRef} tabIndex={-1}>{report?.audit.lead.businessName ?? workspaceReportsContent.unavailable}</h1>
          <p>{report?.audit.lead.website ?? workspaceReportsContent.unavailableDescription}</p>
        </div>
        {report && (
          <div className="report-heading-badges">
            <StatusBadge tone={reportStatusTones[report.status]}>{reportStatusLabels[report.status]}</StatusBadge>
            <span className="report-demo-label"><Info size={14} aria-hidden="true" />{workspaceReportsContent.demoLabel}</span>
          </div>
        )}
      </header>
      {report && (
        <>
          <div className="report-details-grid">
            <ClientReportPreview {...report.snapshot} />
            <div className="report-review-actions">
              <div className="report-version">
                <strong>{report.isFrozen ? workflowContent.reportSnapshot : workflowContent.reportDraft}</strong>
                <time dateTime={report.snapshot.recordedAt}>{new Date(report.snapshot.recordedAt).toLocaleString()}</time>
                <Link className="report-text-link" to={sampleReportPath(report.audit.id)}>{workflowContent.clientView}<ArrowRight size={15} aria-hidden="true" /></Link>
              </div>
              <ReportApprovalCard
                key={report.audit.id}
                report={report}
                onSaveSummary={(summary) => reportActions.saveReportSummary(report.audit.id, summary)}
                onRegenerate={() => reportActions.regenerateReportSummary(report.audit.id)}
                onApprove={() => reportActions.approveDemoReport({ ...report.snapshot, recordedAt: new Date().toISOString() })}
                onRevoke={() => reportActions.revokeDemoReport(report.audit.id)}
              />
              <ReportDeliveryCard report={report} onQueue={() => reportActions.queueDemoReportEmail(report.audit.id)} />
            </div>
          </div>
          <Link className="report-text-link report-source" to={auditResultPath(report.audit.id)} state={state}>
            {workspaceReportsContent.sourceAudit}<ArrowRight size={15} aria-hidden="true" />
          </Link>
        </>
      )}
    </div>
  );
}
