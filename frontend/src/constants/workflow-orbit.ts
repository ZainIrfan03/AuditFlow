import { CalendarDays, FileCheck2, ListFilter, ScanLine } from 'lucide-react';

export const workflowOrbitContent = {
  label: 'THE AUDITFLOW EFFECT',
  status: 'ONE CONNECTED FLOW',
  centerEyebrow: 'YOUR NEXT CLIENT',
  headline: ['Make every', 'opportunity'],
  highlightedWord: 'count.',
  description: 'From the first inquiry to your next client conversation.',
  accessibleLabel: 'AuditFlow connects four stages: capture leads, run audits, deliver reports, and book consultations.',
};

export const workflowOrbitSteps = [
  { label: 'Capture Lead', number: '01', icon: ListFilter, position: 'top-left' },
  { label: 'Run Audits', number: '02', icon: ScanLine, position: 'top-right' },
  { label: 'Deliver Report', number: '03', icon: FileCheck2, position: 'bottom-right' },
  { label: 'Book a Call', number: '04', icon: CalendarDays, position: 'bottom-left' },
] as const;

