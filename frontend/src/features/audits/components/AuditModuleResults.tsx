import { useId, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ChevronDown } from 'lucide-react';
import { AuditCheckList } from '../../../components/audit/AuditCheckList';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import {
  auditsContent, auditModuleLabels, auditRunStatusLabels, auditRunStatusTones, auditSeverityLabels, auditSeverityTones,
} from '../../../constants/audits';
import type { AuditFinding, AuditModuleResult } from '../../../types/audit';

function Finding({ finding }: { finding: AuditFinding }) {
  return (
    <article className="audit-finding">
      <header>
        <h4>{finding.title}</h4>
        <StatusBadge tone={auditSeverityTones[finding.severity]}>{auditSeverityLabels[finding.severity]}</StatusBadge>
      </header>
      <p>{finding.explanation}</p>
      <div className="audit-fix"><strong>{auditsContent.fixLabel}</strong><p>{finding.recommendation}</p></div>
      <details className="audit-evidence">
        <summary>{auditsContent.showEvidence}<ChevronDown size={15} aria-hidden="true" /></summary>
        <dl>
          <div><dt>{auditsContent.sourceLabel}</dt><dd>{finding.evidence.source}</dd></div>
          <div><dt>{auditsContent.observedLabel}</dt><dd>{finding.evidence.observedValue}</dd></div>
        </dl>
      </details>
    </article>
  );
}

function ModulePanel({ result }: { result: AuditModuleResult }) {
  return (
    <>
      <div className="audit-module-overview">
        <div>
          <h3>{auditModuleLabels[result.type]}</h3>
          <StatusBadge tone={auditRunStatusTones[result.status]}>{auditRunStatusLabels[result.status]}</StatusBadge>
        </div>
        <dl className="audit-module-metrics">
          <div>
            <dt>{auditsContent.scoreLabel}</dt>
            <dd>{result.score ?? auditsContent.notAvailable}{result.score != null && <small> / 100</small>}</dd>
          </div>
          <div>
            <dt>{auditsContent.checksLabel}</dt>
            <dd>{result.total > 0 ? <>{result.checked} <small>/ {result.total}</small></> : auditsContent.notAvailable}</dd>
          </div>
          <div>
            <dt>{auditsContent.coverageLabel}</dt>
            <dd>{result.coverage ?? auditsContent.notAvailable}{result.coverage != null && <small>%</small>}</dd>
          </div>
        </dl>
        {result.note && <p>{result.note}</p>}
      </div>
      {result.checks.length > 0 && <AuditCheckList checks={result.checks} />}
      <div className="audit-findings">
        <h3>{auditsContent.findingsTitle}</h3>
        {result.findings.length > 0
          ? result.findings.map((finding) => <Finding key={finding.title} finding={finding} />)
          : <p>{result.checked > 0 && result.status !== 'running' ? auditsContent.noFindings : auditsContent.awaitingFindings}</p>}
      </div>
    </>
  );
}

export function AuditModuleResults({ modules }: { modules: readonly AuditModuleResult[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabId = useId();

  function navigateTabs(event: KeyboardEvent<HTMLDivElement>) {
    const count = modules.length;
    let nextIndex: number;
    switch (event.key) {
      case 'ArrowRight': nextIndex = (activeIndex + 1) % count; break;
      case 'ArrowLeft': nextIndex = (activeIndex - 1 + count) % count; break;
      case 'Home': nextIndex = 0; break;
      case 'End': nextIndex = count - 1; break;
      default: return;
    }

    event.preventDefault();
    setActiveIndex(nextIndex);
    event.currentTarget.querySelectorAll('button')[nextIndex]?.focus();
  }

  return (
    <div className="audit-modules">
      <div className="audit-module-tabs" role="tablist" aria-label={auditsContent.moduleTabsLabel} onKeyDown={navigateTabs}>
        {modules.map(({ type }, index) => (
          <button
            key={type}
            type="button"
            role="tab"
            id={`${tabId}-tab-${type}`}
            aria-controls={`${tabId}-panel-${type}`}
            aria-selected={activeIndex === index}
            tabIndex={activeIndex === index ? 0 : -1}
            onClick={() => setActiveIndex(index)}
          >
            {auditModuleLabels[type]}
          </button>
        ))}
      </div>
      {modules.map((result, index) => (
        <div
          key={result.type}
          role="tabpanel"
          className="audit-module-panel"
          id={`${tabId}-panel-${result.type}`}
          aria-labelledby={`${tabId}-tab-${result.type}`}
          hidden={activeIndex !== index}
          tabIndex={0}
        >
          <ModulePanel result={result} />
        </div>
      ))}
    </div>
  );
}
