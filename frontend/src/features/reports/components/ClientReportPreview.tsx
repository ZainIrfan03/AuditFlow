import { ArrowUpRight, FileText } from 'lucide-react';
import { AuditCheckList } from '../../../components/audit/AuditCheckList';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { auditModuleLabels, auditRunStatusLabels, auditRunStatusTones } from '../../../constants/audits';
import { workspaceReportsContent } from '../../../constants/workspace-reports';
import { workflowContent } from '../../../constants/workspace-workflow';
import { getCategoryNote } from '../../../lib/category-note';
import { getAuditTotals } from '../../../lib/audit-scoring';
import type { ReportSnapshot } from '../../../types/report';

const severityOrder = { high: 0, medium: 1, low: 2 };

export function ClientReportPreview({ audit, branding, agencyProfile, summary }: Omit<ReportSnapshot, 'recordedAt'>) {
  const verifiedFindings = audit.modules
    .filter(({ status, checked }) => checked > 0 && (status === 'completed' || status === 'partial'))
    .flatMap(({ type, findings }) => findings.map((finding) => ({ ...finding, type })))
    .sort((first, second) => severityOrder[first.severity] - severityOrder[second.severity]);
  const categoryNote = getCategoryNote(audit);
  const topActions = verifiedFindings.slice(0, 3);
  const { score: overallScore, coverage } = getAuditTotals(audit.modules);

  return (
    <article className="client-report" aria-labelledby="client-report-title" style={{ borderBlockStartColor: branding.brandColor }}>
      <header className="client-report-brand">
        {branding.logoDataUrl
          ? <img src={branding.logoDataUrl} alt="" />
          : <span className="report-icon"><FileText size={22} aria-hidden="true" /></span>}
        <div>
          <p>{branding.agencyName}</p>
          <h2 id="client-report-title">{workspaceReportsContent.reportTitle}</h2>
        </div>
      </header>

      <section className="client-report-summary" aria-labelledby="client-summary-title">
        <h3 id="client-summary-title">{workspaceReportsContent.summaryTitle}</h3>
        <p>{workspaceReportsContent.preparedFor} <strong>{audit.lead.businessName}</strong></p>
        <p>{summary}</p>
        {categoryNote && <p>{categoryNote}</p>}
        <dl>
          <div><dt>{workspaceReportsContent.overallScore}</dt><dd>{overallScore ?? workspaceReportsContent.notAvailable}{overallScore != null && <small> / 100</small>}</dd></div>
          <div><dt>{workspaceReportsContent.coverage}</dt><dd>{coverage ?? workspaceReportsContent.notAvailable}{coverage != null && <small>%</small>}</dd></div>
          <div><dt>{workspaceReportsContent.findingCount}</dt><dd>{verifiedFindings.length}</dd></div>
        </dl>
        {coverage != null && coverage < 100 && <p>{workspaceReportsContent.coverageNote}</p>}
      </section>

      {topActions.length > 0 && (
        <section className="client-report-actions" aria-labelledby="client-actions-title">
          <h3 id="client-actions-title">{workflowContent.topActions}</h3>
          <ol>{topActions.map(({ type, title, recommendation }) => (
            <li key={`${type}-${title}`}><strong>{title}</strong><p>{recommendation}</p></li>
          ))}</ol>
        </section>
      )}

      <details className="client-report-findings" open>
        <summary>{workflowContent.reportFindings}</summary>
        {audit.modules.map(({ type, status, score, coverage: moduleCoverage, note, checks, findings }) => (
        <section className="client-report-module" key={type}>
          <header>
            <h3>{auditModuleLabels[type]}</h3>
            <StatusBadge tone={auditRunStatusTones[status]}>{auditRunStatusLabels[status]}</StatusBadge>
          </header>
          {score != null && <p className="client-report-score">{workspaceReportsContent.score} <strong>{score} / 100</strong> · {workspaceReportsContent.coverage} <strong>{moduleCoverage}%</strong></p>}
          {checks.length > 0 && <AuditCheckList checks={checks} />}
          {note && <p>{note}</p>}
          {findings.length > 0 ? (
            <ul>{findings.map(({ title, explanation, recommendation }) => (
              <li key={title}>
                <h4>{title}</h4>
                <p>{explanation}</p>
                <div className="client-recommendation"><strong>{workspaceReportsContent.recommendedFix}</strong><p>{recommendation}</p></div>
              </li>
            ))}</ul>
          ) : status === 'completed' && <p>{workspaceReportsContent.noFindings}</p>}
        </section>
        ))}
      </details>
      <footer className="client-report-contact">
        <div>
          <h3>{workspaceReportsContent.contactTitle}</h3>
          <p>{agencyProfile.contactEmail}</p>
          {agencyProfile.phone && <p>{agencyProfile.phone}</p>}
          {agencyProfile.website && <p>{agencyProfile.website}</p>}
          {agencyProfile.location && <p>{agencyProfile.location}</p>}
        </div>
        {agencyProfile.bookingUrl && (
          <a className="button button--primary" href={agencyProfile.bookingUrl} target="_blank" rel="noopener noreferrer">
            {workspaceReportsContent.bookConsultation}<ArrowUpRight size={16} aria-hidden="true" />
          </a>
        )}
      </footer>
    </article>
  );
}
