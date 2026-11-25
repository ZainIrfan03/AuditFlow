import { sectionHeadings } from '../../../constants/content';
import { Check } from 'lucide-react';
import { auditModules, extensibilityContent } from '../../../constants/landing';
import { IconTile } from '../../../components/ui/IconTile';
import { SectionHeading } from '../../../components/ui/SectionHeading';

export function AuditToolsSection() {
  return <section className="section audit-tools-section" id="audit-tools"><div className="container"><SectionHeading {...sectionHeadings.audits} /><div className="audit-grid">{auditModules.map((auditModule) => <article className="audit-card" key={auditModule.number}><div className="audit-card-top"><IconTile icon={auditModule.icon} /><span className="module-badge">Module {auditModule.number}</span></div><h3>{auditModule.title}</h3><p>{auditModule.description}</p><ul className="check-list">{auditModule.checks.map((checkLabel) => <li key={checkLabel}><Check size={16} />{checkLabel}</li>)}</ul><div className="audit-card-footer">{auditModule.footer}</div></article>)}</div><div className="extensibility-banner"><IconTile icon={extensibilityContent.icon} className="icon-tile--mint" /><div><h3>{extensibilityContent.title}</h3><p>{extensibilityContent.description}</p></div><div className="extensibility-tags"><span>Modular architecture</span><span>Three core modules</span></div></div></div></section>;
}
