import { useEffect, useRef } from 'react';
import { ArrowLeft, Info } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { WorkspaceLayout } from '../../components/layout/WorkspaceLayout';
import { auditsContent } from '../../constants/audits';
import { auditResultPath, auditsRoute } from '../../constants/routes';
import { getAuditComparison } from '../../lib/audit-comparison';
import type { AuditRecord, AuditRun } from '../../types/audit';
import { AuditResultContent } from './components/AuditResultContent';
import { AuditComparison } from './components/AuditComparison';
import { useAuditPreview } from './hooks/useAuditPreview';
import './styles/audits.css';

export function AuditResultPage() {
  const { auditId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { audits, queueDemoAuditRetry, queuedDemoReportIds } = useAuditPreview();
  const audit = audits.find(({ id }) => id === auditId);
  const comparison = audit && getAuditComparison(audit, audits);
  const queuedRetry = audits.find(({ retryOf }) => retryOf && retryOf === auditId);
  const historySearch = typeof state?.auditHistorySearch === 'string' ? state.auditHistorySearch : '';
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    headingRef.current?.focus({ preventScroll: true });
  }, [auditId]);

  function retryAudit(failedRun: AuditRecord) {
    const retry: AuditRun = {
      id: `${failedRun.id}-retry`,
      leadId: failedRun.leadId,
      scope: failedRun.scope,
      status: 'queued',
      requestedAt: new Date().toISOString(),
      retryOf: failedRun.id,
      modules: failedRun.modules.map(({ type, total }) => ({ type, total, status: 'queued', checked: 0, findings: [] })),
    };

    queueDemoAuditRetry(retry);
    navigate(auditResultPath(retry.id), { state: { auditHistorySearch: historySearch } });
  }

  return (
    <WorkspaceLayout pageTitle={auditsContent.title} hideSearch searchQuery="" onSearchChange={() => {}}>
      <div className="audits-page audit-result-page">
        <Link className="audit-back-link" to={{ pathname: auditsRoute, search: historySearch }}>
          <ArrowLeft size={16} aria-hidden="true" />{auditsContent.backToAudits}
        </Link>
        <header className="audits-page-heading">
          <div>
            <h1 ref={headingRef} tabIndex={-1}>{audit?.lead.businessName ?? auditsContent.missingRunTitle}</h1>
            <p>{audit?.lead.website ?? auditsContent.missingRunDescription}</p>
          </div>
          {audit && <span className="audit-demo-label"><Info size={15} aria-hidden="true" />{auditsContent.demoLabel}</span>}
        </header>
        {comparison && <AuditComparison comparison={comparison} />}
        {audit && (
          <AuditResultContent
            key={audit.id}
            audit={audit}
            isReportApproved={audit.report === 'partial' && queuedDemoReportIds.includes(audit.id)}
            queuedRetryId={queuedRetry?.id}
            historySearch={historySearch}
            onRetry={() => retryAudit(audit)}
          />
        )}
      </div>
    </WorkspaceLayout>
  );
}
