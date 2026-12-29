import { leadPriorityContent } from '../../../constants/lead-priority';
import type { getLeadPriority } from '../../../lib/lead-priority';

export function PriorityBreakdown({ priority }: { priority: ReturnType<typeof getLeadPriority> }) {
  return (
    <details className="lead-priority-explanation">
      <summary>{leadPriorityContent.title}</summary>
      <dl className="lead-priority-factors">
        {priority.factors.map(({ key, label, description, weight, value }) => (
          <div key={key}>
            <dt>{label}<small>{description} · {leadPriorityContent.weight(weight)}</small></dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>{leadPriorityContent.note}</p>
    </details>
  );
}
