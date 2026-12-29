import { CalendarDays, ClipboardList, FileText, ScanLine } from 'lucide-react';
import { demoAppointments } from './appointment-fixtures';
import { demoAuditRuns } from './audit-fixtures';
import { initialDashboardLeads } from './dashboard';

export const demoJourneyContent = {
  pageTitle: 'Demo Journey',
  title: 'From inquiry to consultation',
  back: 'Back to overview',
  demo: 'Sample data',
  demoNote: 'This walkthrough uses sample records. Playback updates the preview only.',
  stepList: 'Demo journey steps',
  controls: 'Playback controls',
  pause: 'Pause',
  resume: 'Resume',
  replay: 'Replay',
  playing: 'Playing',
  paused: 'Paused',
  complete: 'Journey complete',
  unavailable: 'The sample journey is unavailable.',
  lead: 'New lead',
  report: 'Approved',
  booking: 'Meeting booked',
  brand: 'Prepared by',
  openLead: 'Open sample lead',
  openAudit: 'Open sample audit',
  openReport: 'Open sample report',
  openAppointment: 'Open sample appointment',
  source: 'Source',
  contact: 'Contact',
  email: 'Email',
  scope: 'Audit scope',
  preparedFor: 'Prepared for',
  recommendedAction: 'Recommended action',
  stepPosition: (current: number, total: number) => `Step ${current} of ${total}`,
};

export const demoJourneySteps = [
  { id: 'lead', label: 'Lead captured', icon: ClipboardList, title: 'A new inquiry enters the CRM', description: 'The prospect’s details and requested audit scope are saved together.' },
  { id: 'audit', label: 'Audit completed', icon: ScanLine, title: 'Findings are ready to review', description: 'Switch between the three modules to see what was checked and the evidence behind each finding.' },
  { id: 'report', label: 'Report prepared', icon: FileText, title: 'The agency prepares a branded report', description: 'A verified finding becomes a clear recommendation. The agency approves every report before it is sent.' },
  { id: 'booking', label: 'Consultation booked', icon: CalendarDays, title: 'The consultation links back to the lead', description: 'The sample Calendly booking appears in Appointments and updates the lead’s CRM stage.' },
] as const;

export const demoJourneyStepDuration = 6500;

export const demoJourneyRecords = {
  lead: initialDashboardLeads.find(({ id }) => id === 'lead-evergreen'),
  audit: demoAuditRuns.find(({ id }) => id === 'audit-evergreen-all'),
  appointment: demoAppointments.find(({ id }) => id === 'appointment-evergreen'),
};
