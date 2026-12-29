import { CircleCheck, CircleDashed, CircleMinus, CircleX, TriangleAlert } from 'lucide-react';
import { checkListLabel, checkStateLabels } from '../../constants/audit-checks';
import { getCheckDefinition } from '../../lib/audit-scoring';
import type { AuditCheckResult } from '../../types/audit';
import '../../styles/audit-check-list.css';

const checkStateIcons = { passed: CircleCheck, warning: TriangleAlert, failed: CircleX, 'not-checked': CircleDashed, inapplicable: CircleMinus };

export function AuditCheckList({ checks }: { checks: readonly AuditCheckResult[] }) {
  return (
    <ul className="audit-check-list" aria-label={checkListLabel}>
      {checks.map(({ code, state, observedValue }) => {
        const StateIcon = checkStateIcons[state];
        return (
          <li key={code}>
            <span>{getCheckDefinition(code)?.name ?? code}{observedValue && <small>{observedValue}</small>}</span>
            <strong className={`check-state check-state--${state}`}><StateIcon size={15} aria-hidden="true" />{checkStateLabels[state]}</strong>
          </li>
        );
      })}
    </ul>
  );
}
