import { StatusBadge } from '../../../components/ui/StatusBadge';
import { auditModuleLabels } from '../../../constants/audits';
import { liveAuditContent } from '../../../constants/live-workspace';
import { workflowContent } from '../../../constants/workspace-workflow';
import type { getAuditReadiness } from '../../../lib/audit-readiness';

const missingMessages = {
  unavailable: liveAuditContent.unavailableModule, website: workflowContent.needsWebsite, location: workflowContent.needsLocation,
};

export function AuditReadiness({ modules }: { modules: ReturnType<typeof getAuditReadiness> }) {
  return (
    <dl className="audit-readiness">
      {modules.map(({ type, missing }) => {
        const badge = missing === 'unavailable' ? { tone: 'neutral', label: liveAuditContent.comingNext } as const
          : missing ? { tone: 'warning', label: workflowContent.needsDetails } as const : { tone: 'success', label: workflowContent.ready } as const;
        return (
        <div key={type}>
          <dt>{auditModuleLabels[type]}</dt>
          <dd>
            <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
              {missing && <p>{missingMessages[missing]}</p>}
          </dd>
        </div>
        );
      })}
    </dl>
  );
}
