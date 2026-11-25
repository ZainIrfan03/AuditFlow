import { sectionHeadings } from '../../../constants/content';
import { workflowSteps } from '../../../constants/landing';
import { SectionHeading } from '../../../components/ui/SectionHeading';
import type { CSSProperties } from 'react';
import { scrollRevealSettings } from '../../../constants/animation';
import { useScrollReveal } from '../../../hooks/useScrollReveal';
import '../styles/how-it-works.css';

export function HowItWorksSection() {
  const { sectionRef, hasRevealed } = useScrollReveal();

  return (
    <section className="section how-section" id="how-it-works" ref={sectionRef}>
      <div className="container">
        <SectionHeading {...sectionHeadings.workflow} />
        <ol className={`workflow-timeline ${hasRevealed ? 'is-revealed' : ''}`}>
          {workflowSteps.map(({ title, description, icon: Icon }, stepIndex) => (
            <li className="timeline-step" key={title} style={{ '--reveal-delay': `${stepIndex * scrollRevealSettings.staggerMs}ms` } as CSSProperties}>
              <span className="timeline-number" aria-hidden="true">{String(stepIndex + 1).padStart(2, '0')}</span>
              <div className="timeline-content">
                <div className="timeline-step-heading"><Icon size={19} aria-hidden="true" /><h3>{title}</h3></div>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
