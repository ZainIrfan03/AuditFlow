export type AuditScope = 'all' | 'technical' | 'local' | 'optimization';
export type AuditStatus = 'not-started' | 'queued' | 'processing' | 'completed' | 'partial' | 'failed';
export type LeadPriority = 'high' | 'medium' | 'low' | 'not-scored';

export interface Lead {
  id: string;
  businessName: string;
  website: string;
  contactName: string;
  email: string;
  phone: string;
  location: string;
  mapsUrl: string;
  auditScope: AuditScope;
  auditStatus: AuditStatus;
  priority: LeadPriority;
  crmStage: string;
  reportReady: boolean;
  consultationBooked: boolean;
  source: string;
}
