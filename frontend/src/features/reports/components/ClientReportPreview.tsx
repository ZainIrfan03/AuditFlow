import { ArrowUpRight, FileText } from 'lucide-react';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { auditModuleLabels, auditRunStatusLabels, auditRunStatusTones } from '../../../constants/audits';
import { workspaceReportsContent } from '../../../constants/workspace-reports';
import type { AuditRecord } from '../../../types/audit';
import type { LeadFormConfiguration } from '../../../types/lead-form';
import type { WorkspaceSettings } from '../../../types/workspace-settings';

type ReportBranding = Pick<LeadFormConfiguration, 'agencyName' | 'brandColor' | 'logoDataUrl'>;
type ReportAgencyProfile = Pick<WorkspaceSettings, 'contactEmail' | 'phone' | 'website' | 'location' | 'bookingUrl'>;

export function ClientReportPreview({ audit, branding, agencyProfile }: { audit: AuditRecord; branding: ReportBranding; agencyProfile: ReportAgencyProfile }) {
  const findingsCount = audit.modules.reduce((total, module) => total + module.findings.length, 0);
  const completedModules = audit.modules.filter(({ status }) => status === 'completed').length;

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
        <p>{audit.report === 'partial' ? workspaceReportsContent.partialSummary : workspaceReportsContent.summaryDescription}</p>
        <dl>
          <div><dt>{workspaceReportsContent.findingCount}</dt><dd>{findingsCount}</dd></div>
          <div><dt>{workspaceReportsContent.modulesCompleted}</dt><dd>{completedModules} / {audit.modules.length}</dd></div>
        </dl>
      </section>

      {audit.modules.map(({ type, status, score, note, findings }) => (
        <section className="client-report-module" key={type}>
          <header>
            <h3>{auditModuleLabels[type]}</h3>
            <StatusBadge tone={auditRunStatusTones[status]}>{auditRunStatusLabels[status]}</StatusBadge>
          </header>
          {score != null && <p className="client-report-score">{workspaceReportsContent.score} <strong>{score} / 100</strong></p>}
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
