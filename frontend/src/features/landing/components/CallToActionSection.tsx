import { callToActionContent } from '../../../constants/content';
import { BadgeCheck } from 'lucide-react';
import { callToActionBenefits } from '../../../constants/landing';
import { ButtonLink } from '../../../components/ui/ButtonLink';
import '../styles/call-to-action.css';

export function CallToActionSection() {
  return (
    <section className="cta-section" aria-labelledby="cta-heading">
      <div className="container">
        <div className="cta-panel">
          <div className="cta-main">
            <div className="cta-copy">
              <span className="cta-eyebrow">{callToActionContent.eyebrow}</span>
              <h2 id="cta-heading">{callToActionContent.title[0]}<br /><span>{callToActionContent.title[1]}</span></h2>
              <p>{callToActionContent.description}</p>
            </div>
            <div className="cta-actions"><ButtonLink href="/register">{callToActionContent.primaryAction}</ButtonLink><ButtonLink href="#product" variant="ghost">{callToActionContent.secondaryAction}</ButtonLink></div>
          </div>
          <ul className="cta-benefits">{callToActionBenefits.map((benefitLabel) => <li key={benefitLabel}><BadgeCheck size={16} aria-hidden="true" />{benefitLabel}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
