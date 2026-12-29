import { CalendarDays, FileCheck2, Gauge, ListFilter, MapPin, ScanLine } from 'lucide-react';

export const productContent = {
  eyebrow: 'THE PRODUCT, IN MOTION',
  title: 'One workspace. Every next step.',
  description: 'Less switching between tools. A clear path from a new inquiry to a meaningful client conversation.',
  navigationLabel: 'Explore the product workflow',
  workspace: 'Apex Growth',
  workspaceLabel: 'Agency workspace',
  previewLabel: 'Interactive preview',
  sampleLabel: 'Sample data',
  disclaimer: 'Illustrative product tour. No live scans, emails, or bookings.',
  footerLabel: 'Capture. Understand. Connect.',
  business: 'Acme Studio',
  businessInitials: 'AS',
  businessCategory: 'Website & digital presence',
  progressLabel: 'Workflow progress',
  steps: [
    { id: 'capture', number: '01', icon: ListFilter, title: 'Start with the right details', label: 'Lead capture', description: 'A hosted or embedded form brings new inquiries straight into your private workspace.', status: 'New inquiry', panelTitle: 'A new opportunity, neatly organized.', panelDescription: 'The details you need, ready for the next step.' },
    { id: 'audit', number: '02', icon: ScanLine, title: 'Let the findings come to you', label: 'Automated audits', description: 'Run the selected modules in the background and keep the supporting evidence in one place.', status: 'Audit complete', panelTitle: 'Three audit areas. One clear picture.', panelDescription: 'Inspect the findings behind each completed module.' },
    { id: 'report', number: '03', icon: FileCheck2, title: 'Make your expertise easy to see', label: 'Branded reports', description: 'Turn verified findings into a clear, agency-branded report, ready for your approval before it is sent.', status: 'Report ready', panelTitle: 'Your insights. Your agency’s identity.', panelDescription: 'Give your prospect practical, understandable next steps.' },
    { id: 'book', number: '04', icon: CalendarDays, title: 'Keep the conversation moving', label: 'Consultation booking', description: 'Connect your Calendly event and bring verified appointments back to the matching CRM lead.', status: 'Meeting booked', panelTitle: 'An insight becomes a conversation.', panelDescription: 'Keep the appointment and its lead connected.' },
  ],
} as const;

export const productPreviewData = {
  leadFields: [
    { label: 'Business name', value: 'Acme Studio' },
    { label: 'Website', value: 'acme.example' },
    { label: 'Contact', value: 'Alex Morgan' },
    { label: 'Source', value: 'Agency lead form' },
  ],
  leadNote: 'Lead captured in your private CRM',
  leadDetail: 'Selected scope: all three audit modules',
  modules: [
    { title: 'Technical SEO', detail: 'Page structure & crawl checks', icon: ScanLine },
    { title: 'Local SEO', detail: 'Available public listing information', icon: MapPin },
    { title: 'Website Optimization', detail: 'Performance & usability signals', icon: Gauge },
  ],
  moduleStatus: 'Complete',
  auditNote: 'Every finding links back to supporting evidence.',
  reportTitle: 'Website Audit Summary',
  reportSubtitle: 'Prepared by Apex Growth for Acme Studio',
  reportSummary: 'A focused review of the website and available business information, with practical recommendations for the next steps.',
  reportFindings: ['Write a clear homepage meta description', 'Review mobile page loading opportunities', 'Confirm the public business contact details'],
  reportFooter: 'Branded report ready',
  reportEmail: 'Sent after agency approval',
  meetingTitle: 'Website Strategy Consultation',
  meetingDate: 'Thursday, 2:00 PM',
  meetingDuration: '30 minutes · Agency time zone',
  meetingProvider: 'Booked through Calendly',
  meetingLead: 'Linked to Acme Studio',
  meetingStage: 'CRM stage: Meeting Scheduled',
} as const;

export const productTourTiming = { intervalMs: 5200, visibilityThreshold: 0.35 };
