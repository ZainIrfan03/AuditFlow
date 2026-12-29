import { CheckCircle2 } from 'lucide-react';
import { productContent } from '../../../constants/product';
import { useProductTour } from '../hooks/useProductTour';
import { ProductPreview } from './ProductPreview';
import '../styles/product.css';

export function ProductSection() {
  const { sectionRef, activeStepIndex, selectStep } = useProductTour();

  return (
    <section className="section product-section" id="product" ref={sectionRef} aria-labelledby="product-heading">
      <span className="landing-section-anchor" id="features" aria-hidden="true" />
      <span className="landing-section-anchor" id="how-it-works" aria-hidden="true" />
      <div className="container">
        <div className="product-heading"><div><span className="product-eyebrow">{productContent.eyebrow}</span><h2 id="product-heading">{productContent.title}</h2></div><p>{productContent.description}</p></div>
        <div className="product-showcase">
          <nav className="product-tour-steps" aria-label={productContent.navigationLabel}>
            {productContent.steps.map((step, stepIndex) => {
              const StepIcon = step.icon;
              return <button key={step.id} className={`product-tour-step ${stepIndex === activeStepIndex ? 'is-active' : ''}`} type="button" aria-pressed={stepIndex === activeStepIndex} aria-controls="workflow-demo" onClick={() => selectStep(stepIndex)}><span className="tour-step-icon"><StepIcon size={20} aria-hidden="true" /></span><span className="tour-step-copy"><span className="tour-step-label">{step.number} / {step.label}</span><strong>{step.title}</strong><span className="tour-step-description">{step.description}</span></span></button>;
            })}
          </nav>
          <ProductPreview activeStepIndex={activeStepIndex} />
        </div>
        <div className="product-section-footer"><span><CheckCircle2 size={15} />{productContent.footerLabel}</span><p>{productContent.disclaimer}</p></div>
      </div>
    </section>
  );
}
