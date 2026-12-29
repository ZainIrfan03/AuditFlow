import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Info } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { WorkspaceLayout } from '../../components/layout/WorkspaceLayout';
import { apiMessages } from '../../constants/api';
import { auditsContent } from '../../constants/audits';
import { auditResultPath, auditsRoute } from '../../constants/routes';
import { liveAuditContent } from '../../constants/live-workspace';
import { getErrorMessage } from '../../lib/api-client';
import { getAuditComparison } from '../../lib/audit-comparison';
import { isAuditActive } from '../../lib/lead-workflow';
import { getReportState } from '../../lib/report-state';
import type { AuditRun } from '../../types/audit';
import { AuditResultContent } from './components/AuditResultContent';
import { AuditComparison } from './components/AuditComparison';
import { useAuditDetails } from './hooks/useAuditDetails';
import './styles/audits.css';

export function AuditResultPage() {
  const { auditId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { isLive, audits, retryAudit, reportChanges, isLoading, error, reload } = useAuditDetails(auditId);
  const [retryError, setRetryError] = useState('');
  const audit = audits.find(({ id }) => id === auditId);
  const isUnavailable = !audit && !isLoading && !error;
  const comparison = audit && getAuditComparison(audit, audits);
  const queuedRetry = audits.find(({ retryOf }) => retryOf && retryOf === auditId);
  const hasActiveAudit = audits.some((run) => run.leadId === audit?.leadId && isAuditActive(run));
  const historySearch = typeof state?.auditHistorySearch === 'string' ? state.auditHistorySearch : '';
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    headingRef.current?.focus({ preventScroll: true });
  }, [auditId]);

  async function startRetry(failedRun: AuditRun) {
    setRetryError('');
    try {
      const retryId = await retryAudit(failedRun);
      navigate(auditResultPath(retryId), { state: { auditHistorySearch: historySearch } });
    } catch (error) {
      setRetryError(getErrorMessage(error));
    }
  }

  return (
    <WorkspaceLayout pageTitle={auditsContent.title} hideSearch searchQuery="" onSearchChange={() => {}}>
      <div className="audits-page audit-result-page">
        <Link className="audit-back-link" to={{ pathname: auditsRoute, search: historySearch }}>
          <ArrowLeft size={16} aria-hidden="true" />{auditsContent.backToAudits}
        </Link>
        <header className="audits-page-heading">
          <div>
            <h1 ref={headingRef} tabIndex={-1}>{audit?.lead.businessName ?? (isUnavailable ? auditsContent.missingRunTitle : auditsContent.title)}</h1>
            <p>{audit?.lead.website ?? (isUnavailable ? auditsContent.missingRunDescription : liveAuditContent.loading)}</p>
          </div>
          {audit && !isLive && <span className="audit-demo-label"><Info size={15} aria-hidden="true" />{auditsContent.demoLabel}</span>}
        </header>
        {error && !audit && (
          <div role="alert"><p>{getErrorMessage(error)}</p><button className="button button--secondary" type="button" onClick={() => void reload()}>{apiMessages.retry}</button></div>
        )}
        {retryError && <p className="input-field-error" role="alert">{retryError}</p>}
        {comparison && <AuditComparison comparison={comparison} />}
        {audit && (
          <AuditResultContent
            key={audit.id}
            audit={audit}
            reportStatus={getReportState(audit.id, reportChanges)?.status}
            queuedRetryId={queuedRetry?.id}
            hasActiveAudit={hasActiveAudit}
            historySearch={historySearch}
            isLive={isLive}
            onRetry={() => void startRetry(audit)}
          />
        )}
      </div>
    </WorkspaceLayout>
  );
}
