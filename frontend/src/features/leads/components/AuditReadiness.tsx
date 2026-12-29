import { StatusBadge } from '../../../components/ui/StatusBadge';
import { auditModuleLabels } from '../../../constants/audits';
import { workflowContent } from '../../../constants/workspace-workflow';
import type { getAuditReadiness } from '../../../lib/audit-readiness';

export function AuditReadiness({ modules }: { modules: ReturnType<typeof getAuditReadiness> }) {
  return (
    <dl className="audit-readiness">
      {modules.map(({ type, missing }) => (
        <div key={type}>
          <dt>{auditModuleLabels[type]}</dt>
          <dd>
            <StatusBadge tone={missing ? 'warning' : 'success'}>{missing ? workflowContent.needsDetails : workflowContent.ready}</StatusBadge>
            {missing && <p>{missing === 'website' ? workflowContent.needsWebsite : workflowContent.needsLocation}</p>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
