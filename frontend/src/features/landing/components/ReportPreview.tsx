import { useState } from 'react';
import { CalendarDays, ChevronDown, FileText } from 'lucide-react';
import { demoReport } from '../../../constants/landing';
import { reportPreviewContent } from '../../../constants/reports';

export function ReportPreview() {
  const [isBookingNoticeVisible, setIsBookingNoticeVisible] = useState(false);

  return (
    <div className="report-preview" role="group" aria-label={reportPreviewContent.accessibleLabel}>
      <div className="report-brand-row">
        <span className="report-agency-mark">{reportPreviewContent.agencyInitials}</span>
        <div><h3>{demoReport.agency}</h3><p>{reportPreviewContent.preparedForLabel}: {demoReport.business}</p></div>
        <span className="report-sample-label">{reportPreviewContent.sampleLabel}</span>
      </div>
      <div className="report-preview-body">
        <span className="report-caption">{reportPreviewContent.summaryLabel}</span>
        <h3 className="report-summary-title">{reportPreviewContent.summaryTitle}</h3>
        <p className="report-summary-description">{reportPreviewContent.summaryDescription}</p>
        <div className="report-metrics">
          <div><strong>{String(demoReport.criticalIssues).padStart(2, '0')}</strong><span>{reportPreviewContent.findingsLabel}</span></div>
          <div><strong>{String(demoReport.recommendations).padStart(2, '0')}</strong><span>{reportPreviewContent.recommendationsLabel}</span></div>
        </div>
        <article className="report-finding">
          <span className="report-finding-category"><FileText size={13} aria-hidden="true" />{reportPreviewContent.findingCategory}</span>
          <h4>{reportPreviewContent.findingTitle}</h4><p>{reportPreviewContent.findingDescription}</p>
          <details className="report-evidence"><summary>{reportPreviewContent.evidenceLabel}<ChevronDown size={14} aria-hidden="true" /></summary><dl>{reportPreviewContent.evidence.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></details>
        </article>
        <div className="report-booking"><div className="report-booking-heading"><span><CalendarDays size={21} aria-hidden="true" /></span><div><h4>{reportPreviewContent.bookingTitle}</h4><p>{reportPreviewContent.bookingDescription}</p></div></div><button type="button" className="button button--primary" aria-expanded={isBookingNoticeVisible} aria-controls="report-booking-notice" onClick={() => setIsBookingNoticeVisible(!isBookingNoticeVisible)}>{reportPreviewContent.bookingAction}</button><p id="report-booking-notice" className="report-booking-notice" hidden={!isBookingNoticeVisible}>{reportPreviewContent.bookingNotice}</p></div>
      </div>
      <p className="report-preview-disclaimer">{reportPreviewContent.disclaimer}</p>
    </div>
  );
}
