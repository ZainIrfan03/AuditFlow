import { ArrowRight, FileText, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { auditDateFormatter, auditRunScopeOptions, auditRunStatusLabels, auditRunStatusTones, auditsContent } from '../../../constants/audits';
import { liveAuditContent } from '../../../constants/live-workspace';
import { auditResultPath, leadDetailsPath, reportDetailsPath } from '../../../constants/routes';
import { reportStatusLabels, reportStatusTones } from '../../../constants/workspace-reports';
import { workflowContent } from '../../../constants/workspace-workflow';
import { scoringConfigVersion } from '../../../constants/audit-checks';
import { getAuditTotals } from '../../../lib/audit-scoring';
import { isAuditActive } from '../../../lib/lead-workflow';
import type { AuditRecord } from '../../../types/audit';
import type { ReportStatus } from '../../../types/report';
import { AuditModuleResults } from './AuditModuleResults';

interface AuditResultContentProps {
  audit: AuditRecord;
  isLive: boolean;
  reportStatus?: ReportStatus;
  queuedRetryId?: string;
  hasActiveAudit: boolean;
  historySearch: string;
  onRetry: () => void;
}

export function AuditResultContent({ audit, isLive, reportStatus, queuedRetryId, hasActiveAudit, historySearch, onRetry }: AuditResultContentProps) {
  const { score, coverage } = getAuditTotals(audit.modules);
  const retryContent = isLive ? liveAuditContent : auditsContent;
  const scopeLabel = auditRunScopeOptions.find(({ value }) => value === audit.scope)?.label;
  const reportAction = reportStatus === 'draft' ? auditsContent.reviewReport : auditsContent.viewReport;

  return (
    <div className="audit-result-grid">
      <aside className="audit-result-summary" aria-labelledby="audit-run-heading">
        <h2 id="audit-run-heading">{auditsContent.runDetails}</h2>
        {!isAuditActive(audit) && (
          <div className="audit-overall">
            <p><span>{auditsContent.overallScore}</span><strong>{score ?? auditsContent.notAvailable}{score != null && <small> / 100</small>}</strong></p>
            <p><span>{auditsContent.coverageLabel}</span><strong>{coverage ?? auditsContent.notAvailable}{coverage != null && <small>%</small>}</strong></p>
          </div>
        )}
        <dl>
          <div>
            <dt>{auditsContent.statusFilter}</dt>
            <dd><StatusBadge tone={auditRunStatusTones[audit.status]}>{auditRunStatusLabels[audit.status]}</StatusBadge></dd>
          </div>
          <div><dt>{auditsContent.scopeFilter}</dt><dd>{scopeLabel}</dd></div>
          {audit.category && <div><dt>{auditsContent.category}</dt><dd>{audit.category.name}<small>{auditsContent.categorySources[audit.category.source]}</small>{audit.category.source === 'general' && <Link className="audit-category-link" to={leadDetailsPath(audit.leadId)}>{auditsContent.setCategory}</Link>}</dd></div>}
          {!isAuditActive(audit) && <div><dt>{auditsContent.scoringVersion}</dt><dd>{audit.scoringVersion ?? scoringConfigVersion}</dd></div>}
          <div>
            <dt>{auditsContent.requestedColumn}</dt>
            <dd><time dateTime={audit.requestedAt}>{auditDateFormatter.format(new Date(audit.requestedAt))}</time></dd>
          </div>
        </dl>
        {audit.report && reportStatus && (
          <div className="audit-result-actions">
            <p><FileText size={16} aria-hidden="true" />{auditsContent.reportLabel}<StatusBadge tone={reportStatusTones[reportStatus]}>{reportStatusLabels[reportStatus]}</StatusBadge></p>
            <Link className="button button--secondary" to={reportDetailsPath(audit.id)} state={{ auditHistorySearch: historySearch }}>
              {reportAction}
            </Link>
          </div>
        )}
        {audit.status === 'failed' && (
          <div className="audit-result-actions">
            {queuedRetryId ? (
              <Link className="button button--secondary" to={auditResultPath(queuedRetryId)} state={{ auditHistorySearch: historySearch }}>
                {retryContent.viewRetry}<ArrowRight size={15} aria-hidden="true" />
              </Link>
            ) : hasActiveAudit ? <p>{workflowContent.auditActive}</p> : (
              <button type="button" className="button button--secondary" onClick={onRetry}>
                <RotateCcw size={16} aria-hidden="true" />{retryContent.retry}
              </button>
            )}
          </div>
        )}
        {audit.retryOf && <p className="audit-result-actions" role="status">{retryContent.retryQueued}</p>}
      </aside>

      <section className="audit-result-body" aria-labelledby="audit-results-title">
        <h2 id="audit-results-title">{auditsContent.resultsTitle}</h2>
        <AuditModuleResults modules={audit.modules} />
      </section>
    </div>
  );
}
