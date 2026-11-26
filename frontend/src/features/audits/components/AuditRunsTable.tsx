import { ArrowRight, SearchX, Globe2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { auditsContent, auditDateFormatter, auditRunScopeOptions, auditRunStatusLabels, auditRunStatusTones } from '../../../constants/audits';
import { auditResultPath } from '../../../constants/routes';
import type { AuditRecord } from '../../../types/audit';

export function AuditRunsTable({ audits, historySearch }: { audits: readonly AuditRecord[]; historySearch: string }) {
  if (!audits.length) {
    return (
      <div className="audit-empty">
        <span className="audit-icon"><SearchX size={23} aria-hidden="true" /></span>
        <h3>{auditsContent.emptyTitle}</h3>
        <p>{auditsContent.emptyDescription}</p>
      </div>
    );
  }

  return (
    <table className="audit-runs-table" role="table">
      <caption className="sr-only">{auditsContent.tableTitle}</caption>
      <thead role="rowgroup">
        <tr role="row">
          <th scope="col">{auditsContent.businessColumn}</th>
          <th scope="col">{auditsContent.scopeFilter}</th>
          <th scope="col">{auditsContent.statusFilter}</th>
          <th scope="col">{auditsContent.requestedColumn}</th>
          <th scope="col"><span className="sr-only">{auditsContent.actionsColumn}</span></th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {audits.map((audit) => {
          const scopeLabel = auditRunScopeOptions.find(({ value }) => value === audit.scope)?.label;
          const actionLabel = audit.status === 'queued' || audit.status === 'processing'
            ? auditsContent.viewRun
            : auditsContent.viewResults;
          const dateLabel = auditDateFormatter.format(new Date(audit.requestedAt));

          return (
            <tr key={audit.id} role="row">
              <th scope="row" role="rowheader">
                <div className="audit-business">
                  <span className="audit-icon"><Globe2 size={17} aria-hidden="true" /></span>
                  <div><strong>{audit.lead.businessName}</strong><span>{audit.lead.website.replace(/^https?:\/\//, '')}</span></div>
                </div>
              </th>
              <td role="cell">
                <span className="audit-mobile-label" aria-hidden="true">{auditsContent.scopeFilter}</span>
                {scopeLabel}
              </td>
              <td role="cell">
                <span className="audit-mobile-label" aria-hidden="true">{auditsContent.statusFilter}</span>
                <StatusBadge tone={auditRunStatusTones[audit.status]}>{auditRunStatusLabels[audit.status]}</StatusBadge>
              </td>
              <td role="cell">
                <span className="audit-mobile-label" aria-hidden="true">{auditsContent.requestedColumn}</span>
                <time dateTime={audit.requestedAt}>{dateLabel}</time>
              </td>
              <td role="cell">
                <Link
                  className="audit-view"
                  to={auditResultPath(audit.id)}
                  state={{ auditHistorySearch: historySearch }}
                  aria-label={`${actionLabel} for ${audit.lead.businessName}, ${scopeLabel}, ${dateLabel}`}
                >
                  {actionLabel}<ArrowRight size={15} aria-hidden="true" />
                </Link>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
