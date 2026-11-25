import { reportsContent } from '../../../constants/content';
import { BadgeCheck } from 'lucide-react';
import { reportSectionBenefits } from '../../../constants/reports';
import { ReportPreview } from './ReportPreview';
import '../styles/reports.css';

export function ReportsSection() {
  return (
    <section className="section reports-section" id="reports" aria-labelledby="reports-heading">
      <div className="container reports-grid">
        <div className="reports-copy">
          <span className="eyebrow"><BadgeCheck size={15} aria-hidden="true" />{reportsContent.eyebrow}</span>
          <h2 id="reports-heading">{reportsContent.title}</h2>
          <p>{reportsContent.description}</p>
          <ul className="report-benefits">
            {reportSectionBenefits.map(({ title, description, icon: Icon }) => (
              <li key={title}><span className="report-benefit-icon"><Icon size={19} aria-hidden="true" /></span><div><h3>{title}</h3><p>{description}</p></div></li>
            ))}
          </ul>
        </div>
        <ReportPreview />
      </div>
    </section>
  );
}
