import { heroContent } from '../../../constants/content';
import { ArrowRight, CheckCircle2, CirclePlay } from 'lucide-react';
import { pipelineItems } from '../../../constants/landing';
import { ButtonLink } from '../../../components/ui/ButtonLink';
import { WorkflowOrbit } from './WorkflowOrbit';

export function HeroSection() {
  return <><section className="hero-section"><div className="container hero-grid"><div className="hero-copy"><span className="audience-badge"><i /> {heroContent.audience}</span><h1>{heroContent.title} <span>{heroContent.highlightedTitle}</span></h1><p className="hero-description">{heroContent.description}</p><div className="hero-actions"><ButtonLink href="/register">{heroContent.primaryAction} <ArrowRight size={18} /></ButtonLink><ButtonLink href="#how-it-works" variant="secondary"><CirclePlay size={18} /> {heroContent.secondaryAction}</ButtonLink></div><p className="hero-note"><CheckCircle2 size={16} /><span>{heroContent.note}</span></p></div><WorkflowOrbit /></div></section>
    <div className="pipeline-strip"><div className="container pipeline-inner">{pipelineItems.map(({ label, icon: Icon }) => <div key={label}><Icon size={20} /><span>{label}</span></div>)}</div></div></>;
}
