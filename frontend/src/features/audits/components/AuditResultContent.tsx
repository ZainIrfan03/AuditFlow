import { ArrowRight, FileText, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { auditDateFormatter, auditRunScopeOptions, auditRunStatusLabels, auditRunStatusTones, auditsContent } from '../../../constants/audits';
import { auditResultPath, reportDetailsPath } from '../../../constants/routes';
import type { AuditRecord } from '../../../types/audit';
import { AuditModuleResults } from './AuditModuleResults';

interface AuditResultContentProps {
  audit: AuditRecord;
  isReportApproved: boolean;
  queuedRetryId?: string;
  historySearch: string;
  onRetry: () => void;
}

export function AuditResultContent({ audit, isReportApproved, queuedRetryId, historySearch, onRetry }: AuditResultContentProps) {
  const needsReportReview = audit.report === 'partial' && !isReportApproved;
  const scopeLabel = auditRunScopeOptions.find(({ value }) => value === audit.scope)?.label;
  const reportAction = needsReportReview ? auditsContent.reviewReport : auditsContent.viewReport;
  const reportLabel = isReportApproved ? auditsContent.reportApproved : needsReportReview ? auditsContent.reportPartial : auditsContent.reportReady;

  return (
    <div className="audit-result-grid">
      <aside className="audit-result-summary" aria-labelledby="audit-run-heading">
        <h2 id="audit-run-heading">{auditsContent.runDetails}</h2>
        <dl>
          <div>
            <dt>{auditsContent.statusFilter}</dt>
            <dd><StatusBadge tone={auditRunStatusTones[audit.status]}>{auditRunStatusLabels[audit.status]}</StatusBadge></dd>
          </div>
          <div><dt>{auditsContent.scopeFilter}</dt><dd>{scopeLabel}</dd></div>
          <div>
            <dt>{auditsContent.requestedColumn}</dt>
            <dd><time dateTime={audit.requestedAt}>{auditDateFormatter.format(new Date(audit.requestedAt))}</time></dd>
          </div>
        </dl>
        {audit.report && (
          <div className="audit-result-actions">
            <p><FileText size={16} aria-hidden="true" />{reportLabel}</p>
            <Link className="button button--secondary" to={reportDetailsPath(audit.id)} state={{ auditHistorySearch: historySearch }}>
              {reportAction}
            </Link>
          </div>
        )}
        {audit.status === 'failed' && (
          <div className="audit-result-actions">
            {queuedRetryId ? (
              <Link className="button button--secondary" to={auditResultPath(queuedRetryId)} state={{ auditHistorySearch: historySearch }}>
                {auditsContent.viewRetry}<ArrowRight size={15} aria-hidden="true" />
              </Link>
            ) : (
              <button type="button" className="button button--secondary" onClick={onRetry}>
                <RotateCcw size={16} aria-hidden="true" />{auditsContent.retry}
              </button>
            )}
          </div>
        )}
        {audit.retryOf && <p className="audit-result-actions" role="status">{auditsContent.retryQueued}</p>}
      </aside>

      <section className="audit-result-body" aria-labelledby="audit-results-title">
        <h2 id="audit-results-title">{auditsContent.resultsTitle}</h2>
        <AuditModuleResults modules={audit.modules} />
      </section>
    </div>
  );
}
