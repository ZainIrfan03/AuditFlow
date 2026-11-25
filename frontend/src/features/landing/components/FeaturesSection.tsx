import { sectionHeadings } from '../../../constants/content';
import { ArrowRight } from 'lucide-react';
import { featureCards } from '../../../constants/landing';
import { IconTile } from '../../../components/ui/IconTile';
import { SectionHeading } from '../../../components/ui/SectionHeading';

export function FeaturesSection() {
  return <section className="section features-section" id="features"><div className="container"><SectionHeading {...sectionHeadings.features} /><div className="feature-grid">{featureCards.map((featureCard) => <article className="feature-card" key={featureCard.title}><IconTile icon={featureCard.icon} className="icon-tile--mint" /><h3>{featureCard.title}</h3><p>{featureCard.description}</p><a href={featureCard.href}>{featureCard.detail}<ArrowRight size={16} /></a></article>)}</div></div></section>;
}
