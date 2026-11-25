import { CalendarDays, ListChecks, MonitorSmartphone, Palette } from 'lucide-react';

export const reportSectionBenefits = [
  { title: 'Your agency, throughout', description: 'Your logo, brand color, and contact details on every report.', icon: Palette },
  { title: 'Recommendations with context', description: 'Plain-language explanations grounded in verified findings.', icon: ListChecks },
  { title: 'Easy to read. Easy to share.', description: 'A responsive report, accessed through a secure client link.', icon: MonitorSmartphone },
  { title: 'A clear next conversation', description: 'A direct path to your connected Calendly consultation event.', icon: CalendarDays },
];

export const reportPreviewContent = {
  accessibleLabel: 'Example agency-branded audit report with illustrative findings',
  sampleLabel: 'Sample report',
  agencyInitials: 'VG',
  preparedForLabel: 'Prepared for',
  summaryLabel: 'YOUR WEBSITE, AT A GLANCE',
  summaryTitle: 'A clear plan for what comes next.',
  summaryDescription: 'Verified findings, explained with practical next steps.',
  findingsLabel: 'Priority findings',
  recommendationsLabel: 'Recommended actions',
  findingCategory: 'Technical SEO',
  findingTitle: 'Give your homepage a clear search summary',
  findingDescription: 'The sample homepage has no meta description. Add a relevant summary to explain the page to search users.',
  evidenceLabel: 'View example evidence',
  evidence: [
    { label: 'Inspected page', value: 'Homepage · illustrative example' },
    { label: 'Observed value', value: 'Meta description not found' },
    { label: 'Recommended action', value: 'Write a relevant summary for this page.' },
  ],
  bookingTitle: 'Turn insights into your next step.',
  bookingDescription: 'Discuss the findings with your agency.',
  bookingAction: 'Book a Free Consultation',
  bookingNotice: 'This is a preview. A live report opens the agency’s connected Calendly event. No booking has been created.',
  disclaimer: 'Illustrative report · sample findings, no live audit data',
};
