import type { AuditRecord } from './audit';
import type { LeadFormConfiguration } from './lead-form';
import type { WorkspaceSettings } from './workspace-settings';

export type ReportStatus = 'draft' | 'approved' | 'published' | 'revoked';
export type ReportEmailStatus = 'not-sent' | 'queued' | 'accepted' | 'failed';

export interface ReportState {
  generatedAt: string;
  status: ReportStatus;
  emailStatus: ReportEmailStatus;
  approvedAt?: string;
  emailedAt?: string;
}

/** Changes made to a sample report while the preview is open. */
export interface ReportChange {
  status?: ReportStatus;
  emailStatus?: ReportEmailStatus;
  summary?: string;
  snapshot?: ReportSnapshot;
}
export type ReportChanges = Readonly<Record<string, ReportChange>>;

export interface ReportRecord extends ReportState {
  audit: AuditRecord;
  snapshot: ReportSnapshot;
  isFrozen: boolean;
  isSummaryEdited: boolean;
}

export type ReportBranding = Pick<LeadFormConfiguration, 'agencyName' | 'brandColor' | 'logoDataUrl'>;
export type ReportAgencyProfile = Pick<WorkspaceSettings, 'contactEmail' | 'phone' | 'website' | 'location' | 'bookingUrl'>;

export interface ReportSnapshot {
  audit: Omit<AuditRecord, 'lead'> & { lead: Pick<AuditRecord['lead'], 'businessName' | 'website'> };
  branding: ReportBranding;
  agencyProfile: ReportAgencyProfile;
  summary: string;
  recordedAt: string;
}
