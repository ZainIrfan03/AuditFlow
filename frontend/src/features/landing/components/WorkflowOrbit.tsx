import type { CSSProperties } from 'react';
import { workflowOrbitContent, workflowOrbitSteps } from '../../../constants/workflow-orbit';
import '../styles/workflow-orbit.css';

export function WorkflowOrbit() {
  return (
    <div className="workflow-orbit" role="group" aria-label={workflowOrbitContent.accessibleLabel}>
      <div className="orbit-heading">
        <span>{workflowOrbitContent.label}</span>
        <span className="orbit-status"><i aria-hidden="true" />{workflowOrbitContent.status}</span>
      </div>

      <div className="orbit-diagram">
        <div className="orbit-track orbit-track--outer" aria-hidden="true" />
        <div className="orbit-track orbit-track--inner" aria-hidden="true" />
        <div className="orbit-sweep" aria-hidden="true"><span /></div>
        <div className="orbit-center">
          <span className="orbit-center-eyebrow">{workflowOrbitContent.centerEyebrow}</span>
          <p>{workflowOrbitContent.headline[0]}<br />{workflowOrbitContent.headline[1]}<br /><strong>{workflowOrbitContent.highlightedWord}</strong></p>
        </div>
        <ol className="orbit-steps">
          {workflowOrbitSteps.map(({ label, number, icon: Icon, position }, stepIndex) => (
            <li key={number} className={`orbit-step orbit-step--${position}`} style={{ '--step-delay': `${stepIndex * 4}s` } as CSSProperties}>
              <span className="orbit-step-number">{number}</span>
              <Icon size={15} aria-hidden="true" />
              <span>{label}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="orbit-footer">
        <p>{workflowOrbitContent.description}</p>
      </div>
    </div>
  );
}
