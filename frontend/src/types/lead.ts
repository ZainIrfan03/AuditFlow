import type { BusinessCategoryName } from './audit';

export type AuditScope = 'all' | 'technical' | 'local' | 'optimization';
export type AuditStatus = 'not-started' | 'queued' | 'running' | 'completed' | 'partial' | 'failed';
export type CrmStage = 'new-lead' | 'audit-completed' | 'report-sent' | 'meeting-scheduled' | 'closed';

export interface LeadRecord {
  id: string;
  businessName: string;
  website: string;
  contactName: string;
  email: string;
  phone: string;
  location: string;
  mapsUrl: string;
  auditScope: AuditScope;
  source: string;
  createdAt: string;
  manualCategory?: BusinessCategoryName;
  closedAt?: string;
  closeNote?: string;
}

/** A stored lead together with the values the workspace derives from its audits, reports, and bookings. */
export interface Lead extends LeadRecord {
  auditStatus: AuditStatus;
  crmStage: CrmStage;
  priority: number;
  needsFollowUp: boolean;
}
