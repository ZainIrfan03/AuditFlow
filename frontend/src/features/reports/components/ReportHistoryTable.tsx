import { ArrowRight, FileText, SearchX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { auditDateFormatter, auditRunScopeOptions } from '../../../constants/audits';
import { reportDetailsPath } from '../../../constants/routes';
import { reportEmailLabels, reportEmailTones, reportStatusLabels, reportStatusTones, workspaceReportsContent } from '../../../constants/workspace-reports';
import type { ReportRecord } from '../../../types/report';

export function ReportHistoryTable({ reports }: { reports: readonly ReportRecord[] }) {
  if (!reports.length) {
    return (
      <div className="report-empty">
        <span className="report-icon"><SearchX size={22} aria-hidden="true" /></span>
        <h3>{workspaceReportsContent.emptyTitle}</h3>
        <p>{workspaceReportsContent.emptyDescription}</p>
      </div>
    );
  }

  return (
    <table className="report-history-table" role="table">
      <caption className="sr-only">{workspaceReportsContent.historyTitle}</caption>
      <thead role="rowgroup">
        <tr role="row">
          <th scope="col">{workspaceReportsContent.business}</th>
          <th scope="col">{workspaceReportsContent.scope}</th>
          <th scope="col">{workspaceReportsContent.reportStatus}</th>
          <th scope="col">{workspaceReportsContent.emailStatus}</th>
          <th scope="col">{workspaceReportsContent.generated}</th>
          <th scope="col"><span className="sr-only">{workspaceReportsContent.actions}</span></th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {reports.map(({ audit, status, emailStatus, generatedAt }) => {
          const action = status === 'review' ? workspaceReportsContent.review : workspaceReportsContent.preview;
          return (
            <tr key={audit.id} role="row">
              <th scope="row" role="rowheader">
                <div className="report-business">
                  <span className="report-icon"><FileText size={17} aria-hidden="true" /></span>
                  <span><strong>{audit.lead.businessName}</strong><small>{audit.lead.website.replace(/^https?:\/\//, '')}</small></span>
                </div>
              </th>
              <td role="cell">
                <span className="report-mobile-label" aria-hidden="true">{workspaceReportsContent.scope}</span>
                {auditRunScopeOptions.find(({ value }) => value === audit.scope)?.label}
              </td>
              <td role="cell">
                <span className="report-mobile-label" aria-hidden="true">{workspaceReportsContent.reportStatus}</span>
                <StatusBadge tone={reportStatusTones[status]}>{reportStatusLabels[status]}</StatusBadge>
              </td>
              <td role="cell">
                <span className="report-mobile-label" aria-hidden="true">{workspaceReportsContent.emailStatus}</span>
                <StatusBadge tone={reportEmailTones[emailStatus]}>{reportEmailLabels[emailStatus]}</StatusBadge>
              </td>
              <td role="cell">
                <span className="report-mobile-label" aria-hidden="true">{workspaceReportsContent.generated}</span>
                <time dateTime={generatedAt}>{auditDateFormatter.format(new Date(generatedAt))}</time>
              </td>
              <td role="cell">
                <Link className="report-text-link" to={reportDetailsPath(audit.id)} aria-label={`${action} report for ${audit.lead.businessName}`}>
                  {action}<ArrowRight size={15} aria-hidden="true" />
                </Link>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
