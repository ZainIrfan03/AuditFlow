import type { AuditRecord } from './audit';

export type ReportStatus = 'ready' | 'review' | 'approved';
export type ReportEmailStatus = 'pending' | 'sent' | 'failed' | 'held';

export interface DemoReportMetadata {
  generatedAt: string;
  emailStatus: ReportEmailStatus;
}

export interface ReportRecord extends DemoReportMetadata {
  audit: AuditRecord;
  status: ReportStatus;
}
