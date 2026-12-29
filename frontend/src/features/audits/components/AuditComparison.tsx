import { ArrowRight, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { auditDateFormatter, auditModuleLabels } from '../../../constants/audits';
import { auditResultPath } from '../../../constants/routes';
import { workflowContent } from '../../../constants/workspace-workflow';
import type { getAuditComparison } from '../../../lib/audit-comparison';

export function AuditComparison({ comparison }: { comparison: NonNullable<ReturnType<typeof getAuditComparison>> }) {
  const { previous, modules } = comparison;
  const groups = [
    { label: workflowContent.resolved, items: modules.flatMap(({ resolved, type }) => resolved.map((finding) => ({ finding, type, previousValue: undefined }))) },
    { label: workflowContent.open, items: modules.flatMap(({ open, type }) => open.map(({ finding, earlierFinding }) => ({
      finding, type, previousValue: earlierFinding.evidence.observedValue === finding.evidence.observedValue ? undefined : earlierFinding.evidence.observedValue,
    }))) },
    { label: workflowContent.newFindings, items: modules.flatMap(({ added, type }) => added.map((finding) => ({ finding, type, previousValue: undefined }))) },
  ];

  return (
    <details className="audit-comparison">
      <summary><strong>{workflowContent.auditComparison}</strong><ChevronDown size={18} aria-hidden="true" /></summary>
      <div className="audit-comparison-body">
        <p>{workflowContent.comparisonScope} <time dateTime={previous.requestedAt}>{auditDateFormatter.format(new Date(previous.requestedAt))}</time></p>
        <div className="audit-comparison-grid">
          {groups.map(({ label, items }) => (
            <section key={label}><h3>{label} <span>{items.length}</span></h3>
              {items.length ? <ul>{items.map(({ finding, type, previousValue }) => (
                <li key={`${type}-${finding.title}-${finding.evidence.source}`}><small>{auditModuleLabels[type]}</small><strong>{finding.title}</strong>
                  {previousValue && <dl><div><dt>{workflowContent.previousValue}</dt><dd>{previousValue}</dd></div><div><dt>{workflowContent.currentValue}</dt><dd>{finding.evidence.observedValue}</dd></div></dl>}
                </li>
              ))}</ul> : <p>{workflowContent.none}</p>}
            </section>
          ))}
        </div>
        <Link className="audit-back-link" to={auditResultPath(previous.id)}>{workflowContent.comparisonLink}<ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
    </details>
  );
}
