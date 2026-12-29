import { Archive, CalendarCheck2, CalendarX2, FileText, Mail, ScanLine, UserRound } from 'lucide-react';
import type { AuditRunStatus } from '../types/audit';
import type { LeadEvent } from '../types/timeline';

export const timelineDateFormatter = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export const timelineIcons = {
  lead: UserRound, audit: ScanLine, report: FileText, email: Mail, booking: CalendarCheck2, cancellation: CalendarX2, closed: Archive,
} satisfies Record<LeadEvent['type'], unknown>;

export const timelineContent = {
  title: 'Activity timeline',
  empty: 'No activity yet.',
  showAll: (count: number) => `Show all ${count} activities`,
  showLess: 'Show recent activity',
  actors: { system: 'System', agency: 'Agency user' },
  previewLimit: 5,
};

export const timelineEvents = {
  leadCreated: 'Lead created',
  detailsEdited: 'Contact details edited',
  categoryChosen: 'Business category set',
  categoryCleared: 'Business category set to automatic',
  auditQueued: 'Audit queued',
  auditStatus: {
    queued: 'Audit queued', running: 'Audit running', completed: 'Audit completed', partial: 'Audit partly completed', failed: 'Audit failed',
  } satisfies Record<AuditRunStatus, string>,
  reportGenerated: 'Report draft generated',
  summaryEdited: 'Report summary edited',
  summaryRegenerated: 'Report summary regenerated',
  reportApproved: 'Report approved',
  reportRevoked: 'Client link revoked',
  emailQueued: 'Demo report email queued',
  emailAccepted: 'Report email accepted for delivery',
  emailFailed: 'Report email failed',
  emailFailedDetail: 'Temporary mail server error. The report stays approved.',
  meetingBooked: 'Consultation booked',
  meetingCanceled: 'Consultation canceled',
  followUpDetail: 'Follow-up needed. The CRM stage does not change.',
  leadClosed: 'Lead closed',
  movedTo: (stage: string) => `Moved to ${stage}`,
};
