import type { AuditRecord } from './audit';
import type { LeadFormConfiguration } from './lead-form';
import type { WorkspaceSettings } from './workspace-settings';

export type ReportStatus = 'ready' | 'review' | 'approved';
export type ReportEmailStatus = 'pending' | 'sent' | 'failed' | 'held';

export interface DemoReportMetadata {
  generatedAt: string;
  emailStatus: ReportEmailStatus;
}

export interface ReportRecord extends DemoReportMetadata {
  audit: AuditRecord;
  status: ReportStatus;
  snapshot: ReportSnapshot;
  isFrozen: boolean;
}

export type ReportBranding = Pick<LeadFormConfiguration, 'agencyName' | 'brandColor' | 'logoDataUrl'>;
export type ReportAgencyProfile = Pick<WorkspaceSettings, 'contactEmail' | 'phone' | 'website' | 'location' | 'bookingUrl'>;

export interface ReportSnapshot {
  audit: Omit<AuditRecord, 'lead'> & { lead: Pick<AuditRecord['lead'], 'businessName' | 'website'> };
  branding: ReportBranding;
  agencyProfile: ReportAgencyProfile;
  recordedAt: string;
}
